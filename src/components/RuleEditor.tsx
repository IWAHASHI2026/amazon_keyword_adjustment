import { useState } from "react";
import type { Rules } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { DEFAULT_RULES } from "@/lib/constants";

interface RuleEditorProps {
  rules: Rules;
  onRulesChange: (rules: Rules) => void;
  onProcess: () => void;
  canProcess: boolean;
  processing: boolean;
}

interface FieldDef {
  key: keyof Rules;
  label: string;
  description: string;
  step?: string;
}

const THRESHOLD_FIELDS: FieldDef[] = [
  {
    key: "clickThreshold",
    label: "クリック閾値",
    description: "ROAS=0時の判定基準クリック数",
    step: "1",
  },
  {
    key: "roasLower",
    label: "ROAS下限",
    description: "この値未満は低ROAS",
    step: "0.1",
  },
  {
    key: "roasUpper",
    label: "ROAS上限",
    description: "この値以上は高ROAS",
    step: "0.1",
  },
];

const DELTA_FIELDS: FieldDef[] = [
  {
    key: "delta1",
    label: "Δ1: ROAS=0, クリック≦閾値",
    description: "入札額の変動（円）",
  },
  {
    key: "delta2",
    label: "Δ2: ROAS=0, クリック>閾値",
    description: "入札額の変動（円）",
  },
  {
    key: "delta3",
    label: "Δ3: 0<ROAS<下限",
    description: "入札額の変動（円）",
  },
  {
    key: "delta4",
    label: "Δ4: 下限≦ROAS<上限",
    description: "入札額の変動（円）",
  },
  {
    key: "delta5",
    label: "Δ5: ROAS≧上限",
    description: "入札額の変動（円）",
  },
];

function validate(rules: Rules): string | null {
  if (rules.clickThreshold < 0 || !Number.isInteger(rules.clickThreshold)) {
    return "クリック閾値は0以上の整数で入力してください。";
  }
  if (rules.roasLower <= 0) {
    return "ROAS下限は0より大きい値を入力してください。";
  }
  if (rules.roasUpper <= rules.roasLower) {
    return "ROAS上限はROAS下限より大きい値を入力してください。";
  }
  return null;
}

export function RuleEditor({
  rules,
  onRulesChange,
  onProcess,
  canProcess,
  processing,
}: RuleEditorProps) {
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: keyof Rules, value: string) => {
    const num = value === "" || value === "-" ? 0 : Number(value);
    if (value !== "" && value !== "-" && isNaN(num)) return;
    const newRules = { ...rules, [key]: value === "" || value === "-" ? value : num };
    onRulesChange(newRules as unknown as Rules);
    setError(null);
  };

  const handleProcess = () => {
    const validationError = validate(rules);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onProcess();
  };

  const handleReset = () => {
    onRulesChange(DEFAULT_RULES);
    setError(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">調整ルール設定</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* 閾値設定 */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-700">判定閾値</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {THRESHOLD_FIELDS.map((field) => (
                <div key={field.key}>
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <Input
                    id={field.key}
                    type="number"
                    step={field.step ?? "1"}
                    value={rules[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="mt-1"
                  />
                  <p className="mt-0.5 text-xs text-gray-500">{field.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Δ設定 */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-700">入札額変動（Δ円）</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {DELTA_FIELDS.map((field) => (
                <div key={field.key}>
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <Input
                    id={field.key}
                    type="number"
                    step="1"
                    value={rules[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="mt-1"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600">{error}</p>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handleProcess}
              disabled={!canProcess || processing}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {processing ? "処理中..." : "入札額を調整する"}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              デフォルトに戻す
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
