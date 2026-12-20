"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

const subscribe = () => () => {};
const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

export type ThemeSwitcherLabels = { legend: string; system: string; light: string; dark: string };

const OPTIONS = [
  { value: "system", icon: "M4 5h16v11H4zM8 20h8M12 16v4" },
  { value: "light", icon: "M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" },
  { value: "dark", icon: "M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z" },
] as const;

/** El tema nuevo se abre en círculo desde el control (View Transitions); sin soporte o sin movimiento, cambia directo. */
function switchTheme(from: HTMLElement, apply: () => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  const r = from.parentElement!.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document
    .startViewTransition(() => flushSync(apply))
    .ready.then(() =>
      document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }),
    )
    .catch(() => {});
}

export function ThemeSwitcher({ name, labels }: { name: string; labels: ThemeSwitcherLabels }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <fieldset className="flex rounded-lg border border-line bg-surface p-0.5">
      <legend className="sr-only">{labels.legend}</legend>
      {OPTIONS.map((o) => {
        const checked = mounted && theme === o.value;
        const label = labels[o.value];
        return (
          <label
            key={o.value}
            title={label}
            className={`relative flex size-10 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
              checked ? "bg-subtle text-ink" : "text-muted hover:text-ink"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={checked} onChange={(e) => switchTheme(e.currentTarget, () => setTheme(o.value))} className="sr-only" />
            <span className="sr-only">{label}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={o.icon} />
            </svg>
          </label>
        );
      })}
    </fieldset>
  );
}
