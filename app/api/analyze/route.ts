import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

async function checkLinkConfidence(link: string): Promise<number> {
  try {
    const res = await fetch(link, { redirect: "follow" });
    if (!res.ok) return 0;

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("pdf")) return 40;

    const html = await res.text();
    const $ = cheerio.load(html);
    const title = $("title").text() || "";

    if (/報告書|統計|調査|結果|分析|白書|資料/i.test(title)) return 40;
    if (/gov|go\.jp/i.test(link)) return 25;
    if (/data|report/i.test(link)) return 15;
    return 5;
  } catch {
    return 0;
  }
}

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URLが指定されていません" }, { status: 400 });

    const res = await fetch(url);
    if (!res.ok) return NextResponse.json({ error: "ページの取得に失敗しました" }, { status: 500 });

    const html = await res.text();
    const $ = cheerio.load(html);
    const text = $("body").text();

    // 一次根拠ワード
    const keywords = ["出典", "引用", "参考", "統計", "報告書", "データ", "資料", "根拠", "調査", "source"];
    const matches = keywords
      .map((kw) => text.match(new RegExp(`.{0,30}${kw}.{0,30}`, "gi")))
      .flat()
      .filter(Boolean) as string[];

    // リンク抽出
    const links: string[] = [];
    $("a").each((_, el) => {
      const href = $(el).attr("href");
      if (href && /(pdf|gov|go\.jp|stat|report|data)/i.test(href)) {
        const abs = href.startsWith("http") ? href : new URL(href, url).toString();
        links.push(abs);
      }
    });

    // --- 本文根拠チェック ---
        // --- 本文根拠チェック ---
        const hasBodyEvidence = matches.length > 0;
        const evidenceScore = Math.min(matches.length * 5, 20); // 根拠の数に応じて最大20点
        let score = evidenceScore;
    
        // --- 一次資料リンクのスコア ---
        const limitedLinks = links.slice(0, 3);
        const linkScores = await Promise.all(limitedLinks.map(checkLinkConfidence));
        const linkScore = linkScores.reduce((a, b) => a + b, 0);
        score += linkScore;
    
        // --- メディア出典検出 ---
        const mediaSources = [
          "NHK",
          "朝日新聞",
          "読売新聞",
          "毎日新聞",
          "日経",
          "共同通信",
          "ロイター",
          "BBC",
          "AP通信",
        ];
        const mediaMentions = mediaSources.filter((m) => text.includes(m));
        const mediaScore = Math.min(mediaMentions.length * 10, 20); // 信頼メディアの数に応じて最大20点
        score += mediaScore;
    
        // --- 安全範囲に制限 ---
        if (score > 100) score = 100;
    
        // --- コメント ---
        let comment = "分析中です";
        if (score >= 85) comment = "一次根拠または信頼メディアによる高信頼な記事です";
        else if (score >= 60) comment = "一定の信頼性がありますが、一次資料は明示されていません";
        else if (score >= 30) comment = "根拠や出典がやや不明確です";
        else comment = "一次根拠が確認できませんでした";

    return NextResponse.json({
      score,
      comment,
      sources: matches.slice(0, 5),
      links: limitedLinks,
    });
  } catch (error) {
    console.error("分析エラー:", error);
    return NextResponse.json({ error: "分析中にエラーが発生しました" }, { status: 500 });
  }
}