import { useState, useCallback } from "react";
import type { Rules, ProcessResult } from "./types";
import { DEFAULT_RULES } from "./lib/constants";
import { processExcel } from "./lib/processExcel";
import { Header } from "./components/Header";
import { FileUpload } from "./components/FileUpload";
import { RuleEditor } from "./components/RuleEditor";
import { ResultSection } from "./components/ResultSection";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [rules, setRules] = useState<Rules>(DEFAULT_RULES);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setBuffer(null);
    setError(null);
  }, []);

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    setBuffer(null);

    try {
      const { result: r, buffer: b } = await processExcel(file, rules);
      setResult(r);
      setBuffer(b);
    } catch (e) {
      setError(e instanceof Error ? e.message : "予期しないエラーが発生しました。");
    } finally {
      setProcessing(false);
    }
  }, [file, rules]);

  const handleDownload = useCallback(() => {
    if (!buffer || !file) return;
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(/\.xlsx$/, "_adjusted.xlsx");
    a.click();
    URL.revokeObjectURL(url);
  }, [buffer, file]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <FileUpload
          onFileSelect={handleFileSelect}
          disabled={processing}
          currentFile={file?.name}
        />

        <RuleEditor
          rules={rules}
          onRulesChange={setRules}
          onProcess={handleProcess}
          canProcess={file !== null}
          processing={processing}
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        )}

        {result && (
          <ResultSection result={result} onDownload={handleDownload} />
        )}
      </main>
    </div>
  );
}
