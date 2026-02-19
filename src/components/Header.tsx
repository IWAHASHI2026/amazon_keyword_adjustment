export function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900">
          キーワード入札価格調整ツール
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Amazon広告バルクファイル(.xlsx)をアップロードし、ROAS・クリック数に基づいて入札額を自動調整します。
        </p>
      </div>
    </header>
  );
}
