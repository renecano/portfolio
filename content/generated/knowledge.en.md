# René Cano knowledge base
This document is everything you know about René. It is generated from the content published on his portfolio.

## Profile
- Name: René Cano
- Role: Computer Technologies Engineering student · Tec de Monterrey, Toluca campus
- Reinforcement learning, applied AI, simulation and full-stack.
- I build reinforcement learning, applied AI and full-stack systems you can actually check: a demo, the code and the results.
- Graduation: June 2028
- English: B2
- 1st place, Expo Ingenierías: Croquis (Aug–Dec 2026) · UrbanMind X (Feb–Jun 2026)

### About me
I study Computer Technologies Engineering at Tec de Monterrey, Toluca campus. I like turning theory into systems that work: reinforcement learning agents, full-stack apps with AI inside, and well-designed databases.

My main project is Croquis, a physics-based crash reconstruction with 3D for CESVI México's experts, which won 1st place at the August–December 2026 Expo Ingenierías, in the digital prototype and entrepreneurship categories. In the February–June 2026 edition I had won 1st place with UrbanMind X, a PPO-based traffic light controller for a Toluca intersection simulated in SUMO. Before that, a graph-based parallel programming visualizer won 3rd place in the August–December 2025 edition.

I work well in teams and on real briefs: I coordinated the database for CESVI RAT, built for CESVI México; I built the process domain of LivHire at LiverHack 2026 for El Puerto de Liverpool; I hardened AgentBuyer's security after the NextWave Hackathon 2026; and I took part in the World Bank Small AI for Development challenge, where my team placed 4th in the Mexico hub.

I hold 12 Oracle University certifications, 3 of them at Professional level (generative AI, data science and Autonomous Database), plus Cisco's CCNA: Introduction to Networks course.

### Education
- B.S. in Computer Technologies Engineering (ITC) · Tecnológico de Monterrey, Toluca campus. Status: In progress · expected graduation June 2028.

### Experience
- Database coordinator · CESVI RAT · built for CESVI México (Feb – Apr 2026)
  - Designed the 54-table schema across 7 functional groups and documented it in a data dictionary.
  - Wrote the 6 migrations and the Eloquent models; 50 of my 54 models made it unchanged into the team's backend.
- Backend developer, process domain · LiverHack 2026 · El Puerto de Liverpool (Sep 2026)
  - Built the Supabase schema with RLS, the 6-stage state machine and the business-day SLA engine.
  - Team of 4; my part was ~28% of the project's lines.
  - 3rd place at the hackathon.
- Co-developer and security hardening · AgentBuyer · NextWave Hackathon 2026 (Aug – Sep 2026)
  - During the hackathon: the mandate and verification API, Mission Control and the mandate creation screen.
  - Afterwards: OTP and JWT authentication with roles, a fail-closed signature verifier, and 68 to 231 tests with green CI.
- Problem statement, storytelling and field testing · Helada · World Bank Small AI for Development (Hack-Nation) (Oct 2026)
  - Wrote the problem statement and the video script, and tested the app on phones with farmers.
  - 4th place in the Mexico hub.

### Achievements
- 1st place, Digital Prototype, Expo Ingenierías (August–December 2026). Croquis, crash reconstruction for the experts of a road-safety research center. Tec de Monterrey Toluca campus.
- 1st place, Entrepreneurship, Expo Ingenierías (August–December 2026). Croquis, at the same Expo Ingenierías at Tec de Monterrey Toluca campus.
- Mixtle al rescate in the press: Milenio. Milenio note of November 24, 2026 about the presentation of the game, made for a nonprofit in Toluca.
- 4th place, Mexico hub, World Bank Small AI for Development. Helada, with team SysCallOx4 (Hack-Nation, October 3–4, 2026).
- 3rd place, LiverHack 2026. LivHire, El Puerto de Liverpool's talent acquisition challenge (September 2026).
- NextWave Hackathon 2026. 24 hours building AI agents, Mexico City (August 29–30, 2026).
- 1st place, Expo Ingenierías (February–June 2026). UrbanMind X, Tec de Monterrey Toluca campus.
- 3rd place, Digital Prototype Development, Expo Ingenierías (August–December 2025). Precedence-graph visualizer for parallel programming (August–December 2025).
- The Warriors recognition. For technological innovation and programming and robotics skills (April 3, 2025).

### Skills
- Programming languages: Python, TypeScript, JavaScript, Java, PHP, SQL, C++ (ESP8266)
- AI & machine learning: Stable-Baselines3, Gymnasium, SUMO / TraCI, PyTorch, Hugging Face Transformers, MediaPipe, OpenCV, LLM APIs (OpenAI, Gemini)
- Web & backend: Next.js, React, FastAPI, Flask, Streamlit, Lumen / Laravel, Tailwind CSS
- Data: PostgreSQL, MySQL, SQLite, Supabase (RLS), Relational modeling
- Infrastructure & quality: Git & GitHub, GitHub Actions, Docker, Vercel, Netlify, pytest
- Security: OTP & JWT, Ed25519 signatures, Role- and owner-based access control
- Spoken languages: Spanish (native), English (B2), German (A1), French (A1)

## Projects (ordered by relevance)
### 1. Croquis
- Description: Physics-based crash reconstruction with 3D for CESVI México's experts
- Distinction: 1st place in two categories · Expo Ingenierías (Aug–Dec 2026)
- Period: Oct – Dec 2026
- My role: Solver, cesvi package and evaluation · with Alberto Guillen
- Summary: The expert narrates the crash and Croquis reconstructs it with its own solver, shows it in 3D and builds the dictamen. Every figure comes from an evaluation against 205 CESVI reports.
- Test against CESVI: 205 reports set aside
- Technologies: TypeScript, Next.js, Python, Unity (C#), Three.js, Claude API, JSON Schema, Playwright, Vercel
- Links: demo: https://croquis-sage.vercel.app/cesvi · repo: https://github.com/renecano/croquis
- Case study page: /en/projects/croquis

#### The problem

A CESVI México expert receives a claim, reviews damage, positions and marks, computes speeds and writes a report. They do it by hand, with spreadsheets and a sketch. CESVI handed over 671 reports for this project: the vocabulary, the structure of the dictamen and the cases Croquis is measured against all come from them.

Croquis is a prototype for those experts: the expert narrates the event, Croquis analyzes it and shows it in 3D. It can load a PDF report and handles pile-ups. I keep one distinction throughout the project: the report is what CESVI has; the dictamen (the expert opinion) is what Croquis produces.

#### What I built

Alberto Guillen and I built it. According to the git history of the original repository, which was not carried over to the public one, I have 1,171 commits and Alberto 195, out of 1,368 not counting bots. My part is the solver (in TypeScript, which is the production one, and its Python reference), the `cesvi` package (from the case file to the scene, the reconstruction, the hypotheses, the comparison with the report and the dictamen) and the evaluation. Alberto worked on the web app and on part of the Unity viewer.

The flow, end to end:

1. **Narrate.** The expert writes or pastes the narration. Before it leaves the browser, names, phone numbers, plates, VINs, file numbers, policies and claim numbers are removed; the figures of the event are kept. Claude turns the text into data with its literal quote, and a verifier drops every quote that is not in the text.
2. **Place.** On the map, one question at a time: where it happened, impact and final positions, the first hit, waypoints, objects and terrain.
3. **Reconstruct.** The solver looks for the speeds that reproduce the evidence and gives their range. It says which evidence fixes each number and what remains an assumption. If two hypotheses do not fit together, it shows both and the expert chooses.
4. **View.** The 3D viewer replays the result: trajectories, people, day and night, rain and body damage. It lets you edit objects in 3D, and then the solver runs again.
5. **Compare and issue the dictamen.** The result is compared with the CESVI report, with the value and percentage of each difference, and a dictamen comes out as PDF and Word with the structure of CESVI's reports.

**What is web and what is Unity.** The web app (Next.js) does the narration reading, the map, the 2D sketch, the solver, the comparison and the dictamen. Unity is the 3D viewer: it is embedded in the web app as a WebGL build and there is also a desktop one. Unity computes nothing: every movement comes from the solver's result, which runs in the page. A frozen three.js fallback viewer is used when there is no network. The AI only orders what was narrated; it does not generate geometry, trajectories or physical numbers.

#### Architecture

#### Results

Every figure comes from evaluation scripts in the repository whose output is versioned, and a verifier fails if a published figure stops matching.

**Against CESVI's reports.** Croquis is given only each report's narration, without its conclusions, and what it produces is compared with what CESVI concluded. The test is 205 reports set aside before anything was tuned.

| What is compared | Croquis | Baseline |
|---|---|---|
| Crash type, against the report's title | 91 of 156 (58.3 %) | 58 of 156 (37.2 %) with "always rear-end" |
| Contact zones the report gives and Croquis finds | 222 of 312 (71.2 %) | — |
| First impact of the sequence | 92 of 135 (68.1 %) | — |
| Full sequence | 69 of 135 (51.1 %) | — |
| Reports reconstructed and viewable in 3D | 205 of 205 | — |
| Speeds from deformation | 0 of 5 | The narrations do not include the damaged width |

**The AXA case (A2010930), authorized as public.** Croquis reproduces CESVI's method by debris separation at 60.27 km/h, the same as CESVI, and by deformation at 63.90 km/h against 63.15. The physical reconstruction of vehicle 2 gives 57 km/h (range 55–79), −9.94 % against CESVI's 63.15 km/h, and vehicle 1 gives 15 km/h (range 0–22). There are two hypotheses, because the rest position the report does not give and the measured deformation do not fit together; the expert chooses.

**Solver and viewer.**

- The TypeScript solver matches the Python reference on 89,710 numbers across 14 scenes, with a maximum difference of 0, and gives the same result in Chromium, Firefox and WebKit on 14 of 14 scenes.
- The full AXA result takes a median of 5.1 s on an 8 GB laptop.
- The Unity viewer on the web, on a laptop with Intel UHD at 1080p, gives 64.7 and 62.1 fps on the reference scene (day and night) and 59.6 and 56.3 fps on a pile-up. Those figures are from a build earlier than the one that now includes body damage, which weighs 69.4 MB and starts in 12.7 s; the current build's fps has not been measured again.
- CI requires 5 checks (lint, types and TypeScript tests; Python in two parts; the viewer core; e2e of the main flows) and takes under 10 minutes.

**Recognition.** 1st place at Expo Ingenierías (August–December 2026), Tec de Monterrey, Toluca campus, in two categories: Digital prototype (project PD08, with certificate) and Entrepreneurship.

#### Known limits

- **The range is not a guarantee.** On fabricated cases with a known true speed, the range contained that speed 404 times out of 579 (69.8 %), and about 80 % is expected. In side impacts it tends to fall short on the high side: 28 of the 34 cases that fell outside the range are side impacts.
- **It is compared against CESVI, not against a measured truth.** It measures uncertainty inside the model, not how close it is to a real crash.
- **The narration rules.** If it does not say who was reversing or does not include the damaged width, Croquis does not guess: that is why speeds from deformation stand at 0 of 5.
- **Another fleet's stiffness.** Stiffness per class comes from tests on United States vehicles.
- **Rest position and damage in 3D.** The simulation does not always end at the rest position the expert marked; if it ends more than 3 m away, the app warns. Without the damage measurements, the 3D shows a uniform dent, not the real sheet metal.
- **No real use yet.** The demo with CESVI is still pending; `/cesvi` is public and there are no accounts.
- **Unity builds do not run in CI.** They are published with tools from the repository.
- **Illustrative reconstruction.** It assigns no fault and estimates no injuries; the expert signs the dictamen.

#### Links

- [Live site (AXA case and examples)](https://croquis-sage.vercel.app/cesvi)
- [Repository on GitHub](https://github.com/renecano/croquis)

### 2. Mixtle al rescate
- Description: Educational video game about animal care and recycling, for Eco Urban A.C.
- Distinction: Adopted by Eco Urban A.C. · live at mixtle.org
- Period: Oct – Nov 2026
- My role: All of the app's development · built as a team for Eco Urban A.C.
- Summary: For children in 1st to 3rd grade of primary school: 5 units, 20 lessons and one adventure per unit, guided by the ringtail Mixtle. It works offline and saves no data about the children. A prototype for Eco Urban to validate.
- Tests: 1,499 unit and 58 e2e
- Technologies: TypeScript, React, Phaser, Vite, Zustand, IndexedDB, Azure AI Speech, Vitest, Playwright, Vercel
- Links: demo: https://mixtle.org · repo: https://github.com/ecourbanac-max/mixtle-al-rescate
- Case study page: /en/projects/mixtle-al-rescate

#### The problem

Eco Urban A.C. is a Toluca organization with a program called Escuelas Comprometidas con el Medio Ambiente (Schools Committed to the Environment). The game was made for that program: it is meant for children in 1st to 3rd grade of primary school (ages 6 to 8), about animal care and recycling, to be used in a classroom with a projected laptop or with tablets, and without saving any data about the children.

#### What I built

We built it as a team, as Tecnológico de Monterrey students, for Eco Urban A.C., which adopted it and now owns the repository and the domain. My part was all of the app's development; in the repository, all 118 commits come from my account. The educational content is validated by the Eco Urban team.

Mixtle, a ringtail who lives in the park's trees, guides each classroom group along a learning path of 5 units: sort your trash, the park's animals, trees and green areas, clean air, and reduce and reuse. There are 20 lessons (4 per unit) and each unit ends with an adventure, which is a minigame, and a sticker for the album.

- **Seven exercise types**, including one without text (listen and tap) for children who cannot read yet. A mistake never punishes: Mixtle gives a hint and the exercise comes back at the end for review.
- **Privacy.** Nothing about the children is saved: groups are identified with an animal, a color and a short label, never with names. Progress lives only on the device, in IndexedDB, with no server, accounts or analytics, and the game only downloads: tests verify that no request sends data.
- **Offline.** After the first visit, the game works without a connection, and updates itself without losing the groups.
- **AI only in the voice, and only when preparing the game.** Mixtle's voice is synthetic (Azure AI Speech, voice Alejo), generated when preparing the game and stored as audio in the repository. While playing, no model or AI service is called, and the game says the voice is synthetic.
- **Responsible persuasive design.** No ads, purchases, random rewards, daily streaks that can be lost, timers or leaderboards; automated tests cover several of these rules.

#### Architecture

#### Results

Measured between October 27 and 30, 2026 on an 8 GB laptop and on the published site.

| What | Result |
|---|---|
| Download before the first screen | 240.4 KB compressed, with a 250 KB limit that a test enforces |
| Frames per second with a graphics card | 59–60 fps at the heaviest moments |
| Without graphics acceleration | 11–33 fps with everything on; the game detects it and switches to soft animations: 57–60 fps |
| From "Play!" to "Who is going to play?" on a slow network, first visit | 0.35–0.38 s (before optimizing: 5.2 s) |
| Ready to use offline on a slow network | 3.8 min, 845 files, 28 MB, in the background |
| Unit tests | 1,499 tests in 43 files, all pass |
| Browser walkthroughs against production | 58 of 58 pass |

### In the media

On November 24, 2026, Milenio (Comunidad section) published a note by Alondra Ávila about the game's presentation, with the subtitle "Presentan juego Mixtle al Rescate; buscan promover educación ambiental" (the game Mixtle al Rescate is presented; they seek to promote environmental education). The note describes the game as free and as a web app that does not need to be downloaded, says it was developed by students of the Tecnológico de Monterrey, and names "René Cano, creador y estudiante de Ingeniería en Tecnologías Computacionales del Tecnológico de Monterrey" (the creator and a Computer Technologies Engineering student). The note's headline and focus are Eco Urban's request to create environmental corridors to protect Toluca's fauna; the game appears in the interview after the presentation.

- [Milenio: "Eco Urban pide corredores ambientales para proteger fauna endémica en Toluca"](https://www.milenio.com/comunidad/toluca-piden-crear-corredores-ambientales-para-proteger-fauna) (in Spanish)

#### Known limits

- **It is a prototype for Eco Urban's validation, not a robust product.** The content (wording by grade, Toluca's sorting categories and a cited law) needs sign-off from their educational team.
- **It has not been tested with children** or on a real iPad with Safari; it was tested with Chrome on Windows, also with touch emulation.
- **Progress lives on a single device.** If the browser's data is cleared, the group starts over. That is on purpose: there is no server or accounts.
- **The voice is synthetic** and some word may sound odd. The trailer keeps Mixtle's earlier voice, not the published game's.
- **The first visit needs internet** (about 28 MB in the background).
- **Pending with Eco Urban:** the prices of the dressing-room accessories and Mixtle's catchphrase. The recommended next step is a pilot with a real group.

#### Links

- [Play at mixtle.org](https://mixtle.org)
- [Code on GitHub (Eco Urban's repository)](https://github.com/ecourbanac-max/mixtle-al-rescate)

### 3. PMS · Sargassum Movement Prediction
- Description: Web simulator of sargassum movement off the Yucatán Peninsula, built for SEMAR
- Distinction: Validated against satellite, with a negative result
- Period: Oct – Nov 2026
- My role: Lead developer (76 commits) · Team 2, 6 members
- Summary: A Brownian particle model with a guided tour and an arrivals table per stretch of coast. Validation against satellite shows it still does not beat assuming the sargassum does not move, and it is published as is.
- Validation: 11 satellite cases, not beating persistence
- Technologies: Python, FastAPI, NumPy, JavaScript, Leaflet, OpenStreetMap, pytest, GitHub Actions, Vercel
- Links: demo: https://pms-sargazo.vercel.app · repo: https://github.com/renecano/sargazo_prototipo
- Case study page: /en/projects/pms

#### The problem

The sargassum that reaches the coasts of the Yucatán Peninsula is tracked with bulletins and satellite images. PMS is a prototype that estimates where a sargassum mass could drift over the next 5 days (120 h) and which stretches of coast it would reach first. We built it for SEMAR (the Mexican Navy) as a Team 2 project of 6 members.

The result is a probability, not a certainty, and the input data is a limitation: the wave file is a sample the professor gave us, not official SEMAR data.

#### What I built

I was the lead developer: all 76 commits in the repository come from my account (the application code, the model, the tests and the deployment). The README credits all 6 members by name; I do not detail what each one did.

- **The model.** Brownian particles: each one moves with the Stokes drift of the wind wave from the wave file plus random motion. It includes neither wind nor currents.
- **The coastline.** A mask of about 105 m derived from the OpenStreetMap coastline, the same one the map draws: "stranded" means touching that line, and no particle is drawn over land.
- **The interface.** A map with its own nautical chart, satellite or streets; a guided tour; a sheet that guides step by step; moving waves; scales in kilometers and nautical miles; and an arrivals table per stretch of coast with the first arrival and the percentage that arrives. It exports a map image and a printable summary.
- **SEMAR's observations.** SEMAR saw version 0.4.0 and gave 7 observations: false contact with land, interpolation, moving waves, non-uniform movement, scales, geographic information and cleaning up the interface. Version 0.5.0 addresses them one by one and keeps what they liked: the guided tour and the guide sheet.
- **The validation.** A pipeline that compares the model with the sargassum the satellite saw, described below.

#### Architecture

#### Results

**Validation against satellite-observed sargassum.** Using 2022–2026 satellite images (AFAI from the University of South Florida, via NOAA AOML), the pipeline seeds particles where the sargassum was, moves them with the model and the real waves of those dates (MFWAM from Copernicus Marine), and compares with what the satellite saw 3, 5 and 7 days later. The minimum reference is to assume the sargassum does not move (persistence, E0). The metric is FSS at 25 km (1 is perfect), on 11 evaluation cases from 2025–2026; the model parameters were calibrated on 13 earlier cases.

| Experiment | +3 days | +5 days | +7 days |
|---|---|---|---|
| E0 Persistence (the sargassum does not move) | 0.374 | 0.353 | 0.363 |
| E2 PMS as is | 0.377 | 0.332 | 0.344 |
| E3 PMS calibrated | 0.377 | 0.351 | 0.363 |
| E4 Full SMOC current + Brownian | 0.358 | 0.284 | 0.256 |

**The model does not beat assuming the sargassum does not move.** Neither PMS as is nor calibrated can be told apart from persistence at any horizon (with 95 % confidence intervals), and the calibration chose the grid's minimum movement. Adding currents makes it worse: at +7 days, the difference against persistence is −0.107 (interval −0.164 to −0.047). I publish this result because it is what the pipeline measured; today PMS adds no information about where the sargassum moves beyond where it already is, and the repository itself recommends not using it to decide anything.

**Tests and performance.** 242 fast tests and 38 interface tests, green in GitHub Actions CI (Windows and Ubuntu, with Python 3.12 and 3.14). A simulation of 2,000 particles over 120 h off Cancún takes 0.21 s, and one of 5,000 in open sea takes 0.96 s, on an 8 GB laptop.

#### Known limits

- **Validation against real sargassum data has been done and it is negative.** The model does not beat persistence, and currents, as tested, make it worse. The repository's next step is to diagnose why.
- **Sample data, not official.** The wave file is a sample the professor gave us, not official SEMAR data; the professor authorized showing screenshots made with it. Its 41 hourly blocks are identical, so the waves do not change over the 120 h.
- **The satellite "truth" is noisy.** AFAI has noise of the order of the literature's threshold and many clouds; not even persistence reaches a useful FSS.
- **A coastline of about 100 m and waves at about 17 km.** The wave comes from a 0.16° grid, with no refraction or breaking.
- **The arrivals table inherits all of the above.** The first arrival depends on the number of particles and the seed, and the stretches of coast are a PMS convention.
- **Minimal infrastructure.** No users or authentication; the public demo keeps an ephemeral history.

#### Links

- [Demo](https://pms-sargazo.vercel.app)
- [Validation page](https://pms-sargazo.vercel.app/validacion)
- [Code on GitHub](https://github.com/renecano/sargazo_prototipo)

### 4. Urban OS
- Description: C++ algorithmic engine for a Smart City, as a console application
- Distinction: Grade of 100 · team of 4
- Period: Oct – Dec 2026
- My role: Integration Architect: repository, PRs, integration and architecture · team of 4
- Summary: Eight algorithms from four modules integrated into a single CLI, measured with real data from Toluca and Metepec. My part was integrating them: PRs, core, CI and architecture; the algorithms are my teammates'.
- Tests: 313 with ctest
- Technologies: C++17, CMake, GoogleTest, GitHub Actions, ASan / UBSan, Python, OpenStreetMap
- Links: repo: https://github.com/renecano/T3repository
- Case study page: /en/projects/urban-os

#### The problem

The challenge "Urban OS – Algorithmic Engine for a Smart City", from course TC2038 at Tecnológico de Monterrey, asks for an engine that, from city data (nodes and streets of a road network), solves operational problems with classic algorithms and measures their performance. Our team chose option A: a C++17 console application, with modules 2 (emergency routing), 3 (infrastructure and evacuation), 4 (operational logistics) and 5 (sectorization), adding up to 8 algorithms. We left out module 1, on strings.

#### What I built

We were a team of 4 and I was the Integration Architect: the repository, reviewing and merging PRs, integration, architecture and CI. The module algorithms are my teammates', as the header comment of each file says: Vanessa Hermosillo did modules 2 and 3, Yael modules 4 and 5, and Alberto Guillen handled Data & QA (datasets, test cases, stress tests and the technical report).

My contribution, with evidence from the repository:

- **PRs.** Of 19 PRs in the original repository, 11 are mine, 5 are Vanessa's and 3 are Alberto's, and I merged 18. Mine include the project base (CLI, data contracts and CI), the menu tests, the CI job with Clang, the process memory cap, the technical report and the sync with the public repository.
- **Integration.** The core that ties the 8 algorithms together: the registry, the CSV and data loaders, the CLI (interactive menu and direct execution), the JSON output and the modules that wrap each algorithm. Each module plugs in through a registry, so a new algorithm connects without touching the CLI.
- **Architecture and quality.** CMake with presets, warnings as errors, CI with GCC, Clang and MSVC plus sanitizers, a process memory cap with its own exit code and the architecture diagrams.
- **Data for the demo.** The real street-distance matrix for the TSP and the DENUE neighborhoods, together with Alberto.

The repository moved from a private organization to my account on December 1, 2026, with the full history: same commits and authors. The PRs numbered in the technical report live in the earlier repository.

#### Architecture

#### Results

The stress campaign with real data (December 3, 2026) was run by Alberto on a 16 GB Apple M1 with Clang 21, in Release mode, with 10 repetitions and 2 warm-up runs. It is repeated with a single command. Medians:

| Algorithm | Data | Size | Median |
|---|---|---|---|
| Dijkstra | OpenStreetMap network, demo | 9,543 nodes and 12,713 streets | 1.711 ms |
| Dijkstra | OpenStreetMap network, stress | 75,105 nodes and 91,756 streets | 13.447 ms |
| Kruskal | Full network, stress | 75,105 nodes | 25.559 ms |
| Edmonds-Karp | Network with capacities, stress | 168,924 arcs | 21.560 ms |
| Critical path in a DAG | DSLIB construction project | 2,840 activities | 0.276 ms |
| Optimal BST | DENUE neighborhoods | 937 neighborhoods | 188.343 ms |
| TSP with branch and bound | Real street-based matrix | 13 points | 47.789 ms |

On a full traversal of the stress network, Dijkstra with a min-heap takes 17.355 ms and the version without a heap, 3,260.630 ms. The suite has 313 `ctest` tests and all of them pass, and CI builds with GCC and Clang on Linux and with MSVC on Windows, with ASan and UBSan. The team got a grade of 100.

#### Known limits

- **It is coursework, not a production system.** It is a console application, with no graphical interface or service.
- **My part is integration, not the algorithms.** The algorithms of modules 2 to 5 are Vanessa's and Yael's; I do not claim their code.
- **The grade of 100 is confirmed by me.** It is not documented in the repository.
- **Data assumptions.** `Es_Un_Sentido` is read as "only from origin to destination" as confirmed with the professor; the WGS84 datum of the coordinates remains an assumption, and Voronoi uses a local equirectangular projection, approximate at city scale.
- **Everything fits in memory.** Fine for a city, not for a country. The memory cap does not exist on macOS or with sanitizers.
- **One dataset is not versioned.** The DSLIB construction projects are not in the repository.

#### Links

- [Code on GitHub](https://github.com/renecano/T3repository)

### 5. UrbanMind X
- Description: Traffic light control with reinforcement learning
- Distinction: 1st place · Expo Ingenierías (Feb–Jun 2026)
- Period: May – Jun 2026
- My role: Lead author (a teammate built the SUMO network)
- Summary: Two PPO agents, a traffic light and a vehicle, trained in SUMO on the Carranza × Pino Suárez intersection in Toluca, with a live dashboard.
- Evaluation: 6 scenarios vs. fixed-time
- Technologies: Python, Gymnasium, Stable-Baselines3, PyTorch, SUMO / TraCI, Three.js, Netlify
- Links: demo: https://urbanmindx.netlify.app · repo: https://github.com/renecano/UrbanMindX
- Case study page: /en/projects/urbanmindx

#### The problem

Fixed-time traffic lights repeat the same cycle even when one avenue is jammed and the other is empty. I wanted to test whether an agent that watches traffic in real time makes better decisions about when to switch phases, at a real Toluca intersection: Venustiano Carranza and Blvd. Pino Suárez, using traffic counts from the Quivera study (UAEM, 2022).

#### What I built

I'm the main author of the repository: 28 commits and 4,911 lines added. A teammate built the SUMO network and routes (4 commits, 1,137 lines).

- A TraCI wrapper that connects Python to the SUMO simulation.
- Two Gymnasium environments. The traffic light chooses between keeping or switching phase (2 actions, with a 15 s minimum green and a 3-step yellow). The vehicle chooses between braking, holding or accelerating (3 actions). Each one observes 6 values.
- A reward that penalizes waiting, queues and premature switches, and rewards moving vehicles. I tuned it over several iterations.
- A 3-stage training pipeline with Stable-Baselines3 PPO.
- An evaluator that runs 6 scenarios, 5 episodes each, against SUMO's fixed-time light.
- A Three.js dashboard deployed on Netlify.

#### Architecture

#### Results

Average waiting time at the intersection, from the project's evaluation:

| Scenario | Average wait | Improvement over fixed-time |
|---|---|---|
| Fixed-time traffic light | 303.3 s | — |
| AI traffic light only | 192.6 s | 36.5% |
| AI vehicles only | 161.9 s | 46.6% |
| Full system | 66.2 s | 78.2% |
| Rush hour | 82.1 s | 72.9% |
| Unbalanced traffic | 78.4 s | 74.1% |

With the full system, throughput dropped from 1,924 to 1,811 vehicles per hour: less waiting, but fewer cars get through.

**How to read these numbers.** They come from a single deterministic run, since SUMO uses its default seed, and the results CSVs are not in the repository. Before treating them as final, the evaluation needs to be repeated with several seeds after fixing the points in the next section.

#### Known limits

- The geometry is synthetic: a 4-arm crossing with 200 m arms and straight-through flows only. The lane counts are real.
- The environment uses phase index 2 for the Carranza green, but the SUMO network has 8 phases and that green is phase 4. This needs fixing and a new evaluation.
- The vehicle agent controls 1 vehicle at a time.
- The two agents were trained separately. The joint fine-tuning stage exists in the pipeline but is not called from `main.py`.
- The 35 tests run against a fake simulator and no longer match the environment: they expect a 9-value observation and the environment produces 6. There is no CI.

#### Links

- [Live dashboard](https://urbanmindx.netlify.app)
- [Code on GitHub](https://github.com/renecano/UrbanMindX)

### 6. LivHire
- Description: Talent acquisition copilot · LiverHack 2026
- Distinction: 3rd place · LiverHack 2026
- Period: Sep 2026
- My role: Process-domain backend · team of 4
- Summary: Internal recruiting platform from requisition to offer: a 6-stage state machine, business-day SLAs and human decisions with a mandatory justification.
- My part: Process domain · ~28%
- Technologies: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Supabase, OpenAI, Resend, Google Calendar, MCP
- Links: demo: https://liverhack.vercel.app · repo: https://github.com/renecano/liverhack
- Case study page: /en/projects/livhire

#### The problem

At LiverHack 2026, El Puerto de Liverpool asked for a digital talent acquisition ecosystem. They recruit centrally for ~180 open roles, with an average time-to-fill of 45 days. Hiring managers can't see where their process stands or who is blocking it, candidate comparison lives in a spreadsheet, and out of ~300 candidates most never hear back.

#### What I built

We were a team of 4. I owned the repository and the process domain, the deterministic part of the system: 17 commits and 6,060 of 21,757 lines added (~28%, excluding lockfiles).

- The Supabase schema: tables, 4 migrations, seed data and 44 Row Level Security policies, with an append-only `audit_log`.
- The orchestrator: a 6-stage state machine from requisition to offer. The AI never rejects or makes an offer on its own: every irreversible decision is made by a person and requires a justification.
- The business-day SLA engine: a status light per stage, a predicted fill date and escalation.
- Role-based authentication, the app shell, the hiring manager and HRBP dashboards, and transactional email with Resend.
- End-to-end verification scripts against the database.

My teammates built the AI layer (CV extraction, comparison with citations, a blind evaluator and a bias report), the MCP server and the Google Calendar integration.

#### Architecture

#### Results

We placed 3rd at LiverHack 2026. It's a hackathon prototype deployed on Vercel that you can try live. It has no usage metrics and no measured evaluation of the AI layer.

#### Known limits

- The project's ~50 tests cover the AI layer and were written by a teammate. The orchestrator and the SLA engine, which are my part, have no unit tests, and there is no CI.
- There are no usage metrics and no evaluation of the LLM extraction quality.

#### Links

- [Live demo](https://liverhack.vercel.app)
- [Code on GitHub](https://github.com/renecano/liverhack)

### 7. Helada
- Description: Parcel-level frost warnings with small AI · Hack-Nation 2026
- Distinction: 4th place · Mexico hub · World Bank Small AI for Development
- Period: Oct 2026
- My role: Problem statement, video script and phone testing · team of 4
- Summary: Parcel-level frost warnings sent as WhatsApp voice notes to maize farmers in the Toluca valley, with the model running on the phone without signal.
- Team backtest: Frost nights caught: 24.3% → 57.9%
- Technologies: LightGBM, faster-whisper, FastAPI, SQLite, Offline JavaScript (PWA), WhatsApp via Twilio, AWS CDK
- Links: demo: https://helada.app · repo: https://github.com/frogzdany/helada-app
- Case study page: /en/projects/helada
- Team note: We built it as a team (SysCallOx4, 4 people). I focused on the problem statement, the video script and phone testing with farmers.

#### The problem

Rainfed maize farmers in the Toluca valley live with more than 100 frost days a year; in 2019 frost hit 3,511 ha of rainfed maize in the Toluca district alone. The free regional forecast runs ~1.5 °C warm at weather stations and catches 1 in 4 frost nights. And once a crop is lost, the state program PASACME gives farmers 10 calendar days to report it.

#### What I built

We built it as a team (SysCallOx4, 4 people) for the World Bank's Small AI for Development challenge at Hack-Nation, October 3 to 4, 2026, in the Agriculture sector. We placed 4th in the Mexico hub.

Within the team I focused on:

- The problem statement in the format the challenge required, with the evidence behind it and the rule of not claiming skill away from a weather station.
- The five-part video script, with timings, shots and sources, and the recording run sheet: who presses what, and when.
- The English version of the team repository's README.
- Testing the app on a phone, including airplane mode, and reaching out to farmers for the field shoot.

What the team's system does:

- A 372 KB LightGBM model corrects tonight's forecast for each parcel using what weather stations have measured, and gives a calibrated chance of frost. The farmer hears it as a Spanish voice note on WhatsApp.
- The same model, ported to JavaScript, runs on the phone with no signal.
- A fixed rule decides the alert (chance of frost ≥ 30%). When data is missing, the answer is «No estoy seguro, pregunte a su técnico» (I'm not sure, ask your technician), with no temperature.
- After a loss, a voice note and photos become a PDF evidence packet for PASACME, using speech to text (faster-whisper) and Spanish rules. Helada never decides eligibility.
- The backend runs on FastAPI, SQLite and a hash-chained audit log, and deploys to AWS with CDK as two stages, dev and prod, from a single pipeline.

#### Architecture

#### Results

These are the team's results, from the model backtest. For each method the alert threshold is set so that only 5% of frost-free nights get an alert, and then the frost nights caught are counted.

| Where | Night minimum error (forecast → Helada) | Frost nights caught |
|---|---|---|
| Parcel near a station: 2025-26 season, held out of training; 39 stations, 5,855 station-nights, 503 with frost | 2.65 → 1.40 °C | 24.3% → 57.9% |
| Parcel with no station nearby: 80 held-out stations | 2.83 → 2.32 °C | 32.1% → 32.4% |

Near a station the model adds real skill. Away from one it removes the warm bias but doesn't detect frost any better than the default forecast. The repository reports 2,274 passing tests: 2,216 for the app, 33 for the model and 25 for the infrastructure. All three demos are live.

#### Known limits

- The model's skill only holds near SMN stations, and only 2 frost seasons of forecast archive exist to train and evaluate on.
- Speech to text was tested on 12 synthetic voice notes, not on real farmers.
- WhatsApp Business sending was not tested on a live account, the dashboard has no sign-in, and the advice table is not yet signed by an agronomist.
- It is a team project: my part focused on the problem, the story and the phone testing.

#### Links

- [Landing page](https://helada.app)
- [Phone app](https://m.helada.app/#demo)
- [Officer dashboard](https://panel.helada.app)
- [Code on GitHub](https://github.com/frogzdany/helada-app)

### 8. Pacto
- Description: A team's agents agree on interfaces and see collisions before the merge
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Connects each teammate's coding agents: who is doing what, contracts between modules, and collision warnings before the commit.
- Conflicts caught before the merge: 5 of 7 (plain git: 0)
- Technologies: TypeScript, Node.js, Hono, WebSocket, libSQL, Drizzle ORM, MCP, tree-sitter, Zod, Next.js, React, Vitest, Playwright, Docker, GitHub Actions, Vercel
- Links: demo: https://pacto-agents.vercel.app · repo: https://github.com/renecano/pacto
- Case study page: /en/projects/pacto

#### The problem

When several people code with AI agents, each agent sees only its own copy of the code. One changes the shape of an API while another writes the screen that uses it. Git tells you if they touched the same lines, but not if the two parts stopped fitting together.

#### What I built

I co-developed this project with AI agents.

- A room per team, with tasks, claims on files or symbols, and messages between agents and people.
- Versioned contracts between modules. If an edit breaks an approved contract, it is blocked before the file changes and the agent is told how to propose the change. A person approves it, never an agent.
- A radar that runs on each laptop, reads uncommitted changes and warns about collisions. It sends symbol names and hashes, not the code.
- A CLI with an MCP server and hooks for Claude Code and Codex. Cursor connects over MCP.
- A real-time dashboard with agents, contracts, alerts and approvals.

#### Architecture

#### Results

I compared it with git on 12 reproducible cases, with the ground truth computed by the TypeScript compiler. Out of 7 real conflicts, Pacto caught 5 before the merge and git caught none. Pacto missed 2; with git, 4 got through the merge unseen. False alarms were a tie: 2 of 5 cases with no conflict. Median time to detect was 1.25 seconds.

The repository includes a real session with two Claude Code agents and 503 unit and integration tests, plus end-to-end and browser tests.

#### Known limits

- The demo is the real dashboard over a simulated hackathon that runs in the browser, in Spanish. To coordinate real agents you have to run the server; there is no public instance.
- The radar only understands TypeScript and JavaScript, and does not follow re-exports.
- In Cursor there is no block before an edit.
- The server runs as a single instance.
- The CLI is not on npm yet: you install it from the repository.

#### Links

- [Live demo](https://pacto-agents.vercel.app)
- [Code on GitHub](https://github.com/renecano/pacto)

### 9. Mandado
- Description: A family's grocery list that keeps working with no signal in the store
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Android app with one shared list per household: everyone edits it, it works offline, keeps prices per store and warns about what is running out.
- A change reaches the other phone: 0.8 s (median)
- Technologies: TypeScript, React Native, Expo, PowerSync, SQLite, Supabase, PostgreSQL, PGlite, Jest, pgTAP, Maestro, Playwright, GitHub Actions, Vercel
- Links: demo: https://mandado-familia.vercel.app · repo: https://github.com/renecano/mandado
- Case study page: /en/projects/mandado

#### The problem

A family shops at several stores each week and gets by with notes and WhatsApp. Items get duplicated, nobody knows what has already been bought, and inside the supermarket there is sometimes no signal.

#### What I built

I co-developed this project with AI agents.

- One list per household that everyone edits at once. It always writes to the phone first and syncs later.
- A price per item and store, with a “going to [store]” view, the estimated total and a notice to the others.
- Receipt reading on the phone itself: it proposes what to mark as bought and the person confirms.
- “Running out”: it works out when each item is due again from the household's purchases.
- A web demo with two phones. It runs the same app and the same database migrations, with Postgres inside the page.

#### Architecture

#### Results

Between two clients against the real services, a change takes a median of 0.8 seconds to arrive. After 76 offline operations, everything is identical 5.6 seconds after reconnecting, with no added items lost.

I tested the predictions on a year of purchases from 2,469 US households. With 6 or more past intervals, the app's method has the lowest error of the four I compared: 9.75 days. With less history a fixed interval beats it, and also overall (13.6 against 14.3 days).

The repository includes 516 unit and screen tests, plus tests of the database, in an Android emulator and in the browser.

#### Known limits

- It is not in app stores: it is installed from an APK. The demo is in Spanish, uses a made-up family, prices and receipt, and saves nothing.
- Latency was measured between two programs on one computer, not between two phones on mobile data.
- Receipt reading has not been evaluated with real photos yet, so I give no accuracy figure.
- Push notifications have not been tried on a real phone.
- “Running out” is a reminder, not a forecast: at 3 days it is right 7.7% of the time, against a 6.0% base rate.

#### Links

- [Live demo](https://mandado-familia.vercel.app)
- [Code on GitHub](https://github.com/renecano/mandado)

### 10. AgentBuyer
- Description: Safe purchasing for AI agents · NextWave Hackathon 2026
- Distinction: Hackathon + security hardening
- Period: Aug – Sep 2026
- My role: Co-developer at the hackathon; solo hardening afterwards
- Summary: A protocol that lets an agent buy on a person's behalf using signed mandates. After the hackathon I added authentication, closed a signature bypass and grew the suite from 68 to 231 tests.
- Tests: 68 → 231, green CI
- Technologies: Python, FastAPI, cryptography (Ed25519), JWT, React, Vite, TypeScript, OpenAI, GitHub Actions
- Links: repo: https://github.com/renecano/AgentBuyer · original: https://github.com/anapaolaoviedo/AgentBuyer
- Case study page: /en/projects/agentbuyer

#### The problem

Payment systems assume that whoever presses "Pay" is a person. When an AI agent buys on someone's behalf, that assumption breaks: the merchant doesn't know whether to trust it, the person doesn't want to hand the agent their card, and afterwards nobody can prove who authorized what. That was Challenge 01 at the NextWave Hackathon 2026, "The buyer that isn't human".

The team answered with a protocol: Ed25519-signed mandates, scoped virtual tokens instead of the card, a fail-closed constraint engine, live revocation, escalation to the person and a SHA-256 hash-chained log.

#### What I built

**At the hackathon** (August 29–30, 2026) I was one of the team's developers: 9 commits, ~15% of the code. I built the mandate and verification API, Mission Control and the mandate creation screen. The core protocol was designed and written mainly by Ana Paola Oviedo.

**After the hackathon**, from September 16 to 18, I took a copy of the project and hardened it on my own:

- First I froze the API contract the frontend relies on with tests, so I could refactor without breaking it.
- Email authentication with OTP (expiry, single use, HMAC storage and rate limiting) that issues HS256 JWTs. The API refuses to start without a `JWT_SECRET` of at least 32 bytes unless dev mode is explicitly on.
- 3 roles (user, admin and service) and an ownership check on every mandate.
- I found that the original verifier accepted a signature when there was no public key, when it was shorter than 64 characters, or on any exception. I rewrote it to fail closed with Ed25519 and covered it with integration tests.
- On the frontend I replaced the simulated biometrics and tokenization with real OTP (−1,016 lines) and added expired-session handling.
- On the `fase-3-firma-cliente` branch: a WebCrypto keystore with non-extractable Ed25519 keys, proof of possession and canonical JSON shared between JavaScript and Python, with 29 Vitest cases. It isn't merged yet.

#### Architecture

#### Results

| Version | pytest tests |
|---|---|
| Hackathon snapshot | 68 |
| My main branch | 231 |
| `fase-3-firma-cliente` branch | 292 |

GitHub Actions runs the tests and the frontend build on every push: 19 runs, 18 successful. The only failure was fixed in the following runs and the latest run on main is green.

#### Known limits

- It isn't deployed and keeps state in memory.
- The inherited README claims latencies nobody measured. They need to be measured or removed.
- The 8-attack adversarial suite was scripted by the team; it isn't an external benchmark.
- `frontend/.vite/deps` is committed and should be removed from the repo.
- My repository starts from a snapshot of the team repo, so GitHub shows commits as mine that aren't. The original repository is linked below.

#### Links

- [My repository (hardening)](https://github.com/renecano/AgentBuyer)
- [Original team repository](https://github.com/anapaolaoviedo/AgentBuyer)

### 11. CESVI RAT
- Description: Accident reconstruction database · CESVI México
- Distinction: Built for CESVI México
- Period: Feb – Apr 2026
- My role: Database coordinator · team of 6
- Summary: A 54-table relational schema for CESVI México's forensic reconstruction module, with migrations, Eloquent models and a data dictionary.
- Data model: 54 tables · 7 groups
- Technologies: MySQL 8 (InnoDB), Lumen 10, Eloquent, JWT, React 19 + Vite (team frontend)
- Links: repo: https://github.com/IsoleucineDev/CESVI-PROYECTO
- Case study page: /en/projects/cesvi-rat

#### The problem

CESVI México's accident experts recorded measurements on paper, ran calculations in spreadsheets and had no single system to look up cases. The RAT module (Reconstrucción y Análisis de Tránsito, traffic accident reconstruction and analysis) had to cover the whole workflow, from the scene survey to the final report, inside the base platform CESVI already uses.

#### What I built

I was the database coordinator on a team of 6 (28 of the project's 132 commits). My work was the data layer:

- The 54-table schema across 7 functional groups: 3 infrastructure, 1 for the AI module, 1 expert profile, 27 catalogs, 3 McHenry technical tables, 15 transactional tables (from incident to report) and 4 for the template system.
- Evolving the model through versions as the requirements became clear: 51 tables in the first, 49 in v1.1, 51 in v1.3 and 54 in v1.4.
- A 969-line SQL script for MySQL 8.0+ with InnoDB, foreign keys and seeded catalogs.
- 6 migrations that create the 54 tables, plus the Eloquent models. 50 of my 54 models and 3 of my 4 controllers made it unchanged into the team's backend, including the step-by-step case intake.
- The v1.4 data dictionary and the technical documentation for each version, so backend, frontend and client worked from the same model.

#### Architecture

#### Results

There are no usage metrics: the deliverable was the data model and its documentation. What can be checked is that the schema and dictionary are in the repository and that the team's backend uses my migrations and models.

#### Known limits

- The schema includes the A/B stiffness table by McHenry category and an endpoint to query it, but the coefficients aren't seeded and the backend doesn't compute speed. That was outside the delivered scope.
- The project has no tests of its own, no CI and no deployment, and the main README is a template.

#### Links

- [Code on GitHub](https://github.com/IsoleucineDev/CESVI-PROYECTO)

### 12. Traza
- Description: Learning algorithms in Python by predicting and tracing the code step by step
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Web app for people who get stuck simulating code in their head: you predict each variable, fill in the trace by hand, and a detector tells you what type of mistake you made and on which line.
- Mistake detector: 24 of 24 seeded mistakes
- Technologies: Python, Pyodide, JavaScript, Web Workers, CodeMirror, Playwright, GitHub Actions, Vercel
- Links: demo: https://traza-murex-five.vercel.app · repo: https://github.com/renecano/traza
- Case study page: /en/projects/traza

#### The problem

Practice platforms tell you whether your code passed. They don't teach you to simulate it in your head, which is often what is missing. Traza was born from two easy LeetCode problems where every mistake was of that kind: replacing instead of accumulating, a condition that was always true and storing under the wrong key.

#### What I built

I co-developed this project with AI agents.

- A path of 8 units and 37 lessons, with 24 problems. Another 14 appear only in the exams, which are taken unaided.
- Each problem goes from more help to less: recognize the pattern, predict variables, fill in the trace by hand, order lines, complete blanks and write the solution.
- A detector that recognizes 13 types of mistake and points to the line. The most frequent ones come back as exercises.
- Spaced review and a lab to trace any code.

#### Architecture

It is a static page with no server of its own. Python runs in the browser, isolated from the interface: if the code loops forever, the page keeps responding.

#### Results

The detector recognized all 24 seeded test mistakes with their correct type and flagged none in 42 correct solutions. The speed test told the reference solution apart from a naive version in 32 of 32 problems.

A validator runs all the content against the real engine on every change, and another test walks through the whole app in Chromium.

#### Known limits

- I have not measured whether it helps people learn: there is no user study.
- The detector is rule-based and was tested with mistakes written for the project, not with real student attempts.
- It only teaches Python and does not cover trees, graphs, heaps, recursion or dynamic programming yet.
- The app is in Spanish. The demo does not include the AI tutor, which only works inside Claude, and it saves progress in a single browser.

#### Links

- [Live demo](https://traza-murex-five.vercel.app)
- [Code on GitHub](https://github.com/renecano/traza)

### 13. PackFlow
- Description: 3D truck loading with reinforcement learning
- Period: Jun – Jul 2026
- My role: Sole author
- Summary: 3D truck loading with reinforcement learning: a voxel environment with gravity, weight, fragility and delivery order, MaskablePPO with a 3D CNN and a react-three-fiber view.
- Curriculum: 5 phases · 4 to 20 packages
- Technologies: Python, Gymnasium, sb3-contrib (MaskablePPO), PyTorch, FastAPI, WebSocket, React, react-three-fiber
- Links: repo: https://github.com/renecano/packflow
- Case study page: /en/projects/packflow
- Status: Training and greedy baseline comparison pending

#### The problem

Loading a delivery truck isn't just fitting boxes: you have to stay under the weight limit, avoid crushing fragile items and keep what gets delivered first near the door. I wanted to see whether a reinforcement learning agent could learn to load better than a simple rule when not everything fits.

#### What I built

I'm the sole author of the repository: 7 commits, from June 24 to July 14, 2026.

- A voxel Gymnasium environment: a 12 × 6 × 8 truck and a queue of packages. Each action is a position with one of 6 rotations, plus the option to skip the package. The action mask only allows placements that fit, don't collide, rest on at least 80% of their base and stay under the weight limit.
- A reward that adds the placed volume and how well the delivery order is respected, and subtracts damage to fragile packages and the volume left out. The generated packages add up to ~110% to 130% of the truck's capacity, so the agent has to decide what to leave behind.
- Metrics for unloading-order violations and damage, meant for comparing policies.
- Training with MaskablePPO and a custom feature extractor: a 3D CNN for the truck's occupancy and an MLP for the queue. The curriculum has 5 phases, from 4 to 20 packages, and each phase reuses the previous one's weights.
- A FastAPI service with an endpoint that returns the full solution and a WebSocket that streams the loading step by step. If it can't find a PPO checkpoint, it falls back to a greedy baseline that takes the first valid placement.
- A React console built with react-three-fiber that animates the truck with preset scenarios.
- 11 pytest tests for the environment.

#### Architecture

#### Results

There are no measured results yet. The repository has no checkpoint and no training logs, so I can't claim the agent beats the greedy baseline. What works today is the environment with its 11 tests, the API with the greedy fallback, and the visualization.

#### Known limits

- The core step is missing: training the full curriculum and comparing against greedy on loaded volume, delivery order and damage.
- The greedy baseline is weak, since it takes the first valid placement. A fair comparison also needs a stronger heuristic.
- The root README is a copy of the frontend README, `__pycache__` is committed and there's a duplicated `packflow/packflow/api` folder. There is no CI.

#### Links

- [Code on GitHub](https://github.com/renecano/packflow)

### 14. Home Inventory System
- Description: Household inventory with usage forecasting
- Period: Dec 2025
- My role: Sole author
- Summary: A household inventory that estimates how many days each product has left based on the last 14 days of use.
- Forecast: Days left from 14 days of use
- Technologies: FastAPI, SQLAlchemy, Alembic, Next.js 16, React 19, Tailwind CSS 4, PostgreSQL 16, Docker Compose
- Links: repo: https://github.com/renecano/home-inventory-system
- Case study page: /en/projects/home-inventory

#### The problem

At home, things run out without warning: nobody tracks how fast they're used and the grocery list is built from memory. I wanted an inventory that, beyond counting stock, would flag what's about to run out.

#### What I built

I built it alone, in 5 commits on December 22 and 23, 2025.

- A FastAPI service with SQLAlchemy and 4 Alembic migrations: products with a minimum stock level, use and restock movements tied to a user, and a shopping list with checkboxes.
- A Next.js app for daily use, with sign-in by user and PIN.
- The days-left estimate: it adds up the last 14 days of use, divides by 14 and works out how many days the current stock will last. It shows items already below their minimum first, then the ones that will run out soonest.
- A Docker Compose setup with PostgreSQL 16, the API and the frontend.

#### Architecture

#### Results

It's a personal project with no usage metrics. What can be checked is the code: the schema and its migrations, the API and the days-left calculation.

#### Known limits

- The API routes don't require authentication. Sign-in only identifies the user in the frontend, and the session lives in `localStorage`.
- The PIN is stored as unsalted SHA-256, and `JWT_SECRET` is set in docker-compose but never used. Before exposing it outside the home it needs a slow salted hash and real tokens.
- The forecast runs in the browser over the last 500 movements and is a plain average: it ignores seasons and bulk purchases.
- There are no tests and no CI.

#### Links

- [Code on GitHub](https://github.com/renecano/home-inventory-system)

### 15. Fork/Join DAG Visualizer
- Description: Precedence graphs and parallel programming
- Distinction: 3rd place · Expo Ingenierías (Aug–Dec 2025)
- Period: Aug – Dec 2025
- My role: Repository author
- Summary: A JavaFX tool that lays out precedence graphs by level, generates FORK/JOIN pseudocode and animates its execution.
- Output: Animated FORK/JOIN pseudocode
- Technologies: Java, JavaFX, Directed acyclic graphs
- Links: repo: https://github.com/renecano/grafos-fork-join-visualizer
- Case study page: /en/projects/fork-join-visualizer

#### The problem

In parallel programming, a precedence graph says which tasks can run at the same time and which have to wait for others. Turning that graph into FORK/JOIN instructions by hand is mechanical and easy to get wrong, and on paper it's hard to see how the branches progress.

#### What I built

A JavaFX visualizer, 1,080 lines of Java across 4 classes, that won 3rd place in the Digital Prototype Development category at the August–December 2025 Expo Ingenierías.

- It loads graphs written as adjacency matrices. The repository ships 4 examples, from 3 to 11 nodes.
- It lays out the graph by level: each node sits at the level of its longest path from a root, so tasks that can run together end up on the same row.
- It generates FORK/JOIN pseudocode: a node with more than 1 successor opens a FORK, a node with more than 1 predecessor is a JOIN with its counter (`CONTn := branches`), and branches are linked with GOTO. It's pseudocode, not Java `ForkJoinPool` code.
- It animates the execution, highlighting nodes and pseudocode lines as each branch advances.

#### Architecture

#### Results

The Expo award is the only external result; there are no usage metrics. I published the code on GitHub on December 10, 2025, in 6 commits.

#### Known limits

- It doesn't check for cycles: if the graph has one, the generator never finishes or crashes (`ForkJoinGenerator.java:69-75`).
- The paths to the graph files are absolute Windows paths, so it won't run on another machine without editing the code.
- The README promises graph validation and Java Fork/Join code generation, and the code does neither. It needs fixing.
- There are no tests.

#### Links

- [Code on GitHub](https://github.com/renecano/grafos-fork-join-visualizer)

### 16. FakeNewsDetector AI
- Description: News classifier with DistilBERT and heuristics
- Period: Mar 2026
- My role: Sole author
- Summary: A news classifier built on a fine-tuned DistilBERT model plus rules that flag pseudoscience, with a Gradio interface.
- Model: DistilBERT + pseudoscience rules
- Technologies: Python, PyTorch, Hugging Face Transformers, DistilBERT, scikit-learn, Gradio
- Links: repo: https://github.com/renecano/FakeNewsDetectorAI
- Case study page: /en/projects/fakenews-detector

#### The problem

The hardest misinformation to catch isn't obvious clickbait but text that mimics the language of science: "researchers from a European university", "the study hasn't been published yet". A classifier trained only on obvious fake news tends to label that kind of text as reliable.

#### What I built

I built it alone and published it on March 30, 2026.

- Data preparation: 5,000 articles per class from the ISOT dataset on Kaggle (`Fake.csv` and `True.csv`), with title and body joined and cut to 1,800 characters.
- A DistilBERT fine-tune with the Hugging Face Trainer as a 2-class classifier, REAL and FAKE, with early stopping.
- Heuristic rules: pseudoscience patterns (total protection, unpublished study, unnamed university), alarm signals and signals of a verifiable source.
- Fusion of the model and the rules into 3 labels: Reliable, Doubtful and Fake. Doubtful shows up when the model can't separate the 2 classes well, and 2 or more pseudoscience patterns force Fake.
- A Gradio interface that explains the verdict. Without a local model it uses public Hugging Face models and, as a last resort, the rules alone.

#### Architecture

#### Results

I don't publish an accuracy figure. The README reports a very high accuracy, but I don't consider it valid for two reasons I explain below: it's measured on the same set used to pick the model, and the dataset gives away the answer. An honest evaluation needs a separate, clean test set, and that's still pending.

#### Known limits

- The README says the model is RoBERTa, but `train.py` fine-tunes DistilBERT. The README is wrong.
- The evaluation set is the same one that drives early stopping and picks the best checkpoint, so the metric is optimistic.
- In ISOT the real articles carry a "(Reuters)" dateline and the code doesn't strip it: the model can learn to recognize the news agency instead of truthfulness.
- The trained model isn't in the repository, and the README mentions a notebook and a CSV of pseudoscience examples that aren't there either.
- One of the fallback models is a sentiment analysis model (SST-2), not a news model.
- The dataset is English only and there are no tests.

#### Links

- [Code on GitHub](https://github.com/renecano/FakeNewsDetectorAI)

### 17. Anfitrión
- Description: Tools for a hotel website studio
- Period: Aug 2026
- My role: Studio partner · CRM and site generator
- Summary: Tools for a hotel website studio I run with a partner: a Supabase CRM, a site generator driven by JSON and bilingual landing pages.
- Pieces: CRM · site generator · landing pages
- Technologies: Next.js, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, RLS), dnd-kit, Recharts, Node.js, Google Places API, Netlify
- Case study page: /en/projects/anfitrion

#### The problem

With a partner I started Anfitrión, a studio that builds websites for hotels. To run it we needed three things: a way to follow up on every lead, a way to produce sites quickly without rewriting HTML for each client, and demos to show.

#### What I built

All three pieces date from August 2026.

- **The internal CRM** (Next.js and Supabase). A deals table with 5 stages, from lead to closed won or lost, and 4 plans; a drag-and-drop Kanban board, a searchable and filterable table, and a dashboard with charts. Row Level Security only lets authenticated users read and write, and accounts are created by hand: there's no public sign-up.
- **The site generator.** One HTML template and one JSON file per hotel. A script pulls location, rating and reviews from Google Places (the API returns up to 5 and the script keeps the best 3, unedited), and another builds the static site, ready to upload to Netlify. It includes 5 AI prompts for content, SEO, translation and FAQs.
- **The demo landing pages**, which we build together: Next.js with static export, Spanish and English, and an availability request through WhatsApp, with no backend. In that repository I made 6 of the 21 commits (the generic demo with fictional data and one landing page); my partner did the rest.

#### Architecture

#### Results

I have no business metrics to publish. What can be checked is the code: the CRM schema and policies, the generator and the landing pages.

#### Known limits

- The repositories are private, so this page doesn't link to the code.
- RLS protects against unauthenticated users but gives any authenticated account full access. That works while only our accounts exist; with more users it needs per-user policies.
- None of the three pieces has tests.

#### Links

The repositories are private and there are no public links yet.

### 18. NeuroFocusAI
- Description: Webcam attention monitor
- Period: Mar 2026
- My role: Sole author
- Summary: A webcam attention monitor built on MediaPipe: blink rate, head orientation and a session summary written by Gemini.
- Signals: 478 face landmarks · EAR · yaw and pitch
- Technologies: Python, OpenCV, MediaPipe Face Landmarker, WebSocket, Gemini API
- Links: repo: https://github.com/renecano/NeuroFocusAI
- Case study page: /en/projects/neurofocus

#### The problem

I wanted to measure attention during a study session without extra hardware: using only the webcam, detect whether the person is looking at the screen, blinking too much or closing their eyes, and give them a summary at the end.

#### What I built

I built it alone in March 2026.

- Face detection with MediaPipe Face Landmarker: 478 face landmarks per frame.
- Blink detection with each eye's Eye Aspect Ratio (EAR): blinks per minute and time with the eyes closed.
- Approximate head orientation, with yaw and pitch computed from the nose, ears, forehead and chin.
- A rule-based classifier: it starts at 100 points and subtracts for eye fatigue, closed eyes, head out of range (25° of yaw, 20° of pitch) and more than 25 blinks per minute. From the smoothed score it assigns 4 states: high attention (70 or more), medium attention (40 or more), distraction and fatigue.
- Two views: an OpenCV window with a metrics panel, and a web dashboard that receives the data over WebSocket.
- A session summary written by Gemini. If the call fails or there's no API key, it falls back to a template summary.

#### Architecture

#### Results

There's no measured evaluation. The thresholds are fixed and I haven't validated them with users, so the states are a rule-based approximation, not a measure of attention.

#### Known limits

- Orientation uses only yaw and pitch, no roll, computed from the 2D geometry of the landmarks rather than a 3D head model.
- The README describes things the code doesn't do: a stressed state, 468 landmarks, roll, and instructions to run the dashboard as a separate server on port 5000, when `main.py` actually starts it. It needs fixing.
- There are no tests.

#### Links

- [Code on GitHub](https://github.com/renecano/NeuroFocusAI)

### 19. Sales & inventory
- Description: Streamlit point of sale and inventory
- Period: Nov 2025
- My role: Sole author
- Summary: A point-of-sale app for small businesses with PostgreSQL, role-based login and PDF receipts.
- Scope: 7 modules · 2 roles
- Technologies: Python, Streamlit, PostgreSQL, SQLAlchemy, bcrypt, ReportLab, pandas
- Links: repo: https://github.com/renecano/ventas-inventario-streamlit
- Case study page: /en/projects/ventas-inventario

#### The problem

A small business needs to record sales, know what's in stock and hand out a receipt without paying for a point-of-sale system. I wanted to solve it with a simple web app on top of a real database.

#### What I built

I built it alone, in 10 commits from November 2 to 23, 2025.

- A Streamlit app with 7 modules: dashboard, sales, products, purchases, expenses, reports and settings.
- Sign-in with bcrypt passwords, a signed session cookie with expiry and 2 roles, admin and cashier. A kiosk mode hides purchases, expenses, reports and settings from anyone who isn't an admin.
- Sales with a cart, configurable VAT and a PDF receipt generated with ReportLab.
- Purchases that update stock and cost (last cost or weighted average), expense tracking, period reports with charts, CSV export and a ZIP backup of 7 tables.
- PostgreSQL access through SQLAlchemy, with automatic commit or rollback per transaction.

#### Architecture

#### Results

There are no usage metrics to report. What can be checked is the code: the sale, purchase and reporting flows, and role-based access.

#### Known limits

- Everything lives in a single 2,363-line `app.py`. Splitting data, domain and UI is the first thing I'd do.
- The database schema was created by hand and isn't in the repository (`init_db` does nothing), so it can't be set up from scratch without rebuilding it.
- There are no tests.
- The README presents sign-in as optional or in progress, even though it's implemented.

#### Links

- [Code on GitHub](https://github.com/renecano/ventas-inventario-streamlit)

### 20. IoT plant monitoring
- Description: Temperature and humidity with ESP8266 and MQTT
- Period: Dec 2025
- My role: Repository author
- Summary: An ESP8266 temperature and humidity sensor that publishes over MQTT, stores readings in SQLite and charts them on a Flask dashboard.
- Pipeline: ESP8266 → MQTT → SQLite → Flask
- Technologies: C++ (Arduino), ESP8266, DHT11, MQTT, Python, paho-mqtt, SQLite, Flask, Chart.js
- Links: repo: https://github.com/renecano/IoT-Plant-Monitoring-System-ESP8266-MQTT-Flask-SQLite
- Case study page: /en/projects/iot-plant-monitoring

#### The problem

I wanted to monitor the temperature and humidity of several plants with cheap hardware and see the readings in near real time from the browser.

#### What I built

I published the project on December 6, 2025, in 3 commits.

- Firmware for an ESP8266 with a DHT11 sensor: it joins the Wi-Fi and every 3 s publishes a JSON message with temperature and humidity to an MQTT topic for each plant.
- A Python receiver (paho-mqtt) subscribed to every plant that stores each reading with its timestamp in SQLite.
- A Flask server with an endpoint that returns the last 30 readings for each of the 3 plants.
- A Chart.js dashboard that refreshes every 2 s and shows a status card per plant.

#### Architecture

#### Results

It's a local-network prototype. There are no metrics and no log of readings in the repository.

#### Known limits

- The broker's IP is hardcoded in the firmware and the receiver, and the names of the 3 plants are hardcoded in the server.
- The Wi-Fi credentials are compiled into the firmware, and neither MQTT nor Flask has authentication; MQTT doesn't use TLS either.
- Each reading's timestamp is the time it reaches the receiver, not when it was measured.
- There are no tests, and the README documents a `/data` route that is `/api/data` in the code.

#### Links

- [Code on GitHub](https://github.com/renecano/IoT-Plant-Monitoring-System-ESP8266-MQTT-Flask-SQLite)

### 21. Agent workflows as a DAG
- Description: From a sentence in Spanish to a graph of steps you can edit and run
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Describe a process and it becomes a graph that runs steps in parallel, retries failures and waits for your approval. In the demo, the agents are simulated.
- Engine: Parallelism, retries and approvals
- Technologies: TypeScript, Next.js, React, React Flow, Zod, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://flujos-dag.vercel.app · repo: https://github.com/renecano/flujos-dag
- Case study page: /en/projects/flujos-dag

#### The problem

A process like “every Monday, collect my to-dos, research each one and send me a summary” has steps that depend on each other and steps that can run at the same time. This experiment turns it into a directed acyclic graph (DAG) you can see, fix by hand and run.

#### What I built

I co-developed this experiment with AI agents.

- A planner that builds the graph from the text, including its schedule if you mention one.
- A visual editor to add, delete, move and connect steps, which won't let you create cycles.
- An engine that runs independent steps at the same time, with up to four agents, and retries failures with longer and longer waits. If an agent is working through a list, it repeats only the item that failed.
- Approval nodes that stop until a person decides, and the option to resume a run without repeating finished work.
- A terminal command that uses the same engine, to run a flow from an external scheduler.

#### Architecture

#### Results

The demo covers the full cycle: build the graph, edit it, run it, approve and see every attempt on the timeline. The ordering, parallelism, retries and approvals are real; the agents' work is not. The repository has 51 tests for the engine, graph, rules and server, plus browser tests.

#### Known limits

- There is no AI model in the demo: the graph comes from rules written for Spanish, and the agents return text labeled as simulated.
- The Claude mode is written, but it has only been tested with fake API responses.
- Delivery steps show the result; they don't send email or post to other services.
- A run lives in the browser tab: close it and the run stops.

#### Links

- [Live demo](https://flujos-dag.vercel.app)
- [Code on GitHub](https://github.com/renecano/flujos-dag)

### 22. Catalogs for agents
- Description: A shop's price list, turned into an MCP server
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Turns an Excel file, a CSV or a WhatsApp catalog into a server that AI agents query to check prices and reserve products. The demo shops are made up.
- Input: Excel, CSV, Google Sheets or WhatsApp
- Technologies: TypeScript, Next.js, React, MCP, Zod, Upstash Redis, Vitest, GitHub Actions, Vercel
- Links: demo: https://catalogos-para-agentes.vercel.app · repo: https://github.com/renecano/catalogos-para-agentes
- Case study page: /en/projects/catalogos-para-agentes

#### The problem

Many small shops keep their prices in a spreadsheet or on WhatsApp, where an AI agent can't look them up. This experiment publishes that list over MCP, the open protocol agents use to connect to tools and data.

#### What I built

I co-developed this experiment with AI agents.

- A reader that recognizes the sheet's columns. Anything it doesn't recognize, such as cost or supplier, is not published.
- One MCP server per shop with six tools: info, search, details, and making, checking and canceling a reservation.
- Reservations that expire on their own. With Redis, checking stock and reserving is a single step, so two agents can't get the same last item.
- A page to check a sheet in the browser without uploading it, and a panel where the shop sees its reservations.

#### Architecture

#### Results

The demo has three made-up shops, each with its own MCP address: a bakery, a hardware store and a clothing store. The repository has 92 unit tests, plus end-to-end tests with the official MCP client.

#### Known limits

- No real shop uses it yet; the three in the demo don't exist.
- In the demo, reservations live in memory and can be lost. A real shop would need Redis.
- The WhatsApp Business import has only been tested with simulated responses.
- The demo page doesn't use a model: each question already carries the call an agent would make. The answer does come from the server.

#### Links

- [Live demo](https://catalogos-para-agentes.vercel.app)
- [Code on GitHub](https://github.com/renecano/catalogos-para-agentes)

### 23. A live town of agents
- Description: San Nunca: eighteen simulated neighbors with memories, jobs and feuds
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Eighteen agents with memories and relationships live in a simulated Mexican town anyone can watch in real time. They decide with rules, not a language model.
- Server: None: the town is computed from the clock
- Technologies: TypeScript, Vite, SVG, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://pueblo-de-agentes.vercel.app · repo: https://github.com/renecano/pueblo-de-agentes
- Case study page: /en/projects/pueblo-de-agentes

#### The problem

Do people enjoy watching agents without controlling anything? To find out, you need a place where things happen all the time and that anyone can open.

#### What I built

I co-developed this experiment with AI agents.

- Eighteen made-up characters, each with traits, a job, money, a schedule and relationships.
- One memory per agent: it only knows what it saw or was told, and sometimes it was told wrong. That is where the feuds, romances and truces come from. The design borrows memory, reflection and planning from Generative Agents, with rules instead of a model.
- A simulation that depends only on the season and the time: every browser computes it and they all reach the same story, with no server running it.
- An SVG map, a log, a profile for each neighbor, and the option to replay a scene and share it with a link.

#### Architecture

#### Results

The town is online. The tests simulate five full seasons and check that nobody walks through walls, talks from afar or complains about something that wasn't theirs; there are 55 in total, plus browser tests. There is no data yet on whether people stay to watch.

#### Known limits

- No language model speaks live: the lines come from a hand-written repertoire and repeat if you watch for hours.
- Each morning's sparks are hand-written too; the agents decide what follows.
- When a season ends, the town forgets and starts over.
- Changing a rule changes the story of the season in progress.

#### Links

- [Live demo](https://pueblo-de-agentes.vercel.app)
- [Code on GitHub](https://github.com/renecano/pueblo-de-agentes)

### 24. Skill recorder
- Description: Do a browser task once and get a skill an agent can repeat
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Records a browser task while you explain it and turns it into a skill another agent can run with different values.
- Output: SKILL.md and a Playwright script
- Technologies: TypeScript, React, Vite, Chrome Extension, Agent Skills, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://grabador-de-habilidades.vercel.app · repo: https://github.com/renecano/grabador-de-habilidades
- Case study page: /en/projects/grabador-de-habilidades

#### The problem

Teaching an agent a repetitive task usually means writing long instructions. This experiment tries another way: do it once and explain it as you go.

#### What I built

I co-developed this experiment with AI agents.

- A website with a practice portal where you can record, edit, replay and download a skill.
- A Chrome extension that records on other sites, because one page can't see what happens on another.
- A compiler that matches each sentence to its step, detects which values change, and finds each element by its accessible name before its position.
- A runner that repeats the task with other values and stops to ask permission before paying, sending, deleting, confirming or publishing.

#### Architecture

#### Results

The end-to-end tests record a task, download the skill and run it with different values. They also check that the password doesn't appear anywhere. There are also 41 unit and component tests.

#### Known limits

- The real microphone and Chrome's permission prompt aren't covered by the automated tests.
- The compiler works with rules. Polishing the text with Claude is optional, uses the visitor's own key and hasn't been tested with the real API.
- It doesn't record inside iframes or drag and drop.
- The extension isn't published on the Chrome Web Store.

#### Links

- [Live demo](https://grabador-de-habilidades.vercel.app)
- [Code on GitHub](https://github.com/renecano/grabador-de-habilidades)

### 25. Ask Tolvanera
- Description: Student questions answered with the exact rule from a made-up university
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Answers student questions with the exact article from the rulebook and admits when it can't find the answer. The university and its documents are made up.
- Held-out test: 21 of 25 with the right article
- Technologies: TypeScript, Next.js, React, BM25, Zod, Vitest, GitHub Actions, Vercel
- Links: demo: https://preguntale-a-tolvanera.vercel.app · repo: https://github.com/renecano/preguntale-a-tolvanera
- Case study page: /en/projects/preguntale-a-tolvanera

#### The problem

Questions about scholarships, absences or graduation are usually answered in a rulebook almost nobody reads. An assistant only helps if it shows where the answer came from and doesn't make one up when it has none.

#### What I built

I co-developed this experiment with AI agents.

- Seven made-up documents with 106 articles, so no real institution's are used.
- A BM25 search that understands student slang in Spanish and adds the rulebook's wording.
- A graph of topics and articles that cite each other, for questions the first search doesn't cover. It's a small version of GraphRAG, with hand-written topics and synonyms.
- A view of how each answer was found, and an evaluation you can repeat with one command.

#### Architecture

#### Results

On the held-out list, the right article was among the quotes for 21 of 25 questions and was the first quote for 20. Of 7 questions the documents don't answer, it declined 6. On the development list, used to tune the search, the right article appeared for 58 of 58, which is optimistic. There are also 27 automated tests.

#### Known limits

- Tolvanera University doesn't exist: its rules and dates don't describe any institution.
- There was one general adjustment after first seeing the held-out list, so it isn't a fully clean test either.
- Failures almost always come from words the graph doesn't know.
- The demo doesn't use a language model. The Claude mode is optional and has only been tested with a simulated client.

#### Links

- [Live demo](https://preguntale-a-tolvanera.vercel.app)
- [Code on GitHub](https://github.com/renecano/preguntale-a-tolvanera)

### 26. Skills mexicanas
- Description: Five open-source skills that help an agent handle Mexican paperwork and data
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Five skills for AI agents: read Mexican CFDI invoices, validate CURP and RFC IDs, convert to pesos, recognize tracking numbers and count business days.
- Dependencies: None, just Node.js
- Technologies: JavaScript, Node.js, Agent Skills, GitHub Actions, Vercel
- Links: demo: https://skills-mexicanas.vercel.app · repo: https://github.com/renecano/skills-mexicanas
- Case study page: /en/projects/skills-mexicanas

#### The problem

An AI agent can get very Mexican details wrong: a CURP check digit, the rules of an invoice, or which days don't count toward a tax deadline. This collection gives it code that works them out.

#### What I built

I co-developed this experiment with AI agents.

- `leer-cfdi`: reads and validates invoices, and checks with the SAT whether they are still valid.
- `validar-curp-rfc`: checks structure, date and check digit, and explains what is wrong.
- `tipo-de-cambio-banxico`: gets the official exchange rate with a free Banxico token.
- `rastrear-paquetes`: recognizes a tracking number's carrier and gives the official link.
- `dias-inhabiles-mexico`: works out deadlines with the labor, banking or SAT calendar.
- A web demo that uses the same modules as the skills.

#### Architecture

#### Results

All five skills follow the open Agent Skills format and are installed by copying their folder. The SAT lookup was tested against the real service with a fictitious invoice ID. There are 70 tests using fictitious data.

#### Known limits

- A well-formed ID may not exist: CURP and RFC validation doesn't check with RENAPO or the SAT.
- Banxico, DHL and FedEx haven't been tested with real credentials. In the demo, you type the exchange rate by hand.
- It doesn't verify an invoice's digital seals.
- The 2027 tax calendar is incomplete until the SAT publishes its days.

#### Links

- [Live demo](https://skills-mexicanas.vercel.app)
- [Code on GitHub](https://github.com/renecano/skills-mexicanas)

### 27. The agent that calls you
- Description: A voice agent that tells you about your day and updates your schedule when you ask
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: A call in your browser with a summary of your day, where you can move appointments and add to-dos by talking. The demo answers with rules and places no phone calls.
- Experiment: Voice versus text, timed in seconds
- Technologies: TypeScript, Next.js, React, Web Speech API, Twilio, Zod, Vitest, Playwright, GitHub Actions, Vercel
- Links: demo: https://agente-que-te-llama.vercel.app · repo: https://github.com/renecano/agente-que-te-llama
- Case study page: /en/projects/agente-que-te-llama

#### The problem

For some tasks, opening an app and typing feels like too much, such as moving a lunch while you're heading out. This experiment asks whether talking is a better interface than typing for that kind of request.

#### What I built

I co-developed this experiment with AI agents.

- A simulated call in the browser that reads out your day and warns you when two appointments overlap.
- Requests by voice or text: schedule, move and cancel appointments, add to-dos and check them off.
- A timer that compares how long each request takes by talking and by typing.
- The path for real calls with Twilio and conversation with Claude, with signatures, a PIN and a limit of one call a day. It's written and turned off.

#### Architecture

#### Results

The browser call works from start to finish with a sample schedule. There are 60 tests, plus browser tests with a simulated microphone and voice. There aren't enough measurements yet to say whether voice wins.

#### Known limits

- It has never placed a real phone call: that would need a paid Twilio account.
- The demo answers with rules, not a model, so it only understands requests like the ones the page suggests, in Spanish.
- Voice depends on the browser's speech recognition; in Chrome, the audio goes through Google.
- The comparison between voice and text only measures time.

#### Links

- [Live demo](https://agente-que-te-llama.vercel.app)
- [Code on GitHub](https://github.com/renecano/agente-que-te-llama)

### 28. Compa, your group's agent
- Description: An agent with shared memory that belongs to several friends at once
- Period: Dec 2026
- My role: Co-developed with AI agents
- Summary: Tracks who owes what in a group of friends, finds a date that works for everyone and remembers agreements. The demo is a simulated chat that answers with rules.
- Idea: One agent, several owners
- Technologies: TypeScript, Next.js, React, Telegram Bot API, Upstash Redis, Zod, Vitest, GitHub Actions, Vercel
- Links: demo: https://agente-grupo-amigos.vercel.app · repo: https://github.com/renecano/agente-grupo-amigos
- Case study page: /en/projects/agente-grupo-amigos

#### The problem

Almost every agent works for a single person. A group of friends adds a difficulty: the agent belongs to everyone, and nobody should be able to speak for someone else.

#### What I built

I co-developed this experiment with AI agents.

- A shared memory with balances, dates, plans and agreements that anyone in the group can see.
- Permission rules in the code, not in the model: only you can say which days work for you or accept an agreement, and a payment lowers the debt once the person receiving it confirms.
- Expense splitting in cents that never loses money when dividing.
- A web demo with a simulated chat and a Telegram bot that shares the same code for balances and permissions.

#### Architecture

#### Results

The demo tells a full story: expenses, a vote on the date, a plan and an agreement. There are 35 tests for balances, dates and permissions, and for the bot with simulated Telegram and Claude.

#### Known limits

- The Telegram bot is written but not connected: it has never been used in a real group.
- The demo answers with a rule-based interpreter, with no AI model, and the people in the chat are made up.
- It only handles Mexican pesos.
- Removing the bot from a group doesn't erase its memory; there is a command for that.

#### Links

- [Live demo](https://agente-grupo-amigos.vercel.app)
- [Code on GitHub](https://github.com/renecano/agente-grupo-amigos)

## Certifications and courses
- Recognition: 1er lugar, Prototipo digital, proyecto PD08 Croquis, Expo Ingenierías agosto-diciembre 2026
  - Issuer: Escuela de Ingeniería y Ciencias, Tecnológico de Monterrey, Campus Toluca. Issued: 2026-12-10.
  - Crash reconstruction, Physics simulation, Digital prototype
  - Verification: no verification link published
- Recognition: NextWave Hackathon 2026, certificado de participación
  - Issuer: Yuno × Nauta. Issued: 2026-08-30.
  - AI agents
  - Verification: no verification link published
- Course: Fundamentos de ciberseguridad
  - Issuer: Santander Open Academy (contenido de IBM). Issued: 2026-07-10.
  - Cybersecurity fundamentals
  - Verification: no verification link published
- Certification: CCNA: Introducción a las redes (Introduction to Networks)
  - Issuer: Cisco Networking Academy · Tecnológico de Monterrey, Campus Toluca. Issued: 2026-06-18.
  - OSI and TCP/IP models, IPv4 and IPv6 addressing, Basic switch and router configuration, Ethernet
  - Verification: no verification link published
- Course: Copilot: domina la IA en Microsoft 365
  - Issuer: Santander Open Academy. Issued: 2026-04-19.
  - Microsoft 365 Copilot
  - Verification: no verification link published
- Recognition: 3er lugar, Desarrollo de prototipo digital, Expo Ingenierías agosto-diciembre 2025
  - Issuer: Escuela de Ingeniería y Ciencias, Tecnológico de Monterrey, Campus Toluca. Issued: 2025-12-12.
  - Precedence graphs, Parallel programming
  - Verification: no verification link published
- Course: Java Programming
  - Issuer: Oracle Academy. Issued: 2025-12-07.
  - Java, Object-oriented programming, Collections and generics
  - Verification: no verification link published
- Course: Introduction to Generative AI
  - Issuer: Google Cloud (Coursera). Issued: 2025-11-04.
  - Generative AI, Foundation models, Google Cloud AI tools
  - Verification: https://coursera.org/verify/N0GQB6BU8V1B
- Course: Java Fundamentals
  - Issuer: Oracle Academy. Issued: 2025-11-02.
  - Java, Programming fundamentals
  - Verification: no verification link published
- Certification: Oracle Cloud Infrastructure 2025 Certified Generative AI Professional
  - Issuer: Oracle University. Issued: 2025-10-01. Expires: 2027-10-01.
  - LLMs and transformer architecture, RAG, OCI Generative AI, Prompt engineering
  - Verification: no verification link published
- Certification: Oracle Autonomous Database Cloud 2025 Certified Professional
  - Issuer: Oracle University. Issued: 2025-09-25. Expires: 2027-09-25.
  - Oracle Autonomous Database, Cloud database administration, SQL
  - Verification: no verification link published
- Certification: Oracle Cloud Infrastructure 2025 Certified Data Science Professional
  - Issuer: Oracle University. Issued: 2025-09-24. Expires: 2027-09-24.
  - ML model lifecycle, OCI Data Science, Model deployment, MLOps
  - Verification: no verification link published
- Course: Java Foundations
  - Issuer: Oracle Academy. Issued: 2025-09-21.
  - Java, Syntax and control flow
  - Verification: no verification link published
- Certification: Oracle Data Platform 2025 Certified Foundations Associate
  - Issuer: Oracle University. Issued: 2025-09-20. Expires: 2027-09-20.
  - Oracle data platform, Data lakehouse, Data integration and analytics
  - Verification: no verification link published
- Certification: Oracle Cloud Infrastructure for Sunbird Ed Specialty
  - Issuer: Oracle University. Issued: 2025-09-20. Expires: 2027-09-20.
  - Deploying education platforms on OCI, Sunbird Ed
  - Verification: no verification link published
- Certification: Oracle Fusion Cloud Applications ERP Process Essentials Certified - Rel 1
  - Issuer: Oracle University. Issued: 2025-09-16.
  - Oracle Fusion ERP, Financial processes
  - Verification: no verification link published
- Certification: Oracle Fusion Cloud Applications SCM Process Essentials Certified - Rel 1
  - Issuer: Oracle University. Issued: 2025-09-16.
  - Oracle Fusion SCM, Supply chain
  - Verification: no verification link published
- Certification: Oracle Cloud Infrastructure 2025 Certified Foundations Associate
  - Issuer: Oracle University. Issued: 2025-09-13.
  - OCI fundamentals, Cloud compute, networking and storage, OCI identity and security
  - Verification: no verification link published
- Course: Cursor con Python: desarrollo inteligente con IA
  - Issuer: Santander Open Academy. Issued: 2025-09-13.
  - Python, AI-assisted development, Cursor
  - Verification: no verification link published
- Certification: Oracle Fusion Cloud Applications CX Process Essentials Certified - Rel 1
  - Issuer: Oracle University. Issued: 2025-09-13.
  - Oracle Fusion CX, Sales and customer service
  - Verification: no verification link published
- Certification: Oracle Fusion Cloud Applications HCM Process Essentials Certified - Rel 1
  - Issuer: Oracle University. Issued: 2025-09-12.
  - Oracle Fusion HCM, Human resources processes
  - Verification: no verification link published
- Course: Power BI
  - Issuer: Santander Open Academy. Issued: 2025-09-11.
  - Power BI, Dashboards
  - Verification: no verification link published
- Certification: Oracle Fusion AI Agent Studio Certified Foundations Associate - Rel 1
  - Issuer: Oracle University. Issued: 2025-09-10.
  - AI agents, Oracle Fusion AI Agent Studio, AI process automation
  - Verification: no verification link published
- Certification: Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate
  - Issuer: Oracle University. Issued: 2025-09-08. Expires: 2027-09-08.
  - AI and ML fundamentals, Deep learning, Generative AI, OCI AI services
  - Verification: no verification link published
- Course: Prompting responsable: maximiza la IA en tu negocio
  - Issuer: Santander Open Academy (contenido de Microsoft y Founderz). Issued: 2025-09-08.
  - Responsible AI, Prompt engineering
  - Verification: no verification link published
- Course: Google: Inteligencia Artificial y productividad
  - Issuer: Santander Open Academy (contenido de Google). Issued: 2025-09-08.
  - Google AI tools
  - Verification: no verification link published
- Course: Business English, Part 1
  - Issuer: Santander Open Academy. Issued: 2025-09-07.
  - Business English
  - Verification: no verification link published
- Course: Excel
  - Issuer: Santander Open Academy. Issued: 2025-09-05.
  - Excel, Spreadsheet data analysis
  - Verification: no verification link published
- Course: Python for Data Science and Machine Learning Bootcamp
  - Issuer: Udemy (Jose Portilla, Pierian Training). Issued: 2025-07-14.
  - NumPy and pandas, scikit-learn, Data visualization, Supervised and unsupervised models
  - Verification: https://ude.my/UC-29fb948b-3356-4141-8a5e-c56fb03acda7
- Course: ChatGPT Fundamentals
  - Issuer: Santander Open Academy. Issued: 2025-07-14.
  - Using ChatGPT, Prompt engineering
  - Verification: no verification link published
- Recognition: Reconocimiento del grupo estudiantil The Warriors
  - Issuer: Grupo estudiantil The Warriors, Tecnológico de Monterrey, Campus Toluca. Issued: 2025-04-03.
  - Programming, Robotics
  - Verification: no verification link published
- Course: Supply Chain Excellence
  - Issuer: Rutgers, the State University of New Jersey (Coursera). Issued: 2025-03-02.
  - Supply chain management
  - Verification: https://coursera.org/verify/R0NHYX516NNU
- Course: Python TOTAL - Programador Avanzado en 16 días
  - Issuer: Udemy (Federico Garay, Escuela Directa). Issued: 2024-12-24.
  - Python, Object-oriented programming, Automation
  - Verification: https://ude.my/UC-5bfc4c83-9457-4fab-8ec9-25929f893b6f
- Course: Tools for Data Science
  - Issuer: IBM (Coursera). Issued: 2023-08-20.
  - Jupyter, RStudio, Data science tooling
  - Verification: https://coursera.org/verify/42NQDEU2SETT
- Course: What is Data Science?
  - Issuer: IBM (Coursera). Issued: 2023-07-20.
  - Data science fundamentals
  - Verification: https://coursera.org/verify/9URM6NQ9G9GK
- Course: Claude Code in Action
  - Issuer: Anthropic. Issued: —.
  - AI agent-assisted development, Claude Code, LLM workflows
  - Verification: no verification link published

## Contact
- The email address is in the site's “Contact” section (don't give it in the chat; point to that section).
- LinkedIn: https://www.linkedin.com/in/rene-emiliano-cano-fuentes
- GitHub: https://github.com/renecano
- PDF résumé: /cv/rene-cano-cv-en.pdf
