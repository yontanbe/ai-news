# AI News

Hourly-updated feed of AI news from 25+ sources — OpenAI, Anthropic, Google,
DeepMind, Hugging Face, Cursor, GitHub, Replit, n8n, LangChain, The Verge,
TechCrunch, Ars Technica, r/LocalLLaMA, r/OpenAI, HN, and more.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind · Neon Postgres · Vercel.

![screenshot](https://img.shields.io/badge/status-live-10a37f)

## How it works

1. **Ingest** (`lib/ingest.ts`) fetches every feed in `lib/sources.ts`, dedupes by URL,
   and inserts new items into Neon.
2. *(Optional)* If `OPENAI_API_KEY` is set, each new article is summarized and
   tagged with `gpt-4o-mini` (capped at 40/run to control cost).
3. **Cron** — hit by GitHub Actions every hour (free) **and** Vercel Cron
   as a backup. Both routes call `POST /api/cron/ingest` protected by `CRON_SECRET`.
4. **Homepage** renders the newest 80 articles, filterable by category & search.

## Local dev

```bash
cp .env.example .env.local
# paste your Neon DATABASE_URL and a random CRON_SECRET
npm install
npm run db:init          # create tables
npm run ingest           # first fill
npm run dev              # http://localhost:3000
```

## Deploy

### 1. Neon
- Create a project at <https://console.neon.tech>
- Copy the **pooled** connection string → paste as `DATABASE_URL`

### 2. Vercel
```bash
vercel link
vercel env add DATABASE_URL     # paste Neon pooled URL
vercel env add CRON_SECRET      # any long random string
vercel env add OPENAI_API_KEY   # optional
vercel deploy --prod
```

### 3. Hourly cron
Vercel Hobby tier only allows daily crons. For true hourly updates use the
included GitHub Actions workflow — set two repo secrets:

- `SITE_URL` = `https://your-app.vercel.app`
- `CRON_SECRET` = same value you set on Vercel

The workflow at `.github/workflows/ingest.yml` fires every hour at :05 UTC.

### 4. First ingest
After deploy, run once manually:
```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://your-app.vercel.app/api/cron/ingest
```

## Adding sources
Edit `lib/sources.ts` — RSS and Reddit JSON are supported out of the box. The
ingester is defensive: a broken feed never breaks the run, it just gets logged.

## Endpoints
- `GET /api/articles?category=products&q=cursor&limit=50` — JSON list
- `POST /api/cron/ingest` (auth: `Bearer $CRON_SECRET`) — manual trigger

## License
MIT.
