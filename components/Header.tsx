export function Header({ lastUpdated }: { lastUpdated?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800/80 bg-ink-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-indigo-500 text-ink-950 font-bold">
            ✦
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">AI News</h1>
            <p className="text-xs text-ink-400">
              Hourly updates from the frontier · {lastUpdated || "—"}
            </p>
          </div>
        </div>
        <a
          href="https://github.com"
          className="hidden text-sm text-ink-400 hover:text-ink-100 md:block"
        >
          source →
        </a>
      </div>
    </header>
  );
}
