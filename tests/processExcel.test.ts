import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import { processExcelBuffer } from "@/lib/processExcel";
import { DEFAULT_RULES } from "@/lib/constants";
import { COLUMNS, TARGET_ENTITY, OPERATION_UPDATE } from "@/lib/constants";

/** テスト用のExcelバッファを生成する */
async function createTestBuffer(
  rows: Array<Record<string, unknown>>,
  sheetName = "スポンサープロダクト広告キャンペーン"
): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);

  const headers = [
    COLUMNS.ENTITY,
    COLUMNS.ROAS,
    COLUMNS.CLICKS,
    COLUMNS.BID,
    COLUMNS.OPERATION,
  ];
  ws.addRow(headers);

  for (const row of rows) {
    ws.addRow([
      row[COLUMNS.ENTITY],
      row[COLUMNS.ROAS],
      row[COLUMNS.CLICKS],
      row[COLUMNS.BID],
      row[COLUMNS.OPERATION],
    ]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  return buffer;
}

describe("processExcelBuffer", () => {
  it("processes keyword rows and returns correct result", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 0, [COLUMNS.CLICKS]: 10, [COLUMNS.BID]: 50 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 0, [COLUMNS.CLICKS]: 40, [COLUMNS.BID]: 50 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 3, [COLUMNS.CLICKS]: 20, [COLUMNS.BID]: 50 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 7, [COLUMNS.CLICKS]: 30, [COLUMNS.BID]: 50 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 15, [COLUMNS.CLICKS]: 50, [COLUMNS.BID]: 50 },
    ]);

    const { result } = await processExcelBuffer(buf, DEFAULT_RULES);

    expect(result.totalRows).toBe(5);
    expect(result.changedRows).toBe(4); // rule4 (delta=0) → no change
    expect(result.ruleCounts).toEqual([1, 1, 1, 1, 1]);
  });

  it("skips non-keyword entity rows", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: "キャンペーン", [COLUMNS.ROAS]: 0, [COLUMNS.CLICKS]: 10, [COLUMNS.BID]: 50 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 15, [COLUMNS.CLICKS]: 50, [COLUMNS.BID]: 50 },
    ]);

    const { result } = await processExcelBuffer(buf, DEFAULT_RULES);
    expect(result.totalRows).toBe(1);
  });

  it("skips rows with bid <= 0", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 0, [COLUMNS.CLICKS]: 10, [COLUMNS.BID]: 0 },
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 15, [COLUMNS.CLICKS]: 50, [COLUMNS.BID]: 50 },
    ]);

    const { result } = await processExcelBuffer(buf, DEFAULT_RULES);
    expect(result.totalRows).toBe(1);
  });

  it("clamps bid to minimum of 1", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 0, [COLUMNS.CLICKS]: 40, [COLUMNS.BID]: 3 },
    ]);

    const { result } = await processExcelBuffer(buf, DEFAULT_RULES);
    expect(result.rows[0]?.newBid).toBe(1); // 3 + (-7) = -4 → clamped to 1
  });

  it("sets operation to update for changed rows", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: 15, [COLUMNS.CLICKS]: 50, [COLUMNS.BID]: 50 },
    ]);

    const { buffer } = await processExcelBuffer(buf, DEFAULT_RULES);

    // Read back the output file
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer);
    const ws = wb.getWorksheet("スポンサープロダクト広告キャンペーン")!;
    const row = ws.getRow(2);
    expect(row.getCell(4).value).toBe(53); // 50 + 3
    expect(row.getCell(5).value).toBe(OPERATION_UPDATE);
  });

  it("throws error for missing sheet", async () => {
    const buf = await createTestBuffer([], "WrongSheet");
    await expect(processExcelBuffer(buf, DEFAULT_RULES)).rejects.toThrow("シート");
  });

  it("handles -- and empty ROAS/clicks as 0", async () => {
    const buf = await createTestBuffer([
      { [COLUMNS.ENTITY]: TARGET_ENTITY, [COLUMNS.ROAS]: "--", [COLUMNS.CLICKS]: "", [COLUMNS.BID]: 50 },
    ]);

    const { result } = await processExcelBuffer(buf, DEFAULT_RULES);
    // ROAS=0, clicks=0 → rule1 (delta=-1)
    expect(result.rows[0]?.delta).toBe(-1);
    expect(result.rows[0]?.newBid).toBe(49);
  });
});
