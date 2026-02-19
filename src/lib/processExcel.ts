import ExcelJS from "exceljs";
import type { Rules, KeywordRow, ProcessResult } from "@/types";
import { COLUMNS, TARGET_ENTITY, OPERATION_UPDATE } from "./constants";
import { safeNumber } from "./utils";
import { calcDelta, adjustBid } from "./bidAdjustment";

/** シート名 */
const TARGET_SHEET = "スポンサープロダクト広告キャンペーン";

interface ColumnMap {
  entity: number;
  roas: number;
  clicks: number;
  bid: number;
  operation: number;
}

/**
 * ヘッダー行から必要な列のインデックスを特定する
 */
function findColumns(headerRow: ExcelJS.Row): ColumnMap {
  const map: Partial<ColumnMap> = {};
  const nameToKey: Record<string, keyof ColumnMap> = {
    [COLUMNS.ENTITY]: "entity",
    [COLUMNS.ROAS]: "roas",
    [COLUMNS.CLICKS]: "clicks",
    [COLUMNS.BID]: "bid",
    [COLUMNS.OPERATION]: "operation",
  };

  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const val = String(cell.value ?? "").trim();
    const key = nameToKey[val];
    if (key) {
      map[key] = colNumber;
    }
  });

  const missing = (["entity", "roas", "clicks", "bid", "operation"] as const).filter(
    (k) => map[k] == null
  );
  if (missing.length > 0) {
    throw new Error(`必要な列が見つかりません: ${missing.join(", ")}`);
  }

  return map as ColumnMap;
}

/**
 * ArrayBufferを受け取り、ルールに基づいて入札額を調整する。
 * テストから直接呼び出し可能。
 */
export async function processExcelBuffer(
  arrayBuffer: ArrayBuffer,
  rules: Rules
): Promise<{ result: ProcessResult; buffer: ArrayBuffer }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  // シートを検索
  const worksheet = workbook.getWorksheet(TARGET_SHEET);
  if (!worksheet) {
    const sheetNames = workbook.worksheets.map((s) => s.name).join(", ");
    throw new Error(
      `シート「${TARGET_SHEET}」が見つかりません。存在するシート: ${sheetNames}`
    );
  }

  // ヘッダー行から列を特定
  const headerRow = worksheet.getRow(1);
  const cols = findColumns(headerRow);

  // キーワード行を処理
  const rows: KeywordRow[] = [];
  const ruleCounts: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  let changedRows = 0;

  for (let r = 2; r <= worksheet.rowCount; r++) {
    const row = worksheet.getRow(r);
    const entityVal = String(row.getCell(cols.entity).value ?? "").trim();

    if (entityVal !== TARGET_ENTITY) continue;

    const currentBid = safeNumber(row.getCell(cols.bid).value);
    const roas = safeNumber(row.getCell(cols.roas).value);
    const clicks = safeNumber(row.getCell(cols.clicks).value);

    // 入札額が0以下の行はスキップ（入札額未設定）
    if (currentBid <= 0) continue;

    const { delta, ruleIndex } = calcDelta(roas, clicks, rules);
    const newBid = adjustBid(currentBid, delta);

    ruleCounts[ruleIndex as 0 | 1 | 2 | 3 | 4]++;

    if (newBid !== currentBid) {
      changedRows++;
      // Excel上の値を更新
      row.getCell(cols.bid).value = newBid;
      row.getCell(cols.operation).value = OPERATION_UPDATE;
      row.commit();
    }

    rows.push({
      rowIndex: r,
      currentBid,
      roas,
      clicks,
      delta,
      newBid,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();

  return {
    result: {
      totalRows: rows.length,
      changedRows,
      ruleCounts,
      rows,
    },
    buffer,
  };
}

/**
 * Fileオブジェクトを受け取るブラウザ向けラッパー
 */
export async function processExcel(
  file: File,
  rules: Rules
): Promise<{ result: ProcessResult; buffer: ArrayBuffer }> {
  const arrayBuffer = await file.arrayBuffer();
  return processExcelBuffer(arrayBuffer, rules);
}
