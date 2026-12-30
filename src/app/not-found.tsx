import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen infinite-viewport-grid flex items-center justify-center p-6">
      <div className="relative max-w-md w-full bg-[var(--paper)] border-2 border-[var(--ink)] p-8 text-center space-y-4 -rotate-1 shadow-[7px_7px_0_var(--shadow)]">
        <span className="pointer-events-none absolute -top-3 left-10 w-16 h-4 bg-[var(--tape)] -rotate-3" />
        <div className="font-marker text-7xl text-[#dc2626] leading-none">
          404!
        </div>
        <h1 className="font-marker text-3xl text-[var(--ink)] leading-tight">
          you wandered off the edge of the whiteboard
        </h1>
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Nothing scribbled here yet — even Byte is confused.
        </p>
        <div className="flex justify-center pt-1">
          <svg width="54" height="50" viewBox="0 0 54 50" aria-hidden="true">
            <circle cx="27" cy="27" r="15" fill="#fffef9" stroke="#141413" strokeWidth="2.2" />
            <path d="M14 18 L17 6 L24 14 M40 18 L37 6 L30 14" fill="#fffef9" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="22" cy="25" r="2.2" fill="#141413" />
            <circle cx="32" cy="25" r="2.2" fill="#141413" />
            <circle cx="27" cy="31" r="2.4" fill="#dc2626" />
          </svg>
        </div>
        <Link
          href="/"
          className="inline-block mt-1 px-5 py-2.5 bg-[var(--ink)] text-[var(--bg-board)] font-mono text-xs font-bold hover:opacity-90 transition"
        >
          ← back to home board
        </Link>
      </div>
    </main>
  );
}
