import type { ProcessResult } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Download } from "lucide-react";

interface ResultSectionProps {
  result: ProcessResult;
  onDownload: () => void;
}

const RULE_LABELS = [
  "ROAS=0, クリック≦閾値",
  "ROAS=0, クリック>閾値",
  "0<ROAS<下限",
  "下限≦ROAS<上限",
  "ROAS≧上限",
];

export function ResultSection({ result, onDownload }: ResultSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">処理結果</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* サマリー */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">対象キーワード数</p>
              <p className="text-2xl font-bold text-gray-900">
                {result.totalRows.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-blue-600">変更された行数</p>
              <p className="text-2xl font-bold text-blue-700">
                {result.changedRows.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">変更なし</p>
              <p className="text-2xl font-bold text-gray-900">
                {(result.totalRows - result.changedRows).toLocaleString()}
              </p>
            </div>
          </div>

          {/* ルール別内訳 */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-700">
              ルール別内訳
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-2 pr-4 text-left font-medium text-gray-500">
                      ルール
                    </th>
                    <th className="pb-2 text-right font-medium text-gray-500">
                      該当数
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {RULE_LABELS.map((label, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-2 pr-4 text-gray-700">{label}</td>
                      <td className="py-2 text-right font-medium tabular-nums">
                        {result.ruleCounts[i]?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ダウンロード */}
          <Button
            onClick={onDownload}
            className="bg-green-600 hover:bg-green-700"
          >
            <Download className="mr-2 h-4 w-4" />
            調整済みファイルをダウンロード
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
