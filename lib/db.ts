import { neon } from "@neondatabase/serverless";

let _sql: ReturnType<typeof neon> | null = null;

export function sql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    _sql = neon(url);
  }
  return _sql;
}

export type Article = {
  id: number;
  url: string;
  title: string;
  summary: string | null;
  ai_summary: string | null;
  source: string;
  source_category: string;
  author: string | null;
  image_url: string | null;
  tags: string[] | null;
  published_at: string;
  fetched_at: string;
};
