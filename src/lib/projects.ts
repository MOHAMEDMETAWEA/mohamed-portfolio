// Project data for the portfolio. Single source of truth for the home page cards,
// the per-project pages at /projects/<slug>, and the share images.
//
// Media values that start with "MEDIA:" are keys into the lazily loaded media map in
// src/app/page.tsx (lib/mediaA..F). Anything else is a plain /public path or URL.

export type CaseStudy = {
  problem?: string
  solution?: string
  how?: string
  status?: string
  role?: string
  limits?: string
  compositeCheck?: string
}

export type Render = { src: string; alt: string; label: string; note: string }

export type Benchmark = {
  machine: string
  steps: string
  seconds: string
  source: string
  url?: string
}

export type DocLink = { label: string; url: string }

export type ProjectData = {
  id: number
  title: string
  shortTitle: string
  titleAr?: string
  slug: string
  featured?: boolean
  isNew?: boolean
  description: string
  result: string
  tech: string[]
  category: string
  icon: string
  github?: string
  extraLink?: { label: string; url: string }
  demoLink?: { label: string; url: string; note: string }
  image?: string | null
  video?: string
  poster?: string
  video2?: string
  video3?: string
  video3Label?: string
  video3Poster?: string
  video3Caption?: string
  outputCaption?: string
  vertical?: boolean
  heroPortrait?: boolean
  videoV18?: string
  videoV18Caption?: string
  video2Caption?: string
  gallery?: string[]
  caption?: string
  schematic?: { src: string; caption?: string }
  cardImage?: string
  videoPrev?: string
  videoPrevCaption?: string
  caseStudy?: CaseStudy
  pair?: {
    photo: string
    garment: string
    result: string
    photoLabel: string
    garmentLabel: string
    resultLabel: string
    latency: string
    latencyNote: string
    caption: string
  }
  productionNeeds?: { need: string; fix: string }[]
  productionNote?: string
  renders?: Render[]
  rendersIntro?: string
  benchmarks?: Benchmark[]
  benchmarksIntro?: string
  docLinks?: DocLink[]
  facts?: ProjectFacts
}

export type ProjectFacts = {
  tests?: number
  skills?: number
  demoLength?: string
  demoMode?: string
}

export const PROJECTS: ProjectData[] = [
  {
    "id": 19,
    "title": "AI Office — Team of AI Employees with a Live Virtual Office",
    "featured": true,
    "isNew": true,
    "description": "A multi-agent system where you are the CEO and give a goal to an AI General Manager. He plans the tasks, AI employees (researcher, copywriter, reviewer and others) work in parallel with their own job descriptions, skills and tool allow-lists, and he reviews the results and reports back. Everything is shown live in an isometric virtual office with a task board, chat with each employee, multi-agent meetings, an approvals inbox and usage stats. Pure Python standard library on the backend, with a single-page web UI. Version 2.0 has 43 bundled skills (unchanged since v1.8), 8 of them AI-engineer playbooks that ship with runnable scripts (retrieval metrics, paired prompt comparison, CSV profiling, log triage, cost modelling, skill linting), plus task revision and retry, search and .zip export, a redesigned dark night-office UI with keyboard shortcuts, and an automated test suite. The latest build adds a catalog of 10 ready roles (each hire still waits for the CEO to approve it), company onboarding with owner, name and business type, an Arabic/RTL interface toggle (interface labels only, AI output is not translated), a phone layout fix and two new Stats counters, goals done and waiting for you. Some of its skill playbooks are listed for sale on Agensi (42 skill playbooks live on my Agensi creator page).",
    "tech": [
      "Python",
      "Multi-Agent",
      "LLM Agents",
      "OpenRouter",
      "Anthropic API",
      "SSE",
      "SQLite",
      "Tool Use"
    ],
    "category": "Agentic AI",
    "icon": "Bot",

    "demoLink": {
      "label": "Live demo (scripted mock AI)",
      "url": "https://ai-office-zi0k.onrender.com/",
      "note": "Free hosting: the first load can take about a minute to wake up."
    },
    "extraLink": {
      "label": "AI Office skills on Agensi",
      "url": "https://agensi.io/creators/mohamed-mostafa-metawea"
    },
    "image": null,
    "video": "MEDIA:ai-office-demo-v2.mp4",
    "facts": { "skills": 43, "demoLength": "1m24s", "demoMode": "scripted mock AI" },
    "video2": "MEDIA:ai-office-real-v16.mp4",
    "cardImage": "/media/ai-office-v20-thumb.jpg",
                "video3Caption": "Demo run on the live site, mock AI (1m24s, silent, real screen capture): the office with all nine employees, a goal given to the General Manager and split into tasks, the task board with the finished deliverables, and a meeting where the team reports. Driven by scripted mock AI. No real model is called in this recording, and the video says Mock on screen.",
    "videoV18": "/ai-office-v18.mp4",
    "videoV18Caption": "Demo run, mock AI (v1.8, 2m22s, silent): the redesigned night-office UI with its side menu. The video says Mock on screen.",
    "videoPrev": "/ai-office-v17-16x9.mp4",
    "videoPrevCaption": "Session (v1.7, 3m19s): a real OpenRouter free-model call inside the app. The model loads the llm-cost-optimizer skill, runs its bundled cost_model.py through the app's script runner, and reports the numbers the script returned ($1,920/month baseline, $288 saved by trimming input 40%). At that point the office had 39 skills and trigger testing of the 8 new skill descriptions (80/80 should-load prompts, 0/80 wrong loads, 35/40 vague). The scripts were tested on small fixtures; the public Render demo runs in scripted mock mode.",
    "video2Caption": "Second video (v1.6): a real OpenRouter free-model session on local demo data. It is edited, captioned, silent and played at 2x (about 3m47s). Free-tier models vary from run to run: in this take the meeting created 2 follow-up tasks although told not to, one participant reply was cut off, and a revision was not shorter. Quality % comes from structure checks, the model cost is assumed $0, and the mailbox and calendar are local demo data. The public Render demo runs in scripted mock mode.",
    "gallery": [
      "MEDIA:ai-office-1.jpg",
      "MEDIA:ai-office-2.jpg",
      "MEDIA:ai-office-3.jpg"
    ],
    "caption": "Screenshot from a recorded session: a finished goal with the GM's report.",
    "caseStudy": {
      "problem": "One AI chat does not behave like a team. It is hard to give work to several specialists, see who is doing what, and keep a human in control of risky actions.",
      "solution": "The CEO gives a goal. The General Manager splits it into tasks, employees work in waves (research, then making, then review), and each deliverable opens as a formatted document with its quality checks and token use. Hiring, sending email and calendar changes are only requested by agents and happen only when the CEO clicks Approve.",
      "how": "A bounded tool-use loop per run with step and token budgets, an audit log and per-role tool allow-lists. Skills load on demand from SKILL.md files, and untrusted content (emails, web text) is wrapped as data. Live events stream to the UI over SSE. The backend has no third-party runtime dependencies and is covered by automated backend, API and headless-browser UI tests.",
      "status": "Working prototype. The demo video was recorded on real free models through OpenRouter's free tier, which is limited to about 50 requests a day (roughly 3 goals a day), so output quality is that of free models. Provider rate limits are classified: an HTTP 429 comes back as a rate limit rather than a generic failure, so the office names the ceiling it hit instead of failing opaquely. The project also has an offline mock mode, used only for testing the UI and clearly labelled as scripted output. No live web search in the free-model mode. Version 1.5 added task revision and retry, search and .zip export. Version 1.6 (skills update) shipped 31 bundled skills, 8 of them rewritten with deeper checklists and output formats, versioned skill upgrades, and an automated test suite that uses scripted mock model calls; version 1.7 brought it to 39 bundled skills, version 1.8 brought it to 43 bundled skills and an automated test suite with a redesigned dark UI, and version 2.0 followed. The current suite is automated. The public demo runs in scripted mock mode only, on a free tier, so the first load can take up to a minute. Version 1.7 adds 8 AI-engineer skills with 6 callable scripts, a script runner with per-script flag validation, and trigger testing of the 8 new descriptions against 200 prompts (80/80 should-load, 0/80 wrongly loaded). Some skill playbooks are listed for sale on Agensi (42 on the creator page, counted on the page itself on 2 Jan 2027)."
    },
    "slug": "ai-office",
    "titleAr": "AI Office — فريق موظفي ذكاء اصطناعي في مكتب افتراضي مباشر",
    "shortTitle": "AI Office",
    "result": "Give one goal to an AI General Manager. He splits it across AI employees with their own skills, reviews the work and reports back in a live virtual office. Version 2.0, with the automated test suite and the version history in the repo."
  },
  {
    "id": 1,
    "title": "MedAgent — Bilingual Clinical Triage Assistant",
    "featured": true,
    "isNew": true,
    "description": "A bilingual (Arabic/English) clinical triage assistant. A ReAct agent with 14 clinical tools grounds its answers in a curated knowledge base (RAG), runs red-flag and hallucination safety checks, and can hand a structured summary to a doctor. Stack: FastAPI, Next.js, PostgreSQL with pgvector, Docker, Prometheus and OpenTelemetry. Status per the repo: MVP ready, shown here as a research preview rather than a product. Clinical reviewer sign-off and a real-clinic pilot are listed as next steps and are not done.",
    "tech": [
      "ReAct Agent",
      "RAG",
      "pgvector",
      "FastAPI",
      "Next.js",
      "PostgreSQL",
      "Docker",
      "Prometheus",
      "OpenTelemetry"
    ],
    "category": "Agentic AI",
    "icon": "Bot",
    "image": null,
    "video": "/media/medagent-demo-temp.mp4",
    "gallery": ["/media/medagent-patient-answer.jpg", "/media/medagent-doctor-inbox.jpg"],
    "video3Caption": "Demo run (2:31, silent; real recording of the app). Shows an Arabic patient question, a response after 51.9 seconds, and handoff to the doctor's inbox. The opening card explains the recording harness made the question text bubble render jumbled; the closing card states that this cut does not show the paid tier and that one slower 132-second run returned an apology.",
    "github": "",
    "caseStudy": {
      "problem": "Arabic-speaking patients need to triage symptoms in plain language and know how serious it is, instead of getting a generic 'see a doctor' answer.",
      "solution": "Bilingual (Arabic and English) assistant that gives a severity level (Emergency, Urgent or Routine), the most likely possibilities in hedged language, what to do now and when to escalate, and can hand a structured clinical summary to a doctor.",
      "how": "A ReAct agent with 14 clinical tools works in three phases (provisional differential, safety intake, grounded plan). Answers are grounded in a curated knowledge base with RAG, with red-flag and hallucination safety checks. The base model can also run in-process through ONNX Runtime, which answers at p50 10.0 s (measured on my own machine; no run log is published). I also built the fine-tuning pipeline and shipped the gate that judges it: my own adapter failed that gate (items passing every check fell from 17 to 13 of 29) and did not ship, so the base model plus the rule engine is what runs.",
      "role": "Product direction, scope and the accuracy bar: one system for every age and every medicine, and nothing shipped unless it is certain. Built end to end: the ReAct agent, the retrieval layer and the safety checks.",
      "status": "Research preview, not a product. A full clinical sign-off of the product and a real-clinic pilot are not done yet. Response time is the main open engineering problem: about 10 seconds p50 on the in-process model and 52 seconds on the recorded demo, with one 132-second run that returned an apology. Red flags are matched by deterministic rules before any answer is written, and a semantic layer on top can only raise the severity, never lower it. As of 27 December 2026, the table covers 25,070 products, one row each, every row carrying its source. 11,726 rows state a dose taken from an EDA or FDA label; rows without a source are marked not stated with the reason rather than filled in. No clinician has reviewed any row yet - clinical sign-off and a real-clinic pilot are still ahead. The table reports what the label states; it is not a dosing authority. It is a research preview, not a released product: it has not yet been evaluated on a set it was not built against."
    },
    "slug": "medagent",
    "titleAr": "MedAgent — مساعد فرز سريري ثنائي اللغة",
    "shortTitle": "MedAgent",
    "result": "14 clinical tools behind one bilingual agent, with red-flag and hallucination checks before any answer reaches a patient."
  },
  {
    "id": 22,
    "title": "TryOn Studio: Virtual Try-On with Open Weights",
    "shortTitle": "TryOn Studio",
    "titleAr": "استوديو القياس الافتراضي",
    "slug": "tryon-studio",
    "featured": true,
    "isNew": true,
    "description": "A virtual try-on service: a person photo and a garment photo in, the person wearing that garment out. Open weights only, with a CPU baseline engine for machines without a GPU and a FASHN VTON v1.5 engine for GPU hosts.",
    "result": "Working prototype: the composite engine is a geometric composite - the garment is warped and pasted on, so edges and fit are not modelled - and FASHN VTON v1.5 is the diffusion engine that renders real garments. The live render route is closed while a landmark-placement fix is verified.",
    "tech": ["Python", "Computer Vision", "Diffusion", "FASHN VTON"],
    "category": "Computer Vision",
    "icon": "Eye",
    "video": "MEDIA:1-tryon-demo-v3.mp4",
    "video3Poster": "/media/2-tryon-demo-v3-poster.jpg",
    "video3Caption": "A screen recording of the running app, 40 seconds, cut with the renders the quality engine produced. In this order: eight real renders (six on ZeroGPU, two on a free T4) with the measured seconds under each one, the interface itself, the live preview (a composite, and the page says so in the frame), then the cost of one render on a free T4. No stock footage, no slides.",
    "pair": {
      "photo": "/media/tryon-pair-person_generated.png",
      "garment": "/media/tryon-pair-garment_flatlay_generated.png",
      "result": "/media/tryon-tee.png",
      "photoLabel": "The photo",
      "garmentLabel": "The garment",
      "resultLabel": "The result",
      "latency": "27.1 s",
      "latencyNote": "576x768, 30 steps, on a shared free ZeroGPU, queue included",
      "caption": "FASHN VTON v1.5, open weights, the same person and the same pose on both sides. The person and the garment are AI-generated test images, not a real customer; the garment went in as a flat-lay product shot."
    },
    "productionNeeds": [
      {"need": "Output is 576x768, below product-page resolution, and a free Colab T4 takes 434.6-499.4 s per image (15.6-16.3 s per step at 30 steps).", "fix": "A rented GPU, an L4 or A10, at a larger size: seconds per image, and the step count is the dial."},
      {"need": "The free ZeroGPU quota allows about 5 images a day for the whole site.", "fix": "A paid GPU endpoint, or a dedicated Space, removes the queue and the daily cap."},
      {"need": "No live camera: one diffusion step took 13 to 16 seconds on a free T4.", "fix": "A smaller model plus real GPU capacity. Not a configuration change."},
      {"need": "Caps, scarves, shoes and bags are not supported: the pipeline has slots for tops, bottoms and one-pieces only.", "fix": "Extend the parser and the slot map; the composite engine has no slot for them either."},
      {"need": "Colour drifts on white, black and camel garments, and pattern registration drifts on complex checks.", "fix": "A per-garment colour-correction pass and a post-render check; the pipeline already has the hooks."}
    ],
    "productionNote": "Licence: FASHN VTON v1.5 is Apache-2.0 on its model page, and commercial use is not confirmed. That has to be settled with FASHN before a commercial launch.",
        "renders": [
    {"src": "/media/tryon-blazer.png", "alt": "a generated person wearing a camel blazer", "label": "Camel blazer, flat-lay input, standard body", "note": "outerwear. FASHN v1.5, shared ZeroGPU, queue included. Measured 23.2 s for 576x768, 30 steps."},
    {"src": "/media/tryon-tee.png", "alt": "a generated person wearing a navy t-shirt", "label": "Navy t-shirt, flat-lay input, standard body", "note": "tops. FASHN v1.5, shared ZeroGPU, queue included. Measured 27.1 s for 576x768, 30 steps."},
    {"src": "/media/tryon-jeans.png", "alt": "a generated person wearing charcoal jeans", "label": "Charcoal jeans, flat-lay input, standard body", "note": "bottoms. FASHN v1.5, shared ZeroGPU, queue included. Measured 10.8 s for 576x768, 30 steps."},
    {"src": "/media/tryon-formal-shirt.png", "alt": "a generated person wearing a white formal shirt", "label": "White formal shirt, flat-lay input, standard body", "note": "tops. FASHN v1.5, shared ZeroGPU, queue included. Measured 11.9 s for 576x768, 30 steps."},
    {"src": "/media/tryon-sweatshirt.png", "alt": "a generated person wearing an olive sweatshirt", "label": "Olive sweatshirt, garment photographed on a model", "note": "tops. FASHN v1.5, shared ZeroGPU, queue included. Measured 10.6 s for 576x768, 30 steps."},
    {"src": "/media/tryon-checked-shirt.png", "alt": "a generated person wearing a blue gingham shirt", "label": "Blue gingham shirt, flat-lay input", "note": "tops. FASHN v1.5, shared ZeroGPU, queue included. Measured 26.6 s for 576x768, 30 steps."},
    {"src": "/media/tryon-heavyset-blazer.png", "alt": "a generated heavyset man wearing a camel blazer", "label": "Camel blazer, heavyset body", "note": "outerwear. FASHN v1.5, shared ZeroGPU, queue included. Measured 10.7 s for 576x768, 30 steps."},
    {"src": "/media/tryon-heavyset-tee.png", "alt": "a generated heavyset man wearing a navy t-shirt", "label": "Navy t-shirt, heavyset body", "note": "tops. FASHN v1.5, shared ZeroGPU, queue included. Measured 27.8 s for 576x768, 30 steps."},
    {"src": "/media/tryon-dress.png", "alt": "a generated person wearing a black satin slip dress", "label": "Black satin slip dress, flat-lay input", "note": "one-pieces. FASHN v1.5, free Colab T4, wall clock. Measured 445.8 s for 576x768, 30 steps."},
    {"src": "/media/tryon-woman-tee.png", "alt": "a generated woman wearing a navy t-shirt", "label": "Navy t-shirt on a generated woman", "note": "tops. FASHN v1.5, free Colab T4, wall clock. Measured 434.6 s for 576x768, 30 steps."}
    ],
    "rendersIntro": "Ten renders from the quality engine (FASHN VTON v1.5), one image each, with the measured time under it. Every person and garment is AI-generated; none is a real customer or model. The times come from two different machines and are not comparable: eight ran on a shared free ZeroGPU Space, whose hardware the Hub API reports as zero-a10g, and include queue time; the last two (dress and woman t-shirt) ran on a free Colab T4, where one image takes about seven minutes. For four of the eight, that session's log line was not kept, so the time is the one recorded with the file at render time; docs/render-provenance-20261208.md states, row by row, which evidence each number rests on.",
    "benchmarksIntro": "The same engine, measured on every machine it has run on. A number appears here only when a file holds it, and the file is linked in the last column. Nothing on this page was measured on the site's own host: it has no GPU.",
    "benchmarks": [
      {"machine": "4 vCPU, 16 GB, no GPU (GitHub runner)", "steps": "8", "seconds": "737.6-756.2 s per image", "source": "docs/benchmarks.md, CI run 47564354141", "url": "/files/docs/benchmarks.md"},
      {"machine": "Free Colab Tesla T4, 15 GB", "steps": "30", "seconds": "434.6-499.4 s per image, 15.6-16.3 s per step", "source": "docs/t4-remaining-pairs-20261207.md", "url": "/files/docs/t4-remaining-pairs-20261207.md"},
      {"machine": "Shared free ZeroGPU Space (zero-a10g), queue included", "steps": "30", "seconds": "10.6-27.8 s per image", "source": "docs/fashn-space-run.log", "url": "/files/docs/fashn-space-run.log"},
      {"machine": "CPU baseline engine (composite), 1 vCPU", "steps": "n/a", "seconds": "0.5-0.6 s per image", "source": "docs/benchmarks.md", "url": "/files/docs/benchmarks.md"}
    ],
    "docLinks": [
      {"label": "notebooks/fashn_colab.ipynb, downloadable here: the free-Colab T4 path, cell by cell, with the measured cost and output size written in the notebook itself. It has not yet been run end to end as written, so the numbers on this page come from the earlier T4 runs recorded in docs/t4-size-measurement-20261208.md", "url": "/files/tryon-fashn-colab.ipynb"},
            {"label": "docs/quality-path-runbook.md: how to run the quality path, with every measured number next to the file it came from", "url": "/files/docs/quality-path-runbook.md"},
      {"label": "docs/render-provenance-20261208.md: where each of the ten renders came from, row by row", "url": "/files/docs/render-provenance-20261208.md"},
      {"label": "docs/sweep-real-photos-20261208.md: 252 cells on real photographs, 190 pass on the mechanical check, 36 unverified, 14 fail, 12 error", "url": "/files/docs/sweep-real-photos-20261208.md"},
      {"label": "docs/hard-cases-20261208.md: the cases that break it (two people, layered clothes, same colour, on-model garment)", "url": "/files/docs/hard-cases-20261208.md"},
      {"label": "docs/live-measured.md: the live preview, measured at 6.6 frames per second", "url": "/files/docs/live-measured.md"},
      {"label": "docs/space-deploy.md: the ZeroGPU Space package, written and ready to publish", "url": "/files/docs/space-deploy.md"}
    ],
    "demoLink": {
      "label": "Live demo",
      "url": "https://tryon-studio-q9g3.onrender.com",
      "note": "The first load can take up to a minute while the free host wakes the service. The demo offers two methods and defaults to IDM-VTON, open weights on a shared free GPU: measured on 15 Dec 2026, one navy tee came back in 49.81 s of engine time at 768x1024, 55.2 s end to end on a warm instance. The second method is the CPU composite baseline, which took 4.9 s of engine time in the same session, 19.7 s end to end, all five mechanical checks ok. The shared GPU runs on a daily free quota, and when it is spent the demo shows a real sample render made earlier and says your own photos were not processed. The FASHN engine behind the ten renders on this page is not offered there."
    },

    "caseStudy": {
      "problem": "Most virtual try-on needs a hosted AI API or a paid GPU. The goal was to see how far open weights alone get, on free hardware, and to be exact about which part is real try-on and which is not.",
      "solution": "A service where a person photo and a garment photo go in and an image of that person wearing the garment comes out, with two engines behind one interface. The CPU composite engine runs anywhere in about half a second on a normal core, but it is a geometric warp and paste, not a generated photograph, and it is labelled a baseline everywhere. The FASHN VTON v1.5 engine is a diffusion transformer that needs a GPU and produces the photoreal results shown above.",
      "how": "The model is not mine. FASHN VTON v1.5 (Apache-2.0 on its model page, commercial use not yet confirmed) and the DWPose pose models are open weights I download and run; I did not train or modify them. My part is the engine interface, the whole composite engine (garment cut-out, torso estimate, perspective warp, blend, colour matching, face paste-back), an analyze, plan, act, verify, retry loop with mechanical checks, a FastAPI service and CLI, a consent gate, and the measurement scripts. The repository carries its automated test suite, with CI on main.",
      "compositeCheck": "The composite baseline, tested on 252 real-photo cells, passed its own mechanical check on 190, was unverified on 36, failed on 14 and errored on 12 (white garment on white background is refused); that check is not a realism judgement.",
      "status": "Working prototype. Open weights only, nothing spent. The live demo runs two methods: IDM-VTON, open weights on a shared free GPU, by default, and the CPU composite baseline as the second. The ten renders on this page came from a different engine, FASHN VTON v1.5, which needs a GPU the free host does not have. The video is a screen recording of the app itself, cut with those renders; the live-preview section of the video is the composite engine, and the frame says so."
    }
  },
  {
    "id": 21,
    "title": "netauto-lab: Network Automation Platform on Emulated FRR Routers",
    "featured": true,
    "isNew": true,
    "description": "A network automation platform in Python, tested against 3 emulated FRRouting (FRR 10.4.5) routers (real FRR software in Linux namespaces on one machine) running OSPF and iBGP, not mocks. It renders configs from Jinja2 templates, pushes only the difference, detects drift, audits compliance, keeps change history with rollback, and validates OSPF and BGP after each change. Includes a REST API and dashboard (FastAPI), Prometheus metrics and a CI workflow. Automated tests include integration tests against the live routers.",
    "tech": [
      "Python",
      "FastAPI",
      "FRRouting",
      "OSPF",
      "BGP",
      "Jinja2",
      "SQLite",
      "Prometheus",
      "Netmiko",
      "GitHub Actions"
    ],
    "category": "Network Automation",
    "icon": "Server",
    "github": "https://github.com/MOHAMEDMETAWEA/netauto-lab",
    "image": null,
    "video": "MEDIA:netauto-demo.mp4",
    "caption": "Topology of the lab (3 FRR routers, OSPF area 0, iBGP AS 65000). The video is a labeled replay of captured output from a real run.",
    "caseStudy": {
      "problem": "Changing router configs by hand causes drift and mistakes, and it is hard to know whether a change broke the network.",
      "solution": "Describe the desired state in templates, see the diff first (dry run is the default), push only what differs, validate the network afterwards, and roll back if needed.",
      "how": "Templates and a hierarchical config parser build the diff and the minimal command set. Drivers talk to FRR (vtysh) or to IOS-style devices (Netmiko). History and snapshots live in SQLite. The FastAPI service exposes drift, compliance, push, validate and rollback.",
      "status": "Working prototype. Tested on emulated FRR routers and, read-only, on a public Cisco IOS XE router. Not tested: pushing configuration to a real Cisco device, more than 3 routers, other vendors. Grafana and docker-compose were not run. The demo video is a labeled replay of captured output."
    },
    "slug": "netauto-lab",
    "titleAr": "netauto-lab: منصة أتمتة شبكات على موجهات FRR محاكاة",
    "shortTitle": "netauto-lab",
    "result": "3 emulated FRR routers under OSPF and iBGP."
  },
  {
    "id": 2,
    "title": "AI Personal Assistant — Multi-Agent System",
    "featured": true,
    "isNew": true,
    "description": "Multi-agent AI system built in n8n with central Orchestrator routing tasks across 9 specialized sub-agents (Calendar, Email, Search, Weather, Notes, Reminders, Social Media, Data Analysis, Web Automation). Supports voice (Groq Whisper) and image (Gemini) input through WhatsApp and Telegram. Integrates Google Calendar, Gmail and Sheets via OAuth2 and runs on free-tier APIs. A personal project built as a working prototype; the n8n workflow exports are in the repo and no usage figures are claimed.",
    "tech": [
      "n8n",
      "OpenRouter",
      "Groq",
      "Gemini",
      "Multi-Agent",
      "OAuth2"
    ],
    "category": "Agentic AI",
    "icon": "Bot",
    "github": "https://github.com/MOHAMEDMETAWEA/My-n8n-Assistant",
    "image": "/media/ai-assistant-preview.webp",
    "caseStudy": {
      "problem": "Everyday tasks (calendar, email, search, notes) are spread across many apps and need one command center in the messaging apps people already use.",
      "solution": "A personal assistant on WhatsApp and Telegram that handles calendar, email, search, weather, notes, reminders, social posting, data work and web requests, with voice and image input.",
      "how": "A central orchestrator with a Think Tool breaks each request into steps and routes it to one of 9 specialized sub-agents. Voice is transcribed with Groq Whisper and images are analyzed with Gemini.",
      "status": "Working prototype on n8n. The workflow exports are in the repo, it runs on free-tier APIs, and no usage figures are claimed."},
    "schematic": {
      "src": "/media/ai-assistant-workflow.webp",
      "caption": "n8n workflow snapshot from the project repo"
    },
    "slug": "ai-personal-assistant",
    "titleAr": "مساعد شخصي بالذكاء الاصطناعي — نظام متعدد الوكلاء",
    "shortTitle": "AI Personal Assistant",
    "result": "9 specialist agents behind one chat command, on free-tier APIs."
  },
  {
    "id": 3,
    "title": "AI-Based Face Recognition Attendance System",
    "featured": true,
    "description": "Graduation project: a real-time face recognition attendance system with a liveness (anti-spoofing) check based on the open-source Silent-Face-Anti-Spoofing models. Flask web dashboard where admins register employees and view date-wise attendance logs, and employees are marked by webcam scan. Graduation prototype: a local Flask app with a pickle-file demo database. The project does not ship an evaluation script, so no accuracy figures are claimed here.",
    "tech": [
      "Python",
      "OpenCV",
      "dlib",
      "Flask",
      "Liveness Detection"
    ],
    "category": "Computer Vision",
    "icon": "Eye",
    "github": "https://github.com/MOHAMEDMETAWEA/Graduation-project-Face-attendance-system-face-recognition-based-on-AI-",
    "image": "MEDIA:face.jpg",
    "caption": "The project's real Flask app running locally: home, login and register pages (no camera in this capture).",
    "caseStudy": {
      "problem": "Attendance tracking needs to be automatic and hard to fake with a photo or a video.",
      "solution": "Employees are marked present by a webcam scan. Admins register employees and view date-wise attendance logs on a web dashboard.",
      "how": "Real-time face recognition in Python with OpenCV and the dlib face_recognition library, plus a liveness (anti-spoofing) check based on the open-source Silent-Face-Anti-Spoofing models. Flask serves the dashboard.",
      "status": "Graduation project, working prototype with a pickle-file demo database."
    },
    "slug": "face-recognition-attendance",
    "titleAr": "نظام حضور بالتعرف على الوجه",
    "shortTitle": "Face Recognition Attendance",
    "result": "Open-source liveness check, and no accuracy evaluation claimed."
  },
  {
    "id": 6,
    "title": "Job-Resume Matching System",
    "featured": false,
    "description": "Flask web app where recruiters enter a job description, candidates upload resumes, and the system ranks resumes by similarity score using scikit-learn text matching.",
    "tech": [
      "Python",
      "Flask",
      "Scikit-learn",
      "NLP",
      "Bootstrap"
    ],
    "category": "NLP",
    "icon": "FileText",
    "github": "https://github.com/MOHAMEDMETAWEA/Building-a-Job-Description-and-Resume-Matching-System-With-Python-Using-Machine-Learning",
    "image": "MEDIA:resume_result.jpg",
    "video": "MEDIA:resume.mp4",
    "gallery": [
      "MEDIA:resume_form.jpg"
    ],
    "caption": "The project's real Flask app running locally on its 12 sample resumes.",
    "slug": "job-resume-matching",
    "titleAr": "نظام مطابقة السيرة الذاتية بالوظائف",
    "shortTitle": "Job-Resume Matching",
    "result": "Resumes ranked by similarity to the job description, so a recruiter reads a shortlist instead of a stack."
  },
  {
    "id": 14,
    "title": "Deep Learning Book RAG",
    "featured": false,
    "description": "RAG question-answering system over the Deep Learning book (Goodfellow, Bengio, Courville): hybrid search (70% vector, 30% keyword), query expansion, reranking, chapter filtering and saved chat history. FastAPI backend, PostgreSQL with pgvector, Streamlit UI.",
    "tech": [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "pgvector",
      "Streamlit",
      "RAG",
      "Sentence Transformers"
    ],
    "category": "Generative AI",
    "icon": "BookOpen",
    "github": "https://github.com/MOHAMEDMETAWEA/Deep-Learning-Book_RAG",
    "image": null,
    "video": "/RAG_DeepLearningBook.mp4",
    "slug": "deep-learning-book-rag",
    "titleAr": "نظام RAG على كتاب Deep Learning",
    "shortTitle": "Deep Learning Book RAG",
    "result": "Answers grounded in the book with hybrid search (70% vector, 30% keyword), reranking and chapter filters."
  },
  {
    "id": 18,
    "title": "Restaurant n8n AI Agent",
    "featured": false,
    "isNew": true,
    "description": "Restaurant management assistant built with n8n, Supabase and LangChain. Customers and admins use it through a Telegram bot: menu questions answered with RAG over the menu PDFs, ordering with order-status tracking, loyalty points and promo codes, and an admin panel with daily sales reports.",
    "tech": [
      "n8n",
      "LangChain",
      "Supabase",
      "PostgreSQL",
      "OpenRouter",
      "Telegram Bot"
    ],
    "category": "Agentic AI",
    "icon": "Utensils",
    "github": "https://github.com/MOHAMEDMETAWEA/Restaurant_n8n_AI_Agent",
    "image": "/media/restaurant-n8n-preview.webp",
    "video": "/restaurant_management_system.mp4",
    "caseStudy": {
      "problem": "A restaurant needs one place where customers can ask about the menu and order, and admins can manage orders and see sales.",
      "solution": "A Telegram bot for both sides. Customers browse the menu, order and track order status, with loyalty points and promo codes. Admins get a control panel and daily sales reports.",
      "how": "An n8n workflow routes each message to an AI agent (OpenRouter LLM with memory and tools). Menu and restaurant questions are answered with RAG over the menu PDFs stored in a Supabase vector store; orders and stats live in Supabase PostgreSQL.",
      "status": "Working prototype. It runs on n8n with Supabase and a Telegram bot; the workflows are the deliverable and no usage figures are claimed."},
    "slug": "restaurant-n8n-agent",
    "titleAr": "وكيل ذكاء اصطناعي لإدارة المطاعم على n8n",
    "shortTitle": "Restaurant n8n Agent",
    "result": "Menu answers come from the restaurant's own PDFs."
  },
  {
    "id": 4,
    "title": "Heart Disease Risk Prediction System",
    "featured": false,
    "description": "Machine learning web app that estimates coronary artery disease risk from 7 clinical parameters and gives risk scores with recommendations, for healthcare professionals. Personal Streamlit demo using logistic regression and random forest. A related LightGBM/XGBoost model with SHAP was built in the DEPI graduation team project. Student prototype, not a clinical tool: the notebooks report about 63% accuracy on a small 43-row test set.",
    "tech": [
      "Python",
      "Machine Learning",
      "Streamlit",
      "Scikit-learn"
    ],
    "category": "Healthcare AI",
    "icon": "Heart",
    "github": "https://github.com/MOHAMEDMETAWEA/HeartDisease-Predictor",
    "image": "MEDIA:heart_result.jpg",
    "video": "MEDIA:heart.mp4",
    "gallery": [
      "MEDIA:heart_form.jpg"
    ],
    "caption": "The project's real Streamlit app running locally with its trained model (Low Risk result shown).",
    "slug": "heart-disease-risk",
    "titleAr": "نظام توقع خطر أمراض القلب",
    "shortTitle": "Heart Disease Risk",
    "result": "7 clinical inputs to a risk score and next steps in one screen; student prototype at about 63% on a 43-row test set."
  },
  {
    "id": 12,
    "title": "Healthcare Predictive Analytics",
    "featured": false,
    "description": "DEPI team project: a machine learning system for predicting patient health risks from healthcare data, with exploratory analysis, model development and a Streamlit app.",
    "tech": [
      "Python",
      "Scikit-learn",
      "Pandas",
      "Streamlit",
      "Healthcare Analytics"
    ],
    "category": "Healthcare AI",
    "icon": "Activity",
    "github": "https://github.com/MOHAMEDMETAWEA/Depi_Graduation_project",
    "image": "MEDIA:health.jpg",
    "caption": "Real output from the project's EDA notebook: class and feature distributions.",
    "slug": "healthcare-predictive-analytics",
    "titleAr": "تحليلات تنبؤية للرعاية الصحية",
    "shortTitle": "Healthcare Analytics",
    "result": "Risk models and a Streamlit app built on real healthcare tables, in a DEPI team."
  },
  {
    "id": 5,
    "title": "Multilabel Comment Toxicity Detection",
    "featured": false,
    "description": "Multi-label text classifier that flags six types of toxicity (toxic, severe toxic, obscene, threat, insult, identity hate) using a Bidirectional LSTM trained on the Jigsaw Toxic Comment dataset. Ships with a trained Keras model and a Gradio demo for scoring comments. Prototype built from a notebook plus the Gradio demo.",
    "tech": [
      "Python",
      "TensorFlow",
      "Bidirectional LSTM",
      "NLP",
      "Gradio"
    ],
    "category": "NLP",
    "icon": "MessageSquare",
    "github": "https://github.com/MOHAMEDMETAWEA/CommentToxicity_project",
    "image": "MEDIA:tox_result1.jpg",
    "video": "MEDIA:tox.mp4",
    "gallery": [
      "MEDIA:tox_form.jpg"
    ],
    "caption": "The project's real Gradio app running locally with its trained toxicity.keras model.",
    "slug": "comment-toxicity",
    "titleAr": "كشف سمية التعليقات متعدد التصنيفات",
    "shortTitle": "Comment Toxicity",
    "result": "6 toxicity labels scored per comment through a trained BiLSTM and a Gradio demo."
  },
  {
    "id": 7,
    "title": "FashionGAN - Generative Fashion",
    "featured": false,
    "description": "A small GAN that generates 28x28 grayscale clothing images, trained on Fashion-MNIST with the Keras Sequential API.",
    "tech": [
      "Python",
      "TensorFlow",
      "GANs",
      "Deep Learning",
      "Computer Vision"
    ],
    "category": "Generative AI",
    "icon": "Sparkles",
    "github": "https://github.com/MOHAMEDMETAWEA/FashionGAN-project",
    "image": "MEDIA:gan.jpg",
    "caption": "Real output from the project's training notebook: generated 4x4 grid and training loss.",
    "slug": "fashiongan",
    "titleAr": "FashionGAN — أزياء توليدية",
    "shortTitle": "FashionGAN",
    "result": "Learning project: no quantitative evaluation; the output is judged from the generated samples."
  },
  {
    "id": 11,
    "title": "Deep CNN Emotion Recognition",
    "featured": false,
    "description": "A TensorFlow/Keras notebook that classifies face images as happy or sad, using a MobileNetV2 base with data augmentation and a small classifier head.",
    "tech": [
      "Python",
      "Keras",
      "CNN",
      "OpenCV"
    ],
    "category": "Computer Vision",
    "icon": "Activity",
    "github": "https://github.com/MOHAMEDMETAWEA/Deep-CNN-emotion-recognition",
    "image": "MEDIA:emo.jpg",
    "video": "MEDIA:emotion.mp4",
    "caption": "Real run of the saved model on dataset sample images (happy vs sad only, not a general emotion detector). Notebook test accuracy: 93.3% on 15 images.",
    "slug": "emotion-recognition",
    "titleAr": "التعرف على المشاعر بشبكة CNN عميقة",
    "shortTitle": "Emotion Recognition",
    "result": "Two classes of about 100 images each, so validation accuracy near 1.0 in the logs is not a real-world measure."
  },
  {
    "id": 9,
    "title": "Potato Disease Classification",
    "featured": false,
    "description": "CNN image classifier for potato plant diseases, trained on the PlantVillage potato images, with a FastAPI model server and web and mobile client apps (React, React Native).",
    "tech": [
      "Python",
      "TensorFlow",
      "CNN",
      "FastAPI",
      "React"
    ],
    "category": "Computer Vision",
    "icon": "Leaf",
    "github": "https://github.com/MOHAMEDMETAWEA/Potato-Disease-Classification-Using-CNN",
    "image": "MEDIA:potato_result1.jpg",
    "video": "MEDIA:potato.mp4",
    "caption": "The project's real Streamlit app running locally with the trained CNN on a sample leaf image.",
    "caseStudy": {
      "role": "Team lead on this NTI course project; I took the lead role."
    },
    "slug": "potato-disease",
    "titleAr": "تصنيف أمراض البطاطس",
    "shortTitle": "Potato Disease",
    "result": "A CNN classifier served through FastAPI to web and mobile clients."
  },
  {
    "id": 10,
    "title": "Iris Detection System",
    "featured": false,
    "description": "Eye and iris tracking project: captures and annotates webcam images, augments the data, and trains a CNN to predict the iris position, with a real-time webcam demo.",
    "tech": [
      "Python",
      "TensorFlow",
      "OpenCV",
      "CNN",
      "Data Augmentation"
    ],
    "category": "Computer Vision",
    "icon": "Aperture",
    "github": "https://github.com/MOHAMEDMETAWEA/IrisDetection-project",
    "image": "MEDIA:iris.jpg",
    "video": "MEDIA:iris.mp4",
    "caption": "Notebook outputs, not a live run: labelled samples, training loss and test predictions (dots mark the points). Model weights are not in the repo.",
    "slug": "iris-detection",
    "titleAr": "نظام كشف القزحية وتتبعها",
    "shortTitle": "Iris Detection",
    "result": "A CNN predicting iris position in real time from a webcam."
  },
  {
    "id": 8,
    "title": "Deep Audio Classification",
    "featured": false,
    "description": "A TensorFlow notebook that detects capuchin bird calls in audio clips, by turning them into spectrograms and classifying them with a small CNN.",
    "tech": [
      "Python",
      "TensorFlow",
      "CNN",
      "Audio Processing"
    ],
    "category": "Deep Learning",
    "icon": "Music",
    "github": "https://github.com/MOHAMEDMETAWEA/DeepAudioClassification_Project",
    "image": "MEDIA:audio.jpg",
    "caption": "Real project output: the exported results.csv from the forest-recording inference run (100 recordings).",
    "slug": "deep-audio-classification",
    "titleAr": "تصنيف الصوت بالتعلم العميق",
    "shortTitle": "Deep Audio Classification",
    "result": "Learning project: the dataset is not in the repo, and no final accuracy figure is documented."
  },
  {
    "id": 17,
    "title": "Dream AI Analyses Project",
    "featured": false,
    "isNew": true,
    "description": "A Flask web app where you record a dream by text or voice and get it labelled fear, stress, sadness, happiness or neutral, with the top keywords kept and recurring symbols tracked across your history.",
    "tech": [
      "Python",
      "Generative AI",
      "Data Analysis",
      "NLP",
      "Machine Learning"
    ],
    "category": "Agentic AI",
    "icon": "Brain",
    "github": "https://github.com/MOHAMEDMETAWEA/dream-ai-project",
    "image": null,
    "video": "/Dreams_Analyses.mp4",
    "slug": "dream-ai-analyses",
    "titleAr": "مشروع تحليل الأحلام بالذكاء الاصطناعي",
    "shortTitle": "Dream AI Analyses",
    "result": "Dashboard with total dreams, top emotion, a doughnut chart, a 14-day activity chart and symbol tags; 20 backend tests."
  },
  {
    "id": 13,
    "title": "FastAPI Projects Collection",
    "featured": false,
    "description": "A learning collection of FastAPI projects and experiments: path and query parameters, validation, clean architecture, CQRS, dependency injection, Docker, React/Next.js/Vue integrations and small AI agent demos.",
    "tech": [
      "Python",
      "FastAPI",
      "Docker",
      "Supabase",
      "React"
    ],
    "category": "Backend",
    "icon": "Server",
    "github": "https://github.com/MOHAMEDMETAWEA/Fast_Api",
    "image": "MEDIA:fa_exec.jpg",
    "video": "MEDIA:fa.mp4",
    "gallery": [
      "MEDIA:fa_docs.jpg"
    ],
    "caption": "The collection's FastAPI books app running locally: Swagger docs and a live request.",
    "slug": "fastapi-projects",
    "titleAr": "مجموعة مشاريع FastAPI",
    "shortTitle": "FastAPI Projects",
    "result": "A working reference set of FastAPI patterns, from validation to CQRS and Docker."
  },
  {
    "id": 15,
    "title": "Prompt Engineering",
    "featured": false,
    "description": "Hands-on notebooks for prompt engineering, LangChain and instruction-tuned LLM workflows, used for learning and prototyping.",
    "tech": [
      "Python",
      "OpenAI API",
      "LangChain",
      "Prompt Engineering"
    ],
    "category": "Generative AI",
    "icon": "Lightbulb",
    "github": "https://github.com/MOHAMEDMETAWEA/Prompt-Engineering",
    "image": "MEDIA:prompt.jpg",
    "caption": "Real prompt and model response from the project's notebook.",
    "slug": "prompt-engineering",
    "titleAr": "هندسة الأوامر",
    "shortTitle": "Prompt Engineering",
    "result": "Hands-on notebooks for prompt patterns, LangChain chains and instruction-tuned workflows."
  },
  {
    "id": 16,
    "title": "DEPI Generative & Agentic AI Projects",
    "featured": false,
    "description": "Collection of projects completed during the DEPI Generative AI Professional program. Labs and projects on LLMs, RAG and autonomous agents.",
    "tech": [
      "Python",
      "LangChain",
      "OpenAI",
      "RAG",
      "Multi-Agent Systems",
      "LLMs"
    ],
    "category": "Generative AI",
    "icon": "Rocket",
    "github": "https://github.com/MOHAMEDMETAWEA/DEPI_GENERATIVE---AGENTIC-AI-Professional_Laps-projects",
    "image": "MEDIA:depi.jpg",
    "caption": "Real output from a DEPI course lab notebook (CNN digit classifier).",
    "slug": "depi-genai-projects",
    "titleAr": "مشاريع DEPI للذكاء الاصطناعي التوليدي والوكيل",
    "shortTitle": "DEPI AI Projects",
    "result": "Course labs on LLMs, RAG and agents, kept as runnable reference projects."
  },
  {
    "id": 20,
    "title": "Arabic OCR with Fine-tuned Vision-Language Models",
    "featured": false,
    "description": "Learning project from a course: working through the open-source fine-tuning of a vision-language model for Arabic document OCR (checkpoints, scripts and evaluation notebooks). Based on the public arabic-legal-documents-ocr model; the model is not my own and no results are claimed.",
    "tech": [
      "Python",
      "Vision-Language Models",
      "Fine-tuning",
      "Arabic OCR"
    ],
    "category": "Computer Vision",
    "icon": "Eye",
    "github": "https://github.com/MOHAMEDMETAWEA/Finetune-VLMs-for-Complex-Arabic-OCR",
    "image": "/og/arabic-ocr-vlm.png",
    "slug": "arabic-ocr-vlm",
    "titleAr": "استخراج النص العربي بنماذج لغوية بصرية مضبوطة",
    "shortTitle": "Arabic OCR (VLM)",
    "result": "Reproduced the open-source fine-tune for Arabic document OCR, with checkpoints, scripts and evaluation notebooks; no results claimed."
  }
,
  {
    "id": 23,
    "title": "VideoTranscriber — a YouTube link, a whole playlist or a folder, into one timestamped transcript that also reads the screen",
    "featured": true,
    "isNew": true,
    "description": "Point it at a YouTube video, an entire playlist, a folder of local videos or audio-only files. It captures the speech, reads the text that only appears on screen by sampling frames through Tesseract (English and Arabic), and merges both into one document in timestamp order. Every video in the output says where its words came from: the channel's own captions, YouTube auto-captions, or local faster-whisper transcription.",
    "tech": [
      "Python",
      "Faster-Whisper",
      "Tesseract OCR",
      "yt-dlp",
      "FFmpeg",
      "CUDA",
      "Arabic"
    ],
    "category": "NLP",
    "icon": "FileText",
    "github": "https://github.com/MOHAMEDMETAWEA/VideoTranscriber",
    "video": "/videotranscriber-short-9x16.mp4",
    "vertical": true,
    "video3Caption": "37-second tour (silent, Arabic text on screen): the three steps - paste a YouTube link, transcription plus on-screen reading, then a transcript ready to search and export - and the export formats at the end.",
    "extraLink": {
      "label": "Full 2m20s demo (16:9, silent)",
      "url": "/videotranscriber-demo-16x9.mp4"
    },
    "caseStudy": {
      "problem": "A lecture or a course lives on YouTube, usually as a playlist, and the useful information is split in two. The words are in the audio, and the definitions, code, formulas and diagrams are only ever on screen. Downloading the captions loses the second half, and plain transcription ignores captions that already exist and were written by the channel.",
      "solution": "Give it one link, a whole playlist, a folder of local files, or audio-only files. For every video the speech is taken caption-first - the channel's own captions when they exist, then YouTube auto-captions, then local faster-whisper transcription when there are none - while frames are sampled and read with Tesseract in English and Arabic. Both streams land in one document in timestamp order, and each video in the output states which source its words came from, with anything built on machine-made captions marked as such.",
      "how": "Chunked audio processing with overlapping windows and duplicate-segment merging, so long videos stay inside a bounded memory budget and sentences are not cut at chunk boundaries. Per-chunk checkpoints mean an interrupted run resumes at the chunk it stopped on instead of starting over. Conservative voice-activity detection, retries with backoff, and per-video caching of downloads and captions, so re-running a playlist only fetches what is missing. Output is TXT, SRT, VTT, JSON and a consolidated Master Transcript.",
      "status": "Working, version 2.0, with an automated test suite in the repo. Runs locally on Windows, Linux or macOS, on an NVIDIA GPU or on CPU. It does not summarise or shorten anything, and it does not guess: a line it cannot read is marked unintelligible rather than invented. Reading the screen needs Tesseract installed with the Arabic data; without it the speech path still works."
    },
    "slug": "videotranscriber",
    "titleAr": "VideoTranscriber — من لينك يوتيوب أو قائمة تشغيل كاملة إلى نص مفرّغ بتوقيتاته مع نص الشاشة",
    "shortTitle": "VideoTranscriber",
    "result": "One YouTube link, a whole playlist or a folder of files in, one document out: every spoken line with its timestamp plus the text that was on screen, on the same timeline, with each video saying whether its words came from captions or from local transcription."
  },
    {
    "id": 24,
    "title": "qaseer: Arabic Vertical Shorts from a Long Video",
    "featured": false,
    "isNew": true,
    "description": "A local pipeline that turns one long video into a 1080x1920 short: the speech is transcribed, a six-beat Arabic script is written for the length you pick, each line is spoken by a cloned voice, clips are cut from the source, and Arabic captions are burned in and timed from the rendered narration.",
    "tech": [
      "Python",
      "Whisper",
      "Arabic TTS",
      "Habibi-TTS",
      "FFmpeg"
    ],
    "category": "Generative AI",
    "icon": "Sparkles",
    "video": "/media/qaseer-walkthrough.mp4",
    "poster": "/media/qaseer-walkthrough-poster.jpg",
    "cardImage": "/media/qaseer-card.jpg",
    "video3Caption": "Walkthrough of the whole flow on a normal connection (1m26s; real screen capture, waiting cut forward at 10x). An Arabic voiceover explains the first minute, then the finished short plays with its own audio: a YouTube link pasted in, the six stages running in order (transcribe, script, voice, footage, captions, render), and the short with its download button.",
    "caseStudy": {
      "problem": "A long video has to become a vertical short in Arabic, with a script written for the length of the short and captions that sit exactly on the words. Done by hand that means retiming every caption and re-recording every line, for every video, in a language where one caption word out of place reads as wrong.",
      "solution": "One long video in, one 1080x1920 short out. The speech is transcribed, the script is written as six beats (a hook, the clip's context, the analysis, a closing opinion) for the length you pick, each line is spoken by a cloned voice, clips are cut from the source (to the speaker's face when there is one), and Arabic captions are burned in and timed from the rendered narration. It runs on the machine it is installed on, so the footage and the voice stay there.",
      "how": "Six stages behind one command: transcription with Whisper, the script and its six-beat gate, voice lines rendered one per beat, a footage gate that picks frames from the source, verbatim captions timed against the rendered audio, then the 1080x1920 render. The script stops at a review screen first, so a line can be edited before anything is spoken. Ingest tries the video's own captions first, then downloads with yt-dlp, and retries the download instead of dropping it. When the script misses the structure gate the run says so in Arabic and rescues the hook rather than failing. A QA pass reports duration, resolution, word and caption counts, and rejects a render that misses the length floor.",
      "status": "Working prototype, built for one client's Arabic channel. A YouTube link works from a normal connection: the walkthrough here is a link run on my machine. From a datacenter IP YouTube blocks the download, which is why a link can fail on a server, and an uploaded file is still accepted as the fallback. Two voice engines: a stock Iraqi voice (edge-tts, seconds on any machine) or the client's cloned voice (Habibi-TTS IRQ, seconds on a GPU and minutes per line on a CPU). Whisper's medium model needs about 1.5 GB of memory and a machine that can hold it; when it does not fit, the run falls back to the small model and the transcript carries more word errors."
    },
    "productionNeeds": [
      {
        "need": "YouTube download from a datacenter IP",
        "fix": "YouTube blocks the download from server addresses, so a link fails there. From a normal connection it works, and the walkthrough is exactly that run. An uploaded file is still accepted as the fallback."
      },
      {
        "need": "No writer model on the machine that recorded the earlier end-to-end run",
        "fix": "With a writer model configured, stage 2 writes the six beats itself, and the review screen edits them before anything is spoken."
      },
      {
        "need": "The clone render needs a GPU to stay inside one command",
        "fix": "On CPU the cloned voice takes minutes per line, which is why an earlier run rendered it outside the pipeline. On a machine with a GPU the same stage runs inline, in the same command."
      }
    ],
    "productionNote": "The walkthrough and the short were both recorded on my own machine from a YouTube link. No GPU was needed for the stock voice engine.",
    "slug": "qaseer",
    "titleAr": "قصير — من فيديو طويل لشورت عربي رأسي",
    "shortTitle": "qaseer",
    "result": "One long video in, a 1080x1920 Arabic short out: a six-beat script, a cloned voice, and captions timed from the narration itself.",
    "image": "/media/qaseer-hero.jpg",
    "caption": "The tool on my machine, running from a YouTube link: all six stages green at 100% and the finished 32-second short playing with a download button.",
    "video3": "/media/qaseer-short.mp4",
    "video3Poster": "/media/qaseer-short-poster.jpg",
    "outputCaption": "The finished short from that run: 32.8s, 1080x1920, Arabic captions burned in, the cloned voice.",
    "heroPortrait": true
  }
]

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug)

// Display order for the per-project index and the "more projects" strips.
export const projectsByRecency = [...PROJECTS].sort((a, b) => b.id - a.id)

// Honest one-line status for every project, so no page leaves the reader guessing how finished it is.
const PROJECT_STATUS: Record<string, string> = {
  "tryon-studio": "Working prototype. Open weights only: a CPU baseline engine plus a FASHN VTON v1.5 engine for GPU.",
  "restaurant-n8n-agent": "Working prototype. It runs on n8n with Supabase and a Telegram bot; the workflows are the deliverable and no usage figures are claimed.",
  "dream-ai-analyses": "Learning project. Exploratory analyses with generative AI, no production deployment.",
  "ai-personal-assistant": "Working prototype on n8n. The workflow exports are in the repo, it runs on free-tier APIs, and no usage figures are claimed.",
  "heart-disease-risk": "Student prototype, not a clinical tool. About 63% accuracy on a small 43-row test set.",
  "comment-toxicity": "Prototype from a notebook plus a Gradio demo: macro AUC 0.985 and macro F1 0.42, and the rare classes were not learned.",
  "job-resume-matching": "Learning prototype. A Flask app that ranks resumes by text similarity, with no evaluation set and no accuracy claimed.",
  "fashiongan": "Learning project. A GAN experiment for synthetic fashion images, not used in production.",
  "deep-audio-classification": "Learning project. A deep learning experiment for audio classification, with no benchmark results claimed.",
  "potato-disease": "Course project. A CNN trained on PlantVillage potato images with a FastAPI model server and web and mobile clients; no field validation.",
  "iris-detection": "Learning project. A CNN with a real-time webcam demo; no accuracy figures claimed.",
  "emotion-recognition": "Learning project. A deep CNN for facial emotion recognition, with no benchmark results claimed.",
  "healthcare-predictive-analytics": "DEPI team project. Exploratory analysis, model development and a Streamlit app, with no clinical validation.",
  "fastapi-projects": "Learning collection. Small FastAPI experiments and integrations, not a single product.",
  "deep-learning-book-rag": "Working prototype. RAG over the Deep Learning book with hybrid search, reranking and chat history; no accuracy benchmark claimed.",
  "prompt-engineering": "Learning notebooks. Prompt engineering, LangChain and instruction-tuned workflows, kept for practice.",
  "depi-genai-projects": "Course work. Labs and projects from the DEPI Generative AI program.",
  "arabic-ocr-vlm": "Learning project from a course. The model is not mine and no results are claimed; the checkpoints, scripts and evaluation notebooks are the work."
}

for (const p of PROJECTS) {
  if (!p.caseStudy?.status && PROJECT_STATUS[p.slug]) {
    p.caseStudy = { ...(p.caseStudy ?? {}), status: PROJECT_STATUS[p.slug
] }
  }
}



