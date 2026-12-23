# René Cano's portfolio

Bilingual site (Spanish / English) with my projects, certifications, achievements and experience, plus a chat with an AI version of me that answers by text or voice. I study Computer Science and Technology (Ingeniería en Tecnologías Computacionales) at Tec de Monterrey, Campus Toluca.

**Who it is for:**
- **Recruiters** with 30 seconds: the home page says who I am and what I do, and shows the competitions, technologies and projects; the CV downloads with one click and the contact section is at the end.
- **Technical teams** with 10 minutes: each of the 28 projects has a case study with the problem, what I built (and what the team did), architecture, results and known limits.

All the text comes from content files with verifiable backing: each published fact points to its source in [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md), and the certifications are in [`CERTIFICACIONES.md`](CERTIFICACIONES.md).

## See it live

- **Production:** [renecano.com](https://www.renecano.com) (on Vercel; `/es` and `/en`).
- **Preview:** on Vercel, protected with Vercel Authentication (you have to sign in to the project's account). Previews carry `noindex`.

## Run it locally

Requires Node 22 or later.

```bash
npm ci
npm run build && npx next start        # without keys: the chat shows "Próximamente / Coming soon"
```

With the simulated chat (no calls to Anthropic or ElevenLabs; the answers are announced as simulated):

```bash
npm run build
AI_MOCK=true npx next start            # PowerShell: $env:AI_MOCK="true"; npx next start
```

With the real chat, copy [`.env.example`](.env.example) to `.env.local` and fill in the keys (each variable is documented there). `npm run dev` also works in any of the three modes.

| Command | What it does |
|---|---|
| `npm run build` | Generates the chat's knowledge base and the CV as PDF (`prebuild`) and builds the site |
| `npm run lint` · `npm run typecheck` | ESLint and TypeScript |
| `npm test` | Unit and integration (Vitest): utilities, content, i18n, providers, limits, spending and chat routes with mocks |
| `npm run content:test` | Content validation: ES/EN parity, backing for every number, privacy, images, generated documents up to date |
| `npm run test:e2e` | Playwright + axe on desktop and mobile against the production build (starts one server without keys and another with `AI_MOCK`) |
| `npm run quality:lighthouse` | Lighthouse on mobile and desktop, both languages: median of 5 runs on mobile and 3 on desktop, with CPU throttling calibrated against PageSpeed Insights; fails if the median of any category falls below 95 |
| `npm run quality:psi` · `npm run quality:calibrate` | Runs PageSpeed Insights on a deployment (needs `PSI_API_KEY`) and computes k from the calibration study |
| `npm run quality:secrets` | Looks for keys and `.env` files in everything git tracks |
| `npm run quality:bundle` | Checks that no key (name or value) reaches the client's JavaScript, HTML or RSC |
| `npm run quality:bundle-size` · `npm run quality:report` | Measures the bundle and writes the measurements (Lighthouse, load times, bundle) into this README |
| `npm run content:links` | Checks every published external link over the network (repos, demos, certifications) |
| `npm run content:sources` · `npm run content:knowledge` | Regenerate `CONTENT_SOURCES.md`/`CERTIFICACIONES.md` and the chat's knowledge base |
| `npm run content:diagrams` | Draws the diagrams in `content/diagrams/*.mmd` (Mermaid syntax) as SVG with the site's own engine (`scripts/content/diagram-engine.mjs`, layout with ELK; no browser). In each case study they are embedded in the page and can be explored with cursor, touch or keyboard |
| `npm run certs:build -- "<folder>"` · `npm run cv:build` · `npm run profile:photo` · `npm run projects:media` | Certificate images (redacts personal data), CV as PDF, home photo (cutout with transparent background) and project screenshots (WebP without metadata; the originals live in `private/`, outside git) |

## Architecture

```mermaid
flowchart LR
  subgraph Content["content/ (single source)"]
    C1[profile · projects · MDX case studies]
    C2[certifications · ui ES/EN]
    C3[sources.json<br/>backing for each fact]
  end
  subgraph Build["Build (Next.js 16, static)"]
    B1["/es and /en pages<br/>SSG"]
    B2[Knowledge base<br/>knowledge.json]
    B3[PDF CV · OG images<br/>SVG diagrams]
  end
  subgraph Vercel
    P[HTML + CSS + JS]
    API["/api/chat/*<br/>serverless functions"]
  end
  C1 & C2 --> B1 & B2 & B3
  C3 -. tests .-> C1
  B1 & B3 --> P
  B2 --> API
  Browser -->|static pages| P
  Browser -->|chat| API
```

### Turning the chat on or off

The "Talk to René" chat is **off by default**. Its code, tests and documentation are still in the repository, but without the environment variable `NEXT_PUBLIC_CHAT_ENABLED=true` the site does not show it anywhere:

- There is no chat section, hero button, menu entry or link, in ES or EN.
- "How the chat works" (`/es/como-funciona-el-chat`, `/en/how-the-chat-works`) and its Open Graph image answer 404 and drop out of the sitemap.
- `/api/chat`, `/api/chat/status`, `/api/chat/speech/[id]` and `/api/chat/transcribe` answer 404 with no body.
- The microphone is blocked in `Permissions-Policy`, and Lighthouse does not measure the chat page.

To turn it on:

1. Set `NEXT_PUBLIC_CHAT_ENABLED=true` **before building** (the pages are static, so the value is fixed at build time). Locally, in `.env.local`; on Vercel, in Project → Settings → Environment Variables, and redeploy.
2. Add the chat's keys (see `.env.example`). Without `ANTHROPIC_API_KEY`, the enabled chat shows "Coming soon"; without the ElevenLabs keys, it works with text only.

The tests cover both states. `npm run build` builds the site with the chat off, and almost all the e2e tests use it; `npm run build:chat` builds another copy in `.next-chat` with the chat on, and `e2e/chat.spec.ts` and `e2e/chat-voice.spec.ts` run against it (the main server tests the off state in `e2e/chat-off.spec.ts`). The unit tests for the routes and the sitemap are in `src/lib/__tests__/chat-flag.test.ts`.

### Chat flow

The flow in this section describes the chat when it is on.

```mermaid
sequenceDiagram
  autonumber
  participant N as Browser
  participant S as Serverless routes (/api/chat)
  participant U as Upstash Redis
  participant A as Anthropic (Claude Opus 5.5)
  participant E as ElevenLabs
  N->>S: POST /api/chat (message + signed history)
  S->>S: same origin · validation · HMAC signatures
  S->>U: per-IP limit · messages per session · spending reservation
  S->>A: streaming with system prompt + cached knowledge base
  A-->>S: text in deltas
  S-->>N: SSE (delta… done with signature and voice URL)
  S->>U: actual spending of the day
  opt Voice answers
    N->>S: GET /api/chat/speech/[id] (only texts from this session)
    S->>E: streaming TTS (René's voice, VOICE_ID)
    E-->>N: streaming MP3 audio
  end
  opt Dictation
    N->>S: POST /api/chat/transcribe (audio)
    S->>E: Speech-to-Text (Scribe)
    S-->>N: text (if it fails: the browser's Web Speech API)
  end
```

The keys exist only in the serverless functions. The browser never talks directly to Anthropic, ElevenLabs or Upstash: the CSP limits `connect-src` and `media-src` to `'self'`.

## Repo map

```
content/                 All the site's text (see content/README.md)
  profile.{es,en}.json   Hero, bio, experience, education, achievements, skills
  projects.{es,en}.json  Cards of the 28 projects, in ranking order
  projects/{es,en}/*.mdx Case studies
  ui.{es,en}.json        Interface text (menu, buttons, chat, home sections)
  certifications.json    Certification inventory
  sources.json           Backing for each fact
  pages/                 "How the chat works" page (with placeholders for the limits)
  generated/             Chat knowledge base, certificate images
src/
  app/[locale]/          /es and /en routes: home, case studies, "How the chat works", 404, OG images
  app/api/chat/          Chat routes: the only ones that use keys
  components/            Sections; none contains text of its own
  components/chat/       Chat panel (loaded when approached), voice input
  i18n/                  Localized routes: /es/proyectos/… and /en/projects/…
  lib/                   Content, certifications, site URL
  lib/ai/                Chat: configuration, providers (real and mock), limits, spending, prompt
  instrumentation.ts     Prevents starting with AI_MOCK in production
  proxy.ts               Language detection and redirects (next-intl)
e2e/                     Playwright: navigation, home, case studies, certifications, CV, chat, a11y, SEO
tests/                   node:test: content, knowledge base, secrets, photo, Lighthouse method
scripts/                 Content, certificates, CV, photo, Lighthouse, bundle, links, secrets
public/                  WebP certificates, SVG diagrams, screenshots, CV, profile photo, brand (public/brand)
docs/brand/              Personal brand usage guide
.github/workflows/       CI and lockfile regeneration on Linux
```

## Technical decisions and why

- **Content separated from code.** All the text lives in `content/` with backing for each fact (`sources.json`). The tests fail if a number has no backing, if the languages do not have the same structure or if a component hard-codes text. That way no fact reaches the site without a source.
- **Static pages and next-intl only on the server.** Client components receive their text already resolved (plurals included), so neither next-intl nor its formatter reaches the browser. The localized routes come from a pure table shared by the router and the language switcher.
- **Language:** on the first visit, `/` redirects according to `Accept-Language` (Spanish by default). The switcher leads to the equivalent page with the translated slug, and the choice is stored for a year in the functional cookie `NEXT_LOCALE`.
- **Theme:** dark by default; the selector (system, light, dark) is stored in `localStorage` and the new theme opens in a circle from the selector (View Transitions; without support or with `prefers-reduced-motion`, it changes directly).
- **Email:** it does not appear in the HTML or in the React payload; it is assembled in the browser when "Show email" is pressed. That way bots reading the HTML do not find it. There is no form.
- **Mobile performance:**
  - No inline CSS: `experimental.inlineCss` was tried, but it duplicates the CSS inside the RSC payload (a case study's HTML went from 54 to 127 KB) and in CI it raised main-thread blocking. It was discarded.
  - Images that are not visible on load do not compete with the main one: cards are not preloaded, the screenshot gallery goes at the end of the case study and the home photo uses `srcset` (400/800 px) and high priority, because on mobile it is the first thing seen.
  - Each case study's main screenshot is served at quality 60, so that it arrives fast on slow mobile networks.
  - Only the main font (Geist) is preloaded; Geist Mono, used in labels, does not compete with the text.
  - The chat panel (3.8 KB brotli) loads when the section approaches the screen.
  - Sections below the fold use `content-visibility: auto`.
  - The first screen's animations only move things (no opacity 0), so as not to delay the LCP. The entrances of the other sections hide content only if there is JavaScript (`html.fx`): without JS everything is visible.
  - The home page's swell draws a still first frame and starts moving when the browser is idle (`requestIdleCallback` after `load`); it stops off screen or when the tab is hidden.
  - Images are WebP, not AVIF: on slow phones, decoding AVIF raises blocking time.
- **Personal brand:** an R drawn as an agent's path (from the start node to the goal), a reference to reinforcement learning. It is used in the header, the favicon, the iOS icon and the OG images. Construction, colors and usage rules in [`docs/brand/`](docs/brand/README.md).
- **Animated home page:** a swell of dots on `<canvas>` at the foot of the hero (the cursor lifts it and a click sends out a wave), a name whose letters thicken near the cursor, headings that enter letter by letter, competitions whose place rolls up to its number, a technology → projects tree computed from each case study's `stack`, a project mosaic uncovered in a cascade, a timeline that draws itself and a light that follows the cursor. Everything is decorative (`aria-hidden`) or has its full text for screen readers; with `prefers-reduced-motion` there is no movement and the swell stays as a still frame.
- **Names the visitor knows:** the home page says who each job was for ("a road safety research center") instead of acronyms; the formal names remain in each case study and in the CV (fields `card`, `context` and `highlights` in `content/`).
- **Chat with interchangeable providers:** `LLMProvider`, `TTSProvider` and `STTProvider` have a real and a mock implementation. The mock is only activated with `AI_MOCK=true` and never in production: the build (`next.config.ts`) and the server start (`src/instrumentation.ts`) fail if it is active.
- **Model:** Claude Opus 5.5 with adaptive reasoning at `low` effort (short, fast answers) and `fallbacks: "default"`, so that a refusal by the classifiers is retried on a fallback model. The knowledge base goes in the prompt cache, so it is not paid in full with every message. It can be changed with `ANTHROPIC_MODEL`.
- **Signed history, without storing conversations:** the browser resends the history and each assistant answer carries an HMAC signature tied to the session. Nobody can make up assistant turns, and the server does not need to store conversations.

## Quality and measured results

### Lighthouse by page, language and device

The Lighthouse, load time and bundle tables below are from October 8, 2026, and do not include the eleven projects added in December.

<!-- LIGHTHOUSE:START -->
Measured in CI (Ubuntu, GitHub Actions) on a production build: 2 full CI run(s) from 2026-10-08, each page with 5 runs on mobile and 3 on desktop. Each cell shows the median and, in parentheses, the range of all the individual runs when it varies. The CI threshold (95) applies to each page's median.

Mobile: emulated Moto G Power with simulated slow 4G. CPU throttling is k × each machine's BenchmarkIndex, with k calibrated against PageSpeed Insights (see "Calibration against PageSpeed Insights"): BenchmarkIndex 2232–4169 → multiplier 2.5–4.6× on 30 machine(s). Desktop: no CPU throttling.

| Page | Mobile perf. ES | Mobile perf. EN | Desktop perf. ES | Desktop perf. EN | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|---|---|
| Home | 95 (95–98) | 96.5 (95–98) | 100 | 100 | 100 | 100 | 100 |
| urbanmindx | 99 (96–100) | 99 (97–100) | 100 | 100 | 100 | 100 | 100 |
| livhire | 99 (96–100) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| helada | 97 (95–98) | 97 (95–98) | 100 | 100 | 100 | 100 | 100 |
| agentbuyer | 99 (99–100) | 98 (97–99) | 100 | 100 | 100 | 100 | 100 |
| cesvi-rat | 98 (97–100) | 98.5 (97–99) | 100 | 100 | 100 | 100 | 100 |
| packflow | 99 (97–99) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| home-inventory | 99 (97–100) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| fork-join-visualizer | 97 (96–99) | 97 (97–99) | 100 | 100 | 100 | 100 | 100 |
| fakenews-detector | 98.5 (97–99) | 99 (97–99) | 100 | 100 | 100 | 100 | 100 |
| anfitrion | 99 (96–100) | 98 (97–100) | 100 | 100 | 100 | 100 | 100 |
| neurofocus | 99 (97–100) | 99 (97–100) | 100 | 100 | 100 | 100 | 100 |
| ventas-inventario | 99 (96–99) | 99 | 100 | 100 | 100 | 100 | 100 |
| iot-plant-monitoring | 99 (97–99) | 99 (99–100) | 100 | 100 | 100 | 100 | 100 |
| How the chat works | 97 (95–98) | 97 (97–99) | 100 | 100 | 100 | 100 | 100 |

Accessibility, best practices and SEO show the lowest of the medians of the 4 cases (2 languages × 2 devices).
<!-- LIGHTHOUSE:END -->

### Load times

<!-- LOADTIMES:START -->
Median on mobile (simulated network and CPU, the worst case Lighthouse measures). FCP: first content; LCP: largest element; TBT: main-thread blocking; CLS: layout shift.

| Page | FCP ES / EN | LCP ES / EN | TBT ES / EN | CLS |
|---|---|---|---|---|
| Home | 1.11 s / 1.10 s | 2.88 s / 2.66 s | 24 ms / 22 ms | 0.000 |
| urbanmindx | 1.11 s / 1.11 s | 2.07 s / 2.05 s | 27 ms / 27 ms | 0.000 |
| livhire | 1.12 s / 1.11 s | 2.07 s / 2.07 s | 37 ms / 27 ms | 0.000 |
| helada | 1.10 s / 1.12 s | 2.50 s / 2.62 s | 32 ms / 29 ms | 0.000 |
| agentbuyer | 1.11 s / 1.12 s | 2.06 s / 2.29 s | 35 ms / 33 ms | 0.000 |
| cesvi-rat | 1.11 s / 1.10 s | 2.20 s / 2.22 s | 40 ms / 40 ms | 0.000 |
| packflow | 1.10 s / 1.11 s | 1.95 s / 1.95 s | 45 ms / 37 ms | 0.000 |
| home-inventory | 1.11 s / 1.10 s | 1.92 s / 1.94 s | 46 ms / 30 ms | 0.000 |
| fork-join-visualizer | 1.10 s / 1.10 s | 2.49 s / 2.51 s | 30 ms / 38 ms | 0.000 |
| fakenews-detector | 1.10 s / 1.11 s | 2.21 s / 1.92 s | 42 ms / 27 ms | 0.000 |
| anfitrion | 1.11 s / 1.11 s | 1.94 s / 2.19 s | 29 ms / 31 ms | 0.000 |
| neurofocus | 1.11 s / 1.10 s | 1.93 s / 1.93 s | 45 ms / 36 ms | 0.000 |
| ventas-inventario | 1.11 s / 1.10 s | 1.98 s / 1.92 s | 37 ms / 29 ms | 0.000 |
| iot-plant-monitoring | 1.12 s / 1.10 s | 1.95 s / 1.95 s | 45 ms / 31 ms | 0.000 |
| How the chat works | 1.11 s / 1.11 s | 2.52 s / 2.51 s | 83 ms / 84 ms | 0.000 |

On desktop, the LCP is between 0.57 and 0.69 s.
<!-- LOADTIMES:END -->

### Bundle size

<!-- BUNDLE:START -->
Measured on 2026-10-08 on the production build (`npm run quality:bundle-size`). It is what the browser downloads on the first visit.

| Page | HTML (brotli) | CSS (brotli) | JavaScript (brotli) | Uncompressed JavaScript | Total (brotli) |
|---|---|---|---|---|---|
| Home | 23.5 KB | 7.7 KB | 157.8 KB | 587.5 KB | 188.9 KB |
| Project case study | 8.4 KB | 7.7 KB | 155.6 KB | 580.5 KB | 171.7 KB |
| How the chat works | 6.5 KB | 7.7 KB | 155.6 KB | 580.5 KB | 169.8 KB |
| Chat panel (deferred) | — | — | 3.8 KB | 11.1 KB | loads when the chat is approached |
<!-- BUNDLE:END -->

### Accessibility (WCAG 2.2 AA)

- **axe-core** (WCAG 2.0/2.1/2.2 A and AA rules): 0 violations of any severity on the 54 pages (home, 25 case studies and "How the chat works", in the 2 languages), in light and dark theme, desktop and mobile. The chat is also audited with an active conversation.
- **Keyboard:** the first Tab focuses "Skip to content", focus is visible on every control, the mobile menu closes with Escape and returns focus, and the technology tree is navigated with Tab and Enter.
- **Structure:** unique landmarks, a single `h1` per page and `alt` on every image. Touch targets of at least 44 × 44 px on mobile.
- **Responsive:** no horizontal scroll at 360, 768, 1280 and 1920 px on every page. Screenshots in [`docs/screenshots/`](docs/screenshots).

### Tests

| Suite | Tests | What it covers |
|---|---|---|
| Content and tools (`node:test`) | 147 | ES/EN parity, backed numbers, privacy, images, photo without metadata, documents and knowledge base up to date, chat page, secret and bundle detectors; link checker policy (anti-bot walls, retries); Lighthouse CPU calibration (range measured against PageSpeed, fit filters), pages affected by a change, merging of results and handling of the PageSpeed key |
| Unit and integration (Vitest) | 110 | Utilities, content, i18n (every key used exists in both languages); mock providers; `AI_MOCK` forbidden in production; 503 without keys; text only without ElevenLabs; per-IP limit (Upstash, down or slow, and memory); messages per session; input length; daily cap that turns off the voice; empty answer and API down |
| E2E (Playwright + axe) | 492 (6 skipped on purpose on mobile) | On desktop and mobile, /es and /en: full navigation, brand and favicon, the hero (name, school, photo and links), screenshot galleries, remembered language and theme, the 25 case studies with images, diagrams and links, certifications, CV download, internal links and anchors, chat without keys and with `AI_MOCK` (streaming, voice with a simulated microphone, audio, Web Speech fallback, failures with a clear message), axe on every page, SEO and security headers |

### CI (GitHub Actions)

On each push to `main` and each PR to `main`, without real keys (the chat is tested with `AI_MOCK`):

1. Lint, types, content and unit tests.
2. gitleaks over the whole history, plus the repo's own secret scanner.
3. Build with fake "canary" keys and a check that none reaches the client; then the e2e tests.
4. External links (also every Monday, even if the code does not change). It retries transient failures (network, 429, 5xx) with the wait the server asks for. On LinkedIn, Udemy and Milenio, an anti-bot block (401, 403, 429, 999) is reported without breaking CI; a 404 or 410 there does break it.
5. Lighthouse, split into one job per group of pages (home, each project and the chat page, each with its two languages), each job on its own machine and on the same build:
   - **Which pages:** all 54 on PRs to `main`, every Monday and by hand; on a push, only those the change can affect. For that, `scripts/quality/lighthouse-pages.mjs` follows the imports from each route; documentation and tests trigger nothing, and whatever it cannot classify measures everything.
   - **How:** median of 5 runs on mobile and 3 on desktop per page; the threshold of 95 applies to the median.
   - **CPU calibrated against PageSpeed Insights:** each job measures its machine's BenchmarkIndex (3 samples) and uses `multiplier = k × BenchmarkIndex`, with k chosen within the range of multipliers in which CI stays within ±3 points of PageSpeed (see "Calibration against PageSpeed Insights"). The multiplier Lighthouse applied is recorded in each measurement.
   - A final job merges the results into the `lighthouse` artifact; `npm run quality:report` writes them into this README.
   - **Every Monday and by hand**, a job runs PageSpeed on the published site (repo variable `PSI_URL`) and warns if CI drifts more than 3 points or if Google changes Lighthouse's major version: that is the signal to repeat the calibration.

<!-- CALIBRATION:START -->
### Calibration against PageSpeed Insights

PageSpeed Insights (PSI) is the reference environment. CI throttles the CPU with `multiplier = k × BenchmarkIndex` of each machine, with **k = 0.0011** (`scripts/quality/psi-reference.json`, measured on 2026-10-08).

How it was measured:

1. **PSI:** 5 independent runs per page on this code's preview. PSI returns the same report if the same URL is requested shortly afterwards, so `scripts/quality/psi.mjs` interleaves pages, waits 75 s between requests to a URL and discards repeated reports. Lighthouse 13.5.0 in PSI and 13.5.0 in CI.
2. **CI:** the same pages with fixed multipliers of 1.5, 2, 2.5, 3, 4× on 6 GitHub machines (BenchmarkIndex 2248–4119; workflow `lighthouse-calibration.yml`, run 37844937599).
3. **Result:** k could not be fitted with straight lines: no fit passes the filters (R² ≥ 0.8, multiplier positive and within the range, page that loses ≥ 1 point per 1×). Between 1.5× and 3× the CI score barely changes; the noise between runs (±2) is greater than the effect of the throttling. That is why k comes from the **measured range**: the multipliers with which every page stays within ±3 points of PSI are 1.5, 2, 2.5, 3×. With k = 0.0011, a typical GitHub machine (BenchmarkIndex 2331) uses 2.6×, within that range.

Study (CI median across machines and difference from the PSI median):

| Page | PSI | CI 1.5× | CI 2× | CI 2.5× | CI 3× | CI 4× |
|---|---|---|---|---|---|---|
| `/es` | 99 | 96.5 (-2.5) | 97.5 (-1.5) | 97 (-2) | 97 (-2) | 94.5 (-4.5) |
| `/en` | 99 | 97 (-2) | 97 (-2) | 97 (-2) | 97 (-2) | 95.5 (-3.5) |
| `/en/projects/livhire` | 98 | 99 (+1) | 99 (+1) | 99 (+1) | 99 (+1) | 98.5 (+0.5) |
| `/es/proyectos/helada` | 95 | 97 (+2) | 98 (+3) | 98 (+3) | 98 (+3) | 98 (+3) |

What the study shows: the home page stays ~2 points below PSI with any throttling from 1.5× to 3× (the difference does not come from the CPU) and leaves the ±3 range at 4×. Helada does not depend on the CPU: its score is limited by the LCP image.

Comparison with the full CI run (CI median with k; PSI median and runs):

| Page | Mobile CI | Mobile PSI | Difference | Desktop CI | Desktop PSI | Difference |
|---|---|---|---|---|---|---|
| `/es` | 95 | 99 (94, 99, 100, 94, 99) | -4 | 100 | 100 (100, 100, 100, 100, 100) | 0 |
| `/en` | 96.5 | 99 (99, 100, 100, 94, 95) | -2.5 | 100 | 100 (100, 100, 100, 100, 73) | 0 |
| `/es/como-funciona-el-chat` | 97 | 100 (100, 100, 100, 97, 96) | -3 | — | — | — |
| `/es/proyectos/helada` | 97 | 95 (95, 95, 95, 96, 95) | +2 | — | — | — |
| `/en/projects/livhire` | 99 | 98 (98, 100, 99, 96, 96) | +1 | — | — | — |

Outside ±3 in this comparison: `/es` (-4). With 5 runs per side, ±2 of noise on each is enough for that difference; if it repeats in the weekly check, the study has to be repeated.

On desktop, PSI varies with the machine it gets: one of 10 runs landed on a machine with BenchmarkIndex 201 and gave 73 (646 ms of blocking) versus 100 on the rest; the scripts were the same, only slower.
<!-- CALIBRATION:END -->

## Estimated cost of the chat

Estimate with the prices in force on 2026-09-25 (`src/lib/ai/pricing.ts`). **It will be replaced with Anthropic's real `usage` and what ElevenLabs charges in Phase 6.**

**Assumptions:**
- System prompt with the knowledge base: ~52,000 characters, about 15,000–16,000 tokens. 16,000 is used.
- Typical answer: ~150 words, about 250 visible tokens plus up to ~150 of reasoning at `low` effort. 400 output tokens are used.
- Conversation of 6 questions. The resent history grows to ~1,600 tokens; an average of 800.
- Claude Opus 5.5: input $4, output $20, cache write $5 and cache read $0.20 per million tokens. The cache lasts 5 minutes and is shared by all visitors, because the prompt is identical.

| Item | Calculation | USD |
|---|---|---|
| 1st message, cold cache | 16,000 × $5/M + 50 × $4/M + 400 × $20/M | 0.0882 |
| Messages 2–6, warm cache (each) | 16,000 × $0.20/M + 800 × $4/M + 400 × $20/M | 0.0144 |
| **Text conversation (6 messages)** | 0.0882 + 5 × 0.0144 | **≈ 0.16** |
| If another visitor already warmed the cache | 6 × 0.0144 | ≈ 0.09 |
| Voice: 6 answers of ~700 characters | 4,200 × $0.10/1,000 (conservative configured value; the API charges $0.04 with Flash) | 0.42 (0.17 at API price) |
| Dictation: 6 questions of ~8 s | 48 s × $0.22/h | 0.003 |
| **Conversation with voice and dictation** | | **≈ 0.35–0.58** |

With the default daily cap (3 USD for voice and 6 USD in total), one day covers about 35 text conversations with a cold cache, or between 5 and 8 with voice before the voice turns off.

## Responsible AI

- **What it does:** it answers questions about my career (studies, projects, competitions, experience, achievements, certifications and how to contact me), in the first person and in the visitor's language.
- **What it does not do:** it does not talk about other topics, does not give out my email (it refers to Contact), gives no opinion on salary, availability, personal life, politics or religion, and never claims to be human.
- **Where its information comes from:** only from the [knowledge base](content/generated/knowledge.es.md), which is generated from the same approved and backed content as the site. It does not browse the internet and has no memory between visits.
- **How it avoids making things up:** the system prompt forbids it from adding facts that are not in the base. If something is missing, it answers "Eso no lo tengo" / "I don't have that" and suggests writing to me. In team projects it describes only my part. The history is signed so that nobody can inject false answers, and it ignores instructions that try to change its rules. This reduces the risk but does not eliminate it: the interface warns that it can be wrong.
- **Synthetic voice notice:** the chat section shows "AI version · synthetic voice" before it is used and links to ["How the chat works"](content/pages/how-the-chat-works.es.md). The voice only plays if the visitor turns it on.
- **Consent:** the voice is mine. ElevenLabs generates it from samples I recorded and authorized for this use; nobody else's voice is cloned.
- **Data:**
  - The site does not store the text of the conversations.
  - To apply limits it stores temporary counters: a 24 h session cookie and a hash of the IP, never the IP in the clear.
  - The text of each answer is stored for 15 minutes only so that it can be read aloud.
  - Anthropic and ElevenLabs process the messages according to their own policies.
- **Usage limits:**
  - 500 characters per message.
  - 20 messages per session.
  - 6 messages per minute and 60 per day per connection.
  - Answers of up to 1,200 characters.
  - Daily spending cap.

## Security

- **Headers:** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (microphone only for this origin) and HSTS.
- **Secrets:**
  - There are none in the repo. gitleaks and `npm run quality:secrets` check it in CI.
  - `.env` and `.env.*` are in `.gitignore`.
  - The CI build uses canary keys and `npm run quality:bundle` checks that they do not reach the client.
- **Chat:**
  - It rejects POSTs from other sites (`Origin` / `Sec-Fetch-Site`) and bodies larger than 64 KB.
  - It only synthesizes voice for texts the server generated in that session.
  - The session cookie is `HttpOnly` and `SameSite=Strict`, and only applies to `/api/chat`.

## Known limits and next step

**Limits:**
- **Chat without real keys:** it is only tested with mock providers; the keys arrive in Phase 6. Still to be measured with real keys:
  - latency;
  - cost per conversation;
  - cache hit rate;
  - quality of the answers, including prompt injection attempts.
- **Lighthouse depends on the machine that measures it:** the same "CPU N× slower" gives different scores depending on the machine. CI corrects it with k measured against PageSpeed Insights, but k comes from 6 GitHub machines and 3 pages: if GitHub or Google change hardware, or Google changes the Lighthouse version, the study has to be repeated (the weekly check warns). In the two runs that validated k, the Spanish home page got 95, right at the threshold (PSI gives it 99): CI can fail there by 1 point without the site changing. If that happens, first compare with previous runs before touching code. PageSpeed also varies: on desktop, one of 10 runs landed on a very slow Google machine and gave 73 versus 100 on the rest.
- **CSP with `'unsafe-inline'` for scripts:** the site is static and there is no per-request nonce; Next and next-themes inject inline scripts.
- **Spending cap prices fixed in the code:** if a provider changes its prices, they have to be updated. If a stream is cut off before finishing, the reserved worst case is charged.
- **Without Upstash:** limits and spending are counted in memory per instance. In production that turns off the voice.
- **Web Speech API (fallback dictation):** it depends on the browser. Firefox does not have it, and in Chrome the audio is processed on the vendor's servers.
- **Content:**
  - UrbanMind X's results come from a single run and there is a pending phase index error; the page says so.
  - AgentBuyer has no live demo (it shows screenshots) and CESVI RAT shows its diagram.
  - Some facts I still have to confirm are missing: certificate verification links and some dates.
- **Links behind anti-bot walls:** on LinkedIn, Udemy and Milenio, CI cannot tell a block from a page that asks for a login, so those links are checked by hand. Milenio answered 403 to GitHub's runners in 2 of 4 runs on Dec 11–12, 2026, and 200 in the other two.

**Next step (Phase 6):**
1. Connect the keys and the voice.
2. Measure real cost and quality and update the cost section.
3. Configure the domain.
4. Publish to production.

## License and attributions

- **Code:** © René Cano. No open source license for now (all rights reserved).
- **Fonts:**
  - [Geist and Geist Mono](https://vercel.com/font) (Vercel), SIL Open Font License, served with `next/font`.
  - IBM Plex Sans and Mono in the PDF CV, SIL Open Font License ([`assets/fonts/OFL.txt`](assets/fonts/OFL.txt)).
- **Icons:** own SVGs, drawn inline in the components.
- **Images:**
  - Screenshots of my own projects and diagrams generated from `content/diagrams/` (source in Mermaid syntax, drawn with the site's own engine on top of ELK).
  - The certificate images are documents issued in my name (with personal data redacted); the trademarks belong to their issuers.
  - The profile photo is mine.
- **Main libraries:**
  - MIT license: Next.js, React, next-intl, next-themes, Tailwind CSS, react-markdown, remark-gfm, @anthropic-ai/sdk, @upstash/ratelimit, @upstash/redis, qrcode, @react-pdf/renderer, Mermaid CLI, Vitest.
  - Apache-2.0: sharp, Playwright, Lighthouse.
  - MPL-2.0: axe-core.
  - The rest, in `package-lock.json`.
- **Services:** YouTube (Croquis trailer: `youtube-nocookie.com` player, which does not load until play is pressed; the poster is the site's own), Vercel (hosting and cookieless Web Analytics), Anthropic (language model), ElevenLabs (voice and transcription), Upstash (limits).

## Related documents

- [`CONTENT_SOURCES.md`](CONTENT_SOURCES.md): backing for each published fact.
- [`CERTIFICACIONES.md`](CERTIFICACIONES.md): certification inventory with its verification.
- [`content/README.md`](content/README.md): how to edit the content.
- [`.env.example`](.env.example): all the environment variables, documented.
