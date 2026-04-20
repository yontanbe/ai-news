import { Suspense } from "react";
import { sql, type Article } from "@/lib/db";
import { Header } from "@/components/Header";
import { Filters } from "@/components/Filters";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Search = { category?: string; source?: string; q?: string };

async function getArticles(search: Search): Promise<Article[]> {
  try {
    const db = sql();
    const category = search.category || null;
    const source = search.source || null;
    const q = search.q || null;
    const rows = (await db`
      SELECT id, url, title, summary, ai_summary, source, source_category,
             author, image_url, tags, published_at, fetched_at
      FROM articles
      WHERE (${category}::text IS NULL OR source_category = ${category})
        AND (${source}::text   IS NULL OR source = ${source})
        AND (${q}::text IS NULL OR title ILIKE ${"%" + (q || "") + "%"}
             OR COALESCE(ai_summary, summary, '') ILIKE ${"%" + (q || "") + "%"})
      ORDER BY published_at DESC
      LIMIT 80
    `) as Article[];
    return rows;
  } catch (err) {
    console.error("[home] db error:", (err as Error).message);
    return [];
  }
}

async function getLastUpdated(): Promise<string> {
  try {
    const db = sql();
    const rows = (await db`
      SELECT MAX(fetched_at) AS last FROM articles
    `) as { last: string | null }[];
    const last = rows[0]?.last;
    return last ? new Date(last).toUTCString() : "no data yet";
  } catch {
    return "—";
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const [articles, lastUpdated] = await Promise.all([
    getArticles(sp),
    getLastUpdated(),
  ]);

  return (
    <>
      <Header lastUpdated={lastUpdated} />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="mb-8">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            What the AI world shipped today.
          </h2>
          <p className="mt-2 max-w-2xl text-ink-400">
            A live feed from OpenAI, Anthropic, Google, Cursor, Lovable, n8n and 25+
            other frontier sources. Updated hourly.
          </p>
        </section>

        <section className="mb-6">
          <Suspense>
            <Filters activeCategory={sp.category || ""} q={sp.q || ""} />
          </Suspense>
        </section>

        {articles.length === 0 ? (
          <EmptyState />
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </section>
        )}

        <footer className="mt-16 border-t border-ink-800 pt-6 text-center text-xs text-ink-500">
          Built with Next.js · Neon · Vercel. Not affiliated with any listed company.
        </footer>
      </main>
    </>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-ink-700 bg-ink-900/40 p-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink-800 text-2xl">
        ✦
      </div>
      <h3 className="text-lg font-medium">No articles yet</h3>
      <p className="mt-1 text-sm text-ink-400">
        Run the first ingest: <code className="rounded bg-ink-800 px-1.5 py-0.5">npm run ingest</code>
        , or hit <code className="rounded bg-ink-800 px-1.5 py-0.5">/api/cron/ingest?secret=…</code>
      </p>
    </div>
  );
}
