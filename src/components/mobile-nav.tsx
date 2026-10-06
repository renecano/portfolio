"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LanguageSwitcher, type LanguageSwitcherLabels } from "./language-switcher";
import { ThemeSwitcher, type ThemeSwitcherLabels } from "./theme-switcher";

export type MobileNavLabels = { open: string; close: string; nav: string };

export function MobileNav({
  links,
  labels,
  language,
  theme,
}: {
  links: { href: string; label: string }[];
  labels: MobileNavLabels;
  language: LanguageSwitcherLabels;
  theme: ThemeSwitcherLabels;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 items-center justify-center rounded-xl border border-line bg-surface shadow-soft"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id={id} aria-label={labels.nav} hidden={!open} className="absolute inset-x-0 top-full z-40 border-b border-line bg-bg px-5 py-3 shadow-card">
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-line no-underline last:border-0">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <LanguageSwitcher labels={language} />
          <ThemeSwitcher name="theme-mobile" labels={theme} />
        </div>
      </nav>
    </div>
  );
}
