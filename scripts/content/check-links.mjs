// Comprueba en red cada URL publicada en content/ y escribe content/generated/link-report.json.
// No forma parte de los tests unitarios (depende de la red); se corre antes de publicar.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, allUrls, textFiles } from "./lib.mjs";

// Sitios que bloquean peticiones automáticas: se reportan, pero no cuentan como rotos.
const BOT_WALLS = [/linkedin\.com/, /udemy\.com|ude\.my/];

const urls = new Map();
for (const f of textFiles(["content"], [".json", ".mdx"])) {
  if (f.path.startsWith("content/generated/")) continue;
  for (const u of allUrls(f.text)) (urls.get(u) ?? urls.set(u, new Set()).get(u)).add(f.path);
}

async function check(url, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i++) {
    last = await checkOnce(url);
    if (last.status !== 0) return last;
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  return last;
}

async function checkOnce(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
        headers: { "user-agent": "Mozilla/5.0 (portfolio link check)" },
      });
      if (res.ok || method === "GET") return { status: res.status, finalUrl: res.url };
    } catch (e) {
      if (method === "GET") return { status: 0, error: e.message };
    }
  }
}

const results = [];
for (const [url, files] of urls) {
  const r = await check(url);
  const blocked = BOT_WALLS.some((re) => re.test(url));
  const ok = r.status >= 200 && r.status < 400;
  results.push({ url, ...r, ok, blocked: !ok && blocked, files: [...files] });
  console.log(`${ok ? "ok " : blocked ? "bot" : "ERR"} ${r.status} ${url}`);
}

mkdirSync(join(ROOT, "content", "generated"), { recursive: true });
writeFileSync(
  join(ROOT, "content", "generated", "link-report.json"),
  JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2) + "\n",
);
const broken = results.filter((r) => !r.ok && !r.blocked);
if (broken.length) {
  console.error(`\n${broken.length} link(s) roto(s)`);
  process.exit(1);
}
console.log(`\n${results.length} links revisados, ${results.filter((r) => r.blocked).length} detrás de bloqueo anti-bots`);
