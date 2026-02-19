/** 入札調整ルール設定 */
export interface Rules {
  /** クリック閾値（ROAS=0時の判定基準） */
  clickThreshold: number;
  /** ROAS下限（これ未満は低ROAS） */
  roasLower: number;
  /** ROAS上限（これ以上は高ROAS） */
  roasUpper: number;
  /** ROAS=0 かつ クリック<=閾値 のΔ */
  delta1: number;
  /** ROAS=0 かつ クリック>閾値 のΔ */
  delta2: number;
  /** 0<ROAS<下限 のΔ */
  delta3: number;
  /** 下限<=ROAS<上限 のΔ */
  delta4: number;
  /** ROAS>=上限 のΔ */
  delta5: number;
}

/** Excelから読み取ったキーワード行 */
export interface KeywordRow {
  /** 元のExcel行番号（1-based） */
  rowIndex: number;
  /** 現在の入札額 */
  currentBid: number;
  /** ROAS値 */
  roas: number;
  /** クリック数 */
  clicks: number;
  /** 適用されたΔ値 */
  delta: number;
  /** 調整後の入札額 */
  newBid: number;
}

/** 処理結果サマリー */
export interface ProcessResult {
  /** 処理対象行数 */
  totalRows: number;
  /** 変更された行数 */
  changedRows: number;
  /** 各ルールに該当した行数 */
  ruleCounts: [number, number, number, number, number];
  /** 処理された行の詳細 */
  rows: KeywordRow[];
}
