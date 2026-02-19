import { useCallback, useState } from "react";
import { Upload } from "lucide-react";
import { Card, CardContent } from "./ui/card";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
  currentFile?: string;
}

export function FileUpload({ onFileSelect, disabled, currentFile }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith(".xlsx")) {
        alert("xlsxファイルを選択してください。");
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <Card>
      <CardContent className="pt-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragging
              ? "border-blue-400 bg-blue-50"
              : "border-gray-300 hover:border-gray-400"
          } ${disabled ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
          onClick={() => {
            if (!disabled) {
              document.getElementById("file-input")?.click();
            }
          }}
        >
          <Upload className="mb-3 h-10 w-10 text-gray-400" />
          <p className="text-sm font-medium text-gray-700">
            ここにファイルをドロップ、またはクリックして選択
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Amazon広告バルクファイル (.xlsx)
          </p>
          {currentFile && (
            <p className="mt-3 text-sm font-medium text-blue-600">
              {currentFile}
            </p>
          )}
          <input
            id="file-input"
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={handleChange}
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
