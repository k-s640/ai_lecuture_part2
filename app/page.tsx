"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAnalyze = async () => {
    if (!url) return alert("URLを入力してください！");
    setLoading(true);
  
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  
    const data = await res.json();
  
    // クエリパラメータに送るデータを整理
    const params = new URLSearchParams({
      score: data.score?.toString() || "0",
      comment: data.comment || "",
      title: data.title || "",
      matches: JSON.stringify(data.matches || []),
      links: JSON.stringify(data.links || []),
    });
  
    router.push(`/result?${params}`);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white shadow-md rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-blue-600 mb-6 text-center">
          🔍 SourceFinder
        </h1>

        <label className="block text-gray-700 font-medium mb-2">
          ニュースのURLを入力してください：
        </label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/article..."
          className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`mt-6 w-full ${
            loading ? "bg-gray-400" : "bg-blue-500 hover:bg-blue-600"
          } text-white font-semibold py-3 rounded-xl transition`}
        >
          {loading ? "分析中..." : "一次根拠を探す 🔎"}
        </button>
      </div>
    </main>
  );
}