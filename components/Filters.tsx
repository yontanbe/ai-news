"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

const CATEGORIES = [
  { id: "", label: "All" },
  { id: "labs", label: "Frontier Labs" },
  { id: "products", label: "AI Products" },
  { id: "news", label: "News" },
  { id: "research", label: "Research" },
  { id: "community", label: "Community" },
];

export function Filters({
  activeCategory,
  q,
}: {
  activeCategory: string;
  q: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, start] = useTransition();

  const setParam = useCallback(
    (key: string, val: string | null) => {
      const p = new URLSearchParams(sp.toString());
      if (val) p.set(key, val);
      else p.delete(key);
      start(() => router.replace(`/?${p.toString()}`));
    },
    [router, sp],
  );

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setParam("category", c.id || null)}
            className={`chip ${activeCategory === c.id ? "chip-active" : ""}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setParam("q", String(fd.get("q") || "") || null);
        }}
        className="relative"
      >
        <input
          name="q"
          defaultValue={q}
          placeholder="Search titles & summaries…"
          className="w-full rounded-xl border border-ink-800 bg-ink-900 px-4 py-2 text-sm text-ink-100
                     placeholder-ink-500 outline-none focus:border-accent/50 md:w-80"
        />
        {pending && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-500">…</span>
        )}
      </form>
    </div>
  );
}
