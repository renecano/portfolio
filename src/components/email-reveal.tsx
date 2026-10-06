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
        className="inline-flex min-h-12 items-center border border-ink px-5 font-medium hover:bg-ink hover:text-bg"
      >
        {labels.reveal}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`mailto:${email}`} className="inline-flex min-h-12 items-center bg-accent px-5 font-semibold text-accent-ink no-underline">
        {email}
      </a>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard?.writeText(email);
          setCopied(true);
        }}
        className="inline-flex min-h-12 items-center border border-line px-4 text-sm font-medium hover:border-ink"
      >
        {labels.copy}
      </button>
      <span role="status" className="text-sm text-muted">
        {copied ? labels.copied : ""}
      </span>
    </div>
  );
}
