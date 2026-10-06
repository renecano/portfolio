// Clases compartidas entre el panel del chat y su esqueleto (lo que se ve mientras el panel
// se carga). Mantenerlas en un solo lugar evita saltos de diseño al reemplazar uno por otro.
export const CHAT = {
  root: "flex flex-col gap-4",
  log: "flex h-[360px] flex-col gap-4 overflow-y-auto rounded-xl border border-line bg-bg p-4 sm:p-5",
  centered: "m-auto text-sm text-muted",
  form: "flex flex-col gap-2",
  box: "flex flex-col gap-2 rounded-xl border border-line bg-surface p-2 focus-within:border-accent sm:flex-row sm:items-end",
  textarea: "min-h-11 w-full min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] outline-none placeholder:text-muted disabled:cursor-not-allowed",
  actions: "flex shrink-0 items-center justify-end gap-2",
  send: "inline-flex min-h-11 items-center rounded-lg bg-accent px-4.5 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60",
  footer: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-muted",
  toggle: "inline-flex min-h-11 items-center gap-2",
  checkbox: "size-4 accent-[var(--accent)]",
  notice: "min-h-5 text-[13px] text-muted",
} as const;
