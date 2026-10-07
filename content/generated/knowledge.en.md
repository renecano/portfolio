# René Cano knowledge base
This document is everything you know about René. It is generated from the content published on his portfolio.

## Profile
- Name: René Cano
- Role: Computer Technologies Engineering student · Tec de Monterrey, Toluca campus
- Reinforcement learning, applied AI and full-stack.
- I build reinforcement learning, applied AI and full-stack systems you can actually check: a demo, the code and the results.
- Graduation: June 2028
- English: B2

### About me
I study Computer Technologies Engineering at Tec de Monterrey, Toluca campus. I like turning theory into systems that work: reinforcement learning agents, full-stack apps with AI inside, and well-designed databases.

My main project is UrbanMind X, a PPO-based traffic light controller for a Toluca intersection simulated in SUMO, which won 1st place at Expo Ingenierías 2026. Before that, a graph-based parallel programming visualizer took 3rd place at the December 2025 edition.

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
- 4th place, Mexico hub, World Bank Small AI for Development. Helada, with team SysCallOx4 (Hack-Nation, October 3–4, 2026).
- 3rd place, LiverHack 2026. LivHire, El Puerto de Liverpool's talent acquisition challenge (September 2026).
- NextWave Hackathon 2026. 24 hours building AI agents, Mexico City (August 29–30, 2026).
- 1st place, Expo Ingenierías 2026. UrbanMind X, Tec de Monterrey Toluca campus (February–June 2026).
- 3rd place, Digital Prototype Development, Expo Ingenierías. Precedence-graph visualizer for parallel programming (August–December 2025).
- The Warriors recognition. For technological innovation and programming and robotics skills (April 3, 2025).

### Skills
- Programming languages: Python, TypeScript, JavaScript, Java, PHP, SQL, C++ (ESP8266)
- AI & machine learning: Stable-Baselines3, Gymnasium, SUMO / TraCI, PyTorch, Hugging Face Transformers, MediaPipe, OpenCV, LLM APIs (OpenAI, Gemini)
- Web & backend: Next.js, React, FastAPI, Flask, Streamlit, Lumen / Laravel, Tailwind CSS
- Data: PostgreSQL, MySQL, SQLite, Supabase (RLS), Relational modeling
- Infrastructure & quality: Git & GitHub, GitHub Actions, Docker, Vercel, Netlify, pytest
- Security: OTP & JWT, Ed25519 signatures, Role- and owner-based access control
- Spoken languages: English (B2)

## Projects (ordered by relevance)
### 1. UrbanMind X
- Description: Traffic light control with reinforcement learning
- Distinction: 1st place · Expo Ingenierías 2026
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

### 2. LivHire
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

### 3. Helada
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

### 4. AgentBuyer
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

### 5. CESVI RAT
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

### 6. PackFlow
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

### 7. Home Inventory System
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

### 8. Fork/Join DAG Visualizer
- Description: Precedence graphs and parallel programming
- Distinction: 3rd place · Expo Ingenierías 2025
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

### 9. FakeNewsDetector AI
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

### 10. Anfitrión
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

### 11. NeuroFocusAI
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

### 12. Sales & inventory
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

### 13. IoT plant monitoring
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

## Certifications and courses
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
