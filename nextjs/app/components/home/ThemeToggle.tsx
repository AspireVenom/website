"use client";

import { useSyncExternalStore, useState } from "react";

type Theme = "light" | "dark";

const resolved = (): Theme =>
  (document.documentElement.dataset.theme as Theme | undefined) ??
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/** Flips light/dark and remembers the choice. The pre-paint script in layout.tsx applies it on load. */
export default function ThemeToggle() {
  // Server render has no theme; the client reads the resolved one without an effect.
  const initial = useSyncExternalStore(
    () => () => {},
    resolved,
    () => null,
  );
  const [picked, setTheme] = useState<Theme | null>(null);
  const theme = picked ?? initial;

  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={theme ? `Switch to ${next} mode` : "Toggle color theme"}
      onClick={() => {
        const t = resolved() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = t;
        try {
          localStorage.setItem("theme", t);
        } catch {}
        setTheme(t);
      }}
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  );
}
