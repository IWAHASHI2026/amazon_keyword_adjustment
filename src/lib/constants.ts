import type { Rules } from "@/types";

/** Excel列名定義 */
export const COLUMNS = {
  ENTITY: "エンティティ",
  ROAS: "ROAS",
  CLICKS: "クリック数",
  BID: "入札額",
  OPERATION: "操作",
} as const;

/** フィルター対象のエンティティ値 */
export const TARGET_ENTITY = "キーワード";

/** 操作列に書き込む値 */
export const OPERATION_UPDATE = "更新";

/** 入札額の下限・上限 */
export const BID_MIN = 1;
export const BID_MAX = 200;

/** デフォルトルール */
export const DEFAULT_RULES: Rules = {
  clickThreshold: 30,
  roasLower: 5,
  roasUpper: 10,
  delta1: -1,
  delta2: -7,
  delta3: -5,
  delta4: 0,
  delta5: 3,
};
