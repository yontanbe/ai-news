import { NextRequest, NextResponse } from "next/server";
import { sql, type Article } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category");
  const source = sp.get("source");
  const q = sp.get("q");
  const limit = Math.min(Number(sp.get("limit") || 60), 200);
  const offset = Math.max(Number(sp.get("offset") || 0), 0);

  const db = sql();
  try {
    const rows = (await db`
      SELECT id, url, title, summary, ai_summary, source, source_category,
             author, image_url, tags, published_at, fetched_at
      FROM articles
      WHERE (${category}::text IS NULL OR source_category = ${category})
        AND (${source}::text   IS NULL OR source = ${source})
        AND (${q}::text IS NULL OR title ILIKE ${"%" + (q || "") + "%"}
             OR COALESCE(ai_summary, summary, '') ILIKE ${"%" + (q || "") + "%"})
      ORDER BY published_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `) as Article[];
    return NextResponse.json({ ok: true, articles: rows });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}
