"use client";

import { useState } from "react";
import { decodeEmail } from "@/lib/obfuscate";

export type EmailRevealLabels = { reveal: string; copy: string; copied: string };

export function EmailReveal({ encoded, labels }: { encoded: string; labels: EmailRevealLabels }) {
  const [email, setEmail] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!email) {
    return (
      <button
        type="button"
        onClick={() => setEmail(decodeEmail(encoded))}
        className="bg-brand inline-flex min-h-13 items-center rounded-2xl px-6 font-bold text-white shadow-glow"
      >
        {labels.reveal}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`mailto:${email}`} className="bg-brand inline-flex min-h-13 items-center rounded-2xl px-6 font-bold text-white no-underline shadow-glow">
        {email}
      </a>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard?.writeText(email);
          setCopied(true);
        }}
        className="inline-flex min-h-13 items-center rounded-2xl border border-line bg-surface px-4 text-sm font-bold shadow-soft hover:border-accent"
      >
        {labels.copy}
      </button>
      <span role="status" className="text-sm text-muted">
        {copied ? labels.copied : ""}
      </span>
    </div>
  );
}
