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
  video2?: string
  video3?: string
  video3Label?: string
  video3Poster?: string
  video3Caption?: string
  vertical?: boolean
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
    "description": "A multi-agent system where you are the CEO and give a goal to an AI General Manager. He plans the tasks, AI employees (researcher, copywriter, reviewer and others) work in parallel with their own job descriptions, skills and tool allow-lists, and he reviews the results and reports back. Everything is shown live in an isometric virtual office with a task board, chat with each employee, multi-agent meetings, an approvals inbox and usage stats. Pure Python standard library on the backend, with a single-page web UI. Version 2.0 has 43 bundled skills (unchanged since v1.8), 8 of them AI-engineer playbooks that ship with runnable scripts (retrieval metrics, paired prompt comparison, CSV profiling, log triage, cost modelling, skill linting), plus task revision and retry, search and .zip export, a redesigned dark night-office UI with keyboard shortcuts, and 305 automated tests. The latest build adds a catalog of 10 ready roles (each hire still waits for the CEO to approve it), company onboarding with owner, name and business type, an Arabic/RTL interface toggle (interface labels only, AI output is not translated), a phone layout fix and two new Stats counters, goals done and waiting for you. Some of its skill playbooks are listed for sale on Agensi (36 skill playbooks live on my Agensi creator page).",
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
    "facts": { "tests": 305, "skills": 43, "demoLength": "1m24s", "demoMode": "scripted mock AI" },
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
      "status": "Working prototype. The demo video was recorded on real free models through OpenRouter's free tier, which is limited to about 50 requests a day (roughly 3 goals a day), so output quality is that of free models. Provider rate limits are classified: an HTTP 429 comes back as a rate limit rather than a generic failure, so the office names the ceiling it hit instead of failing opaquely. The project also has an offline mock mode, used only for testing the UI and clearly labelled as scripted output. No live web search in the free-model mode. Version 1.5 added task revision and retry, search and .zip export. Version 1.6 (skills update) shipped 31 bundled skills, 8 of them rewritten with deeper checklists and output formats, versioned skill upgrades, and 124 automated tests that use scripted mock model calls; version 1.7 brought it to 39 bundled skills, version 1.8 brought it to 43 bundled skills and 172 automated tests with a redesigned dark UI, and version 2.0 followed. The current suite has 305 automated tests. The public demo runs in scripted mock mode only, on a free tier, so the first load can take up to a minute. Version 1.7 adds 8 AI-engineer skills with 6 callable scripts, a script runner with per-script flag validation, and trigger testing of the 8 new descriptions against 200 prompts (80/80 should-load, 0/80 wrongly loaded). Some skill playbooks are listed for sale on Agensi (36 on the creator page, counted on the page itself on Dec 3)."
    },
    "slug": "ai-office",
    "titleAr": "AI Office — فريق موظفي ذكاء اصطناعي في مكتب افتراضي مباشر",
    "shortTitle": "AI Office",
    "result": "Give one goal to an AI General Manager. He splits it across AI employees with their own skills, reviews the work and reports back in a live virtual office. Version 2.0: 305 automated tests and 43 skills, as of 23 December 2026."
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
    "video3Caption": "Temporary demo (2:31, silent; real recording of the app). Shows an Arabic patient question, a response after 51.9 seconds, and handoff to the doctor's inbox. The opening card explains the recording harness made the question text bubble render jumbled; the closing card states that this cut does not show the paid tier and that one slower 132-second run returned an apology. The card page intentionally keeps the video and screenshots together.",
    "github": "",
    "caseStudy": {
      "problem": "Arabic-speaking patients need to triage symptoms in plain language and know how serious it is, instead of getting a generic 'see a doctor' answer.",
      "solution": "Bilingual (Arabic and English) assistant that gives a severity level (Emergency, Urgent or Routine), the most likely possibilities in hedged language, what to do now and when to escalate, and can hand a structured clinical summary to a doctor.",
      "how": "A ReAct agent with 14 clinical tools works in three phases (provisional differential, safety intake, grounded plan). Answers are grounded in a curated knowledge base with RAG, with red-flag and hallucination safety checks. The base model can also run in-process through ONNX Runtime, which answers at p50 10.0 s (measured on my own machine; no run log is published). I also built the fine-tuning pipeline and shipped the gate that judges it: my own adapter failed that gate (items passing every check fell from 17 to 13 of 29) and did not ship, so the base model plus the rule engine is what runs.",
      "role": "Built end to end: the ReAct agent, the retrieval layer and the safety checks.",
      "status": "Research preview, not a product. Clinical sign-off and a real-clinic pilot are not done yet. Response time is the main open engineering problem: about 10 seconds p50 on the in-process model and 52 seconds on the recorded demo, with one 132-second run that returned an apology.",
      "limits": "The safety layer catches 10 of 30 unseen emergency phrasings today. The target is 30 of 30, with none of the five lethal ones missed, before anything reaches a patient."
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
      "how": "The model is not mine. FASHN VTON v1.5 (Apache-2.0 on its model page, commercial use not yet confirmed) and the DWPose pose models are open weights I download and run; I did not train or modify them. My part is the engine interface, the whole composite engine (garment cut-out, torso estimate, perspective warp, blend, colour matching, face paste-back), an analyze, plan, act, verify, retry loop with mechanical checks, a FastAPI service and CLI, a consent gate, and the measurement scripts. The repository has 124 automated tests with CI green on main.",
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
    "result": "3 emulated FRR routers under OSPF and iBGP; every change diffed, validated and rollback-ready before it touches the network."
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
[main frame content truncated to preserve nested frames. Use find or scroll for more.]

