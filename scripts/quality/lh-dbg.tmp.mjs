import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new"] });
for (const url of process.argv.slice(2)) {
  const r = await lighthouse(url, { port: chrome.port, output: "json", onlyCategories: ["performance"] });
  const a = r.lhr.audits;
  const el = a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node;
  console.log(url, "score", r.lhr.categories.performance.score, "LCP", Math.round(a["largest-contentful-paint"].numericValue), "el:", el?.snippet?.slice(0, 160));
  const imgs = a["network-requests"].details.items.filter((i) => i.resourceType === "Image").map((i) => [decodeURIComponent(i.url).replace(/.*url=/, "").slice(0, 60), Math.round(i.transferSize / 1024) + "KB", i.priority]);
  console.log("  imgs", JSON.stringify(imgs.slice(0, 6)));
}
await chrome.kill();
