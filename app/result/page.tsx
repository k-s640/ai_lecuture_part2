"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function ResultPage() {
  const params = useSearchParams();
  const router = useRouter();

  const title = params.get("title") || "";
  const score = Number(params.get("score")) || 0;
  const comment = params.get("comment") || "";
  const matches = JSON.parse(params.get("matches") || "[]");
  const links = JSON.parse(params.get("links") || "[]");

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-600 mb-4">
          🔗 一次根拠分析結果
        </h1>

        {title && <h2 className="text-lg text-gray-600 mb-6">📰 {title}</h2>}

        <section className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-2">📊 信頼度スコア</h2>
          <p className="text-4xl font-bold text-blue-600">{score} / 100</p>
          <p className="text-gray-600 mt-2">{comment}</p>
        </section>

        <section className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">📁 出典候補（本文中）</h2>
          {matches.length > 0 ? (
            matches.map((m: string, i: number) => (
              <p key={i} className="border-l-4 border-blue-400 pl-3 mb-2 text-gray-700">
                {m}
              </p>
            ))
          ) : (
            <p className="text-gray-500">出典に関する記述は見つかりませんでした。</p>
          )}
        </section>

        <section className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">🔗 ページ内リンク</h2>
          {links.length > 0 ? (
            links.map((l: string, i: number) => (
              <a
                key={i}
                href={l}
                className="block text-blue-600 hover:underline mb-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                {l}
              </a>
            ))
          ) : (
            <p className="text-gray-500">有効なリンクは見つかりませんでした。</p>
          )}
        </section>

        <div className="flex justify-center">
          <button
            onClick={() => router.push("/")}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-xl"
          >
            もう一度探す
          </button>
        </div>
      </div>
    </main>
  );
}