import Parser from "rss-parser";
import { sql } from "./db";
import { SOURCES, type FeedSource } from "./sources";
import { enrichArticle } from "./summarize";

const parser = new Parser({
  timeout: 15_000,
  headers: { "User-Agent": "ai-news-bot/1.0 (+https://github.com/)" },
});

const HARD_TIMEOUT_MS = 20_000;

function stripHtml(s: string | undefined | null): string {
  if (!s) return "";
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(s: string, n = 600) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

type Item = {
  url: string;
  title: string;
  summary: string;
  author: string | null;
  imageUrl: string | null;
  publishedAt: Date;
};

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}

async function fetchRss(src: FeedSource): Promise<Item[]> {
  const feed = await withTimeout(parser.parseURL(src.url), HARD_TIMEOUT_MS);
  return (feed.items || [])
    .filter((i) => i.link && i.title)
    .map((i) => {
      const rawContent = (i.content || i["content:encoded"] || i.contentSnippet || i.summary || "") as string;
      const img =
        (i.enclosure as { url?: string })?.url ||
        extractImg(rawContent) ||
        extractImg((i["media:content"] as unknown as { $?: { url?: string } })?.$?.url || "") ||
        null;
      const pub = i.isoDate || i.pubDate || new Date().toISOString();
      return {
        url: String(i.link),
        title: String(i.title).trim(),
        summary: truncate(stripHtml(rawContent), 600),
        author: (i.creator || i["dc:creator"] || null) as string | null,
        imageUrl: img,
        publishedAt: new Date(pub),
      };
    });
}

function extractImg(html: string): string | null {
  if (!html) return null;
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

async function fetchReddit(src: FeedSource): Promise<Item[]> {
  const res = await withTimeout(
    fetch(src.url, { headers: { "User-Agent": "ai-news-bot/1.0" } }),
    HARD_TIMEOUT_MS,
  );
  if (!res.ok) throw new Error(`reddit ${res.status}`);
  const json = (await res.json()) as { data: { children: { data: RedditPost }[] } };
  return (json.data?.children || [])
    .map((c) => c.data)
    .filter((p) => p && !p.stickied && p.title && p.permalink)
    .map((p) => ({
      url: `https://www.reddit.com${p.permalink}`,
      title: p.title.trim(),
      summary: truncate(stripHtml(p.selftext || ""), 600),
      author: p.author || null,
      imageUrl: p.thumbnail && p.thumbnail.startsWith("http") ? p.thumbnail : null,
      publishedAt: new Date((p.created_utc || 0) * 1000),
    }));
}

type RedditPost = {
  title: string;
  permalink: string;
  author?: string;
  selftext?: string;
  thumbnail?: string;
  created_utc?: number;
  stickied?: boolean;
};

async function fetchOne(src: FeedSource): Promise<Item[]> {
  if (src.kind === "reddit") return fetchReddit(src);
  return fetchRss(src);
}

export type IngestStats = {
  sourcesOk: number;
  sourcesFail: number;
  newArticles: number;
  perSource: { name: string; ok: boolean; items: number; error?: string }[];
};

export async function runIngest(opts?: { enrichLimit?: number }): Promise<IngestStats> {
  const db = sql();
  const runStart = await db`INSERT INTO ingest_runs DEFAULT VALUES RETURNING id` as { id: number }[];
  const runId = runStart[0]?.id;

  const stats: IngestStats = { sourcesOk: 0, sourcesFail: 0, newArticles: 0, perSource: [] };
  const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 30; // 30-day horizon

  const results = await Promise.allSettled(
    SOURCES.map(async (src) => ({ src, items: await fetchOne(src) })),
  );

  const fresh: (Item & { source: FeedSource })[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") {
      stats.sourcesOk++;
      stats.perSource.push({ name: r.value.src.name, ok: true, items: r.value.items.length });
      for (const it of r.value.items) {
        if (!Number.isFinite(it.publishedAt.getTime())) continue;
        if (it.publishedAt.getTime() < cutoff) continue;
        fresh.push({ ...it, source: r.value.src });
      }
    } else {
      stats.sourcesFail++;
      stats.perSource.push({ name: "unknown", ok: false, items: 0, error: String(r.reason?.message || r.reason) });
    }
  }

  // Dedupe by URL within this batch
  const byUrl = new Map<string, (typeof fresh)[number]>();
  for (const f of fresh) if (!byUrl.has(f.url)) byUrl.set(f.url, f);
  const batch = Array.from(byUrl.values());

  // Figure out which URLs are already in DB to avoid re-enriching
  const urls = batch.map((b) => b.url);
  const existing = urls.length
    ? (await db`SELECT url FROM articles WHERE url = ANY(${urls})` as { url: string }[])
    : [];
  const existingSet = new Set(existing.map((e) => e.url));
  const toInsert = batch.filter((b) => !existingSet.has(b.url));

  // Optional LLM enrichment — capped to avoid huge bills
  const enrichCap = opts?.enrichLimit ?? 40;
  let enriched = 0;
  for (const item of toInsert) {
    if (enriched >= enrichCap) break;
    const enrich = await enrichArticle(item.title, item.summary);
    if (enrich) {
      (item as { _ai?: { summary: string; tags: string[] } })._ai = enrich;
      enriched++;
    }
  }

  for (const item of toInsert) {
    const ai = (item as { _ai?: { summary: string; tags: string[] } })._ai;
    try {
      await db`
        INSERT INTO articles (url, title, summary, ai_summary, source, source_category, author, image_url, tags, published_at)
        VALUES (${item.url}, ${item.title}, ${item.summary || null}, ${ai?.summary || null},
                ${item.source.name}, ${item.source.category}, ${item.author},
                ${item.imageUrl}, ${ai?.tags || []}, ${item.publishedAt.toISOString()})
        ON CONFLICT (url) DO NOTHING
      `;
      stats.newArticles++;
    } catch (err) {
      console.warn("[ingest] insert failed", item.url, (err as Error).message);
    }
  }

  if (runId) {
    await db`
      UPDATE ingest_runs SET finished_at = NOW(),
        sources_ok = ${stats.sourcesOk},
        sources_fail = ${stats.sourcesFail},
        new_articles = ${stats.newArticles}
      WHERE id = ${runId}
    `;
  }
  return stats;
}
