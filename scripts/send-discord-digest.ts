import { CATEGORIES } from "../src/lib/categories";
import { readArticlesForDate } from "../src/lib/newsStore";
import { extractTrendingKeywords } from "../src/lib/trending";
import { kstDateString } from "../src/lib/date";
import type { Article } from "../src/lib/types";

const MAX_TITLES_PER_CATEGORY = 3;
const MAX_TITLE_LENGTH = 60;
// Keys must match CategoryKey exactly; an unmatched key silently falls back to grey.
const CATEGORY_COLORS: Record<string, number> = {
  ai: 0x8b5cf6,
  it: 0x3b82f6,
  business: 0xf59e0b,
  politics: 0x6b7280,
  society: 0xdc2626,
  world: 0x10b981,
  science: 0x0ea5e9,
  health: 0x14b8a6,
  sports: 0xef4444,
  entertainment: 0xec4899,
};

// Discord accepts at most 10 embeds per webhook message. With 10 categories plus the
// trending embed we now exceed that, so the digest goes out as several messages
// instead of silently dropping the tail categories.
const MAX_EMBEDS_PER_MESSAGE = 10;
// Discord also caps the combined text of all embeds in one message at 6000 characters
// (title + description, and markdown link URLs count too). Long news URLs pushed some
// digests over it ("Embed size exceeds maximum size of 6000"), so chunks are also cut by size.
const MAX_EMBED_CHARS_PER_MESSAGE = 5500;

type Embed = { title?: string; description?: string; color?: number };

function embedChars(e: Embed): number {
  return (e.title?.length ?? 0) + (e.description?.length ?? 0);
}

function chunkEmbeds(embeds: Embed[]): Embed[][] {
  const chunks: Embed[][] = [];
  let current: Embed[] = [];
  let size = 0;
  for (const e of embeds) {
    const n = embedChars(e);
    if (current.length > 0 && (current.length >= MAX_EMBEDS_PER_MESSAGE || size + n > MAX_EMBED_CHARS_PER_MESSAGE)) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(e);
    size += n;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

function truncateTitle(title: string): string {
  return title.length > MAX_TITLE_LENGTH ? `${title.slice(0, MAX_TITLE_LENGTH)}…` : title;
}

function listTitles(articles: Article[]): string {
  const lines = articles
    .slice(0, MAX_TITLES_PER_CATEGORY)
    .map((a) => `- [${truncateTitle(a.title)}](${a.link})`);
  return lines.join("\n") || "수집된 기사가 없습니다.";
}

async function sendToDiscord(webhookUrl: string, payload: unknown): Promise<void> {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Discord webhook failed: ${res.status} ${await res.text()}`);
  }
}

async function main() {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) throw new Error("DISCORD_WEBHOOK_URL env var is required");

  const today = kstDateString();
  const articles = await readArticlesForDate(today);

  if (articles.length === 0) {
    console.log("[send-discord-digest] No articles collected today, skipping send.");
    return;
  }

  const trending = extractTrendingKeywords(articles, 8);

  const embeds: Embed[] = [];

  if (trending.length > 0) {
    embeds.push({
      title: "🔥 오늘의 급상승 키워드",
      description: trending.map((t) => `\`${t.keyword}\` (${t.count})`).join("  "),
      color: 0x8b5cf6,
    });
  }

  // TODO: AI 카테고리 요약 재도입 (Anthropic API 키가 워크스페이스에 스코프되면)
  for (const category of CATEGORIES) {
    const categoryArticles = articles.filter((a) => a.category === category.key);
    if (categoryArticles.length === 0) continue;

    embeds.push({
      title: `${category.emoji} ${category.label} (${categoryArticles.length}건)`,
      description: listTitles(categoryArticles).slice(0, 4096),
      color: CATEGORY_COLORS[category.key] ?? 0x6b7280,
    });
  }

  const chunks = chunkEmbeds(embeds);
  for (const [i, chunk] of chunks.entries()) {
    await sendToDiscord(webhookUrl, {
      // Only the first message carries the heading; the rest continue it.
      content: i === 0 ? `📰 **${today} 오늘의 뉴스 브리핑**` : undefined,
      embeds: chunk,
    });
  }

  console.log(`[send-discord-digest] Sent digest for ${today} with ${embeds.length} embeds in ${chunks.length} messages.`);
}

main().catch((err) => {
  console.error("[send-discord-digest] Fatal error:", err);
  process.exit(1);
});
