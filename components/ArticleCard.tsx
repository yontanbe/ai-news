import type { Article } from "@/lib/db";

function timeAgo(iso: string): string {
  const d = new Date(iso).getTime();
  const diff = Date.now() - d;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  const mo = Math.floor(days / 30);
  return `${mo}mo ago`;
}

const CATEGORY_COLORS: Record<string, string> = {
  labs: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  products: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
  news: "text-amber-300 bg-amber-500/10 border-amber-500/20",
  research: "text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/20",
  community: "text-sky-300 bg-sky-500/10 border-sky-500/20",
};

export function ArticleCard({ a }: { a: Article }) {
  const blurb = a.ai_summary || a.summary || "";
  const catCls = CATEGORY_COLORS[a.source_category] || "text-ink-200 bg-ink-800 border-ink-700";
  return (
    <a href={a.url} target="_blank" rel="noopener noreferrer" className="card group animate-fade-in">
      {a.image_url && (
        <div className="aspect-[16/9] w-full overflow-hidden bg-ink-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={a.image_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2 text-xs">
          <span className={`rounded-full border px-2 py-0.5 ${catCls}`}>
            {a.source_category}
          </span>
          <span className="text-ink-400">{a.source}</span>
          <span className="text-ink-600">·</span>
          <span className="text-ink-500">{timeAgo(a.published_at)}</span>
        </div>
        <h3 className="text-lg font-semibold leading-snug text-ink-50 group-hover:text-white">
          {a.title}
        </h3>
        {blurb && (
          <p className="line-clamp-3 text-sm text-ink-300">{blurb}</p>
        )}
        {a.tags && a.tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {a.tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded-md bg-ink-800 px-2 py-0.5 text-[11px] text-ink-300">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </a>
  );
}
