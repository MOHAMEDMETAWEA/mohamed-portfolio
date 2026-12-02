'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, MotionConfig, useInView, useScroll, useTransform, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Github, Linkedin, Mail, Phone, MapPin, GraduationCap, Briefcase, 
  ExternalLink, Download, ChevronDown, Brain, Code, Database, 
  Cpu, Layers, Zap, MessageSquare, FileText, Award, Calendar,
  Star, GitBranch, Rocket, Bot, Eye, Heart, Music, Leaf, Sparkles,
  Aperture, Activity, Server, BookOpen, Lightbulb, Menu, X, Workflow,
  TrendingUp, Users, GitFork, ArrowUpRight, Play, ChevronRight,
  Terminal, Cog, Gauge, BarChart3, RefreshCw, Cloud, Send, Loader2,
  ArrowUp, Utensils, Sun, Moon
} from 'lucide-react'

import { useMagnetic } from "@/hooks/use-magnetic"
import { TiltCard } from "@/components/animations/tilt-card"
import { CustomCursor } from "@/components/animations/custom-cursor"
import { Buddy } from "@/components/buddy/Buddy"
import { KineticHeading } from "@/components/buddy/KineticHeading"
// Project screenshots and demo clips load in separate chunks after the page is interactive.
const MEDIA: Record<string, string> = {}
const posterFor = (src?: string) => {
  if (!src) return undefined
  const base = src.split("/").pop() || ""
  return "/media/" + base.replace(/\.[^.]+$/, "") + "-poster.jpg"
}
let mediaLoad: Promise<void> | null = null
function loadMedia(): Promise<void> {
  if (!mediaLoad) {
    mediaLoad = Promise.all([import("@/lib/mediaA"), import("@/lib/mediaB"), import("@/lib/mediaC"), import("@/lib/mediaD"), import("@/lib/mediaE"), import("@/lib/mediaF")])
      .then(([a, b, c, d, e, f]) => { Object.assign(MEDIA, a.MEDIAA, b.MEDIAB, c.MEDIAC, d.MEDIAD, e.MEDIAE, f.MEDIAF) })
      .catch(() => { mediaLoad = null })
  }
  return mediaLoad
}


// ─── Animation Components ──────────────────────────────────────────

function MagneticButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, x, y, handleMouseLeave } = useMagnetic();
  return (
    <motion.div
      ref={ref}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const BOUNCE = { type: "spring" as const, stiffness: 420, damping: 18 }

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (d: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: d, ease: [0.22, 1, 0.36, 1] as const } })
}

const fadeInLeft = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } }
}

const fadeInRight = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05
    }
  }
}

const staggerFast = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05
    }
  }
}

const heroFloat = {
  initial: { y: 0 },
  animate: {
    y: [-8, 8, -8],
    transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const }
  }
}

const cardHover = {
  rest: { scale: 1, y: 0, boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" },
  hover: { 
    scale: 1.03, 
    y: -8, 
    boxShadow: "0 20px 40px -12px rgba(16,185,129,0.25)",
    transition: BOUNCE
  }
}

const buttonGlow = {
  rest: { boxShadow: "0 4px 14px 0 rgba(16,185,129,0.25)" },
  hover: { 
    boxShadow: "0 6px 20px 0 rgba(16,185,129,0.45)",
    scale: 1.05,
    transition: BOUNCE
  },
  tap: { scale: 0.97 }
}

const linkHover = {
  rest: { x: 0 },
  hover: { x: 4, transition: { duration: 0.2, ease: "easeOut" } }
}

// ─── Portfolio Data ──────────────────────────────────────────────────

const personalInfo = {
  name: "Mohamed Mostafa Metawea",
  role: "AI Engineer · Generative AI & Agentic Systems",
  specialization: "Machine Learning · Generative AI · RAG · Agentic Systems",
  location: "6 October City, Giza, Egypt",
  phone: "+20 105 548 5561",
  email: "mohamedmostafametawea@gmail.com",
  linkedin: "https://www.linkedin.com/in/mohamed-mostafa-metawea",
  github: "https://github.com/MOHAMEDMETAWEA",
  whatsapp: "https://wa.me/201055485561",
  bio: "I build practical AI applications that connect data, models, and usable software—from machine learning pipelines to RAG and multi-agent systems. My engineering background informs a careful focus on reliable, real-world solutions."
}

const education = {
  degree: "B.Sc. Communication & Electronics Engineering",
  university: "October 6 University",
  period: "2020-2025",
  gpa: "3.44/4.0",
  highlights: [
    "Specialized in AI & Machine Learning applications",
    "Strong foundation in signal processing and electronics",
    "Applied engineering principles to AI system design"
  ]
}

const experience = {
  title: "Machine Learning Intern",
  company: "Cellula Technologies",
  period: "Feb 2025 – Mar 2025",
  responsibilities: [
    "Developed machine learning models for predictive maintenance, improving model performance using cross-validation and feature engineering",
    "Containerized and deployed 3 ML models as REST APIs using Flask and Docker, enabling real-time inference and consistent deployment environments"
  ]
}

const skills = {
  "Programming & APIs": { 
    skills: ["Python", "SQL", "C++", "FastAPI", "Flask", "REST APIs", "Object-Oriented Programming"],
    icon: Code
  },
  "Machine Learning": { 
    skills: ["Scikit-learn", "TensorFlow", "Regression", "Classification", "Clustering", "SVM", "KNN", "Decision Trees", "Random Forest", "Feature Engineering", "Model Evaluation", "Ensemble Methods", "SHAP Explainability"],
    icon: Brain
  },
  "Deep Learning": { 
    skills: ["Neural Networks", "CNN", "RNN", "LSTM", "GRU", "Transformers", "Transfer Learning", "Keras"],
    icon: Cpu
  },
  "Generative AI & LLMs": { 
    skills: ["LangChain", "LangGraph", "OpenAI API", "GPT-4o", "RAG", "AI Agents", "Prompt Engineering", "Fine-tuning (LoRA, PEFT)", "RLHF", "Embeddings", "Multimodal AI", "Vector Databases", "MCP"],
    icon: Sparkles
  },
  "Computer Vision": { 
    skills: ["OpenCV", "YOLO", "CNN Vision Models", "Vision Transformers", "Face Recognition", "Image Classification"],
    icon: Eye
  },
  "NLP & Text Analytics": { 
    skills: ["Transformers", "Text Classification", "NER", "Sentiment Analysis", "Tokenization", "Word Embeddings", "TF-IDF", "Word2Vec", "GloVe", "Summarization", "Question Answering"],
    icon: MessageSquare
  },
  "MLOps & Deployment": { 
    skills: ["Docker", "FastAPI", "MLflow", "CI/CD", "Cloud Deployment", "Prometheus", "API Integration"],
    icon: Server
  },
  "Networking": { 
    skills: ["VLANs & 802.1Q Trunking", "Inter-VLAN Routing", "RIP / EIGRP / OSPF", "ACLs", "NAT", "DHCP", "STP", "EtherChannel", "Port Security", "Hikvision HCSA (Networking, CCTV, Audio, Installer)"],
    icon: Server
  },
  "Cloud & Automation": { 
    skills: ["Microsoft Azure", "AWS", "Cloudflare Workers", "n8n", "Git", "Jupyter", "Power BI"],
    icon: Cloud
  },
  "Databases & Data": { 
    skills: ["MongoDB", "PostgreSQL", "FAISS", "Data Pipelines", "Data Visualization"],
    icon: Database
  }
}

const projects = [
  {
    id: 19,
    title: "AI Office — Team of AI Employees with a Live Virtual Office",
    featured: true,
    isNew: true,
    description: "A multi-agent system where you are the CEO and give a goal to an AI General Manager. He plans the tasks, AI employees (researcher, copywriter, reviewer and others) work in parallel with their own job descriptions, skills and tool allow-lists, and he reviews the results and reports back. Everything is shown live in an isometric virtual office with a task board, chat with each employee, multi-agent meetings, an approvals inbox and usage stats. Pure Python standard library on the backend, with a single-page web UI. Version 1.7 has 39 bundled skills, 8 of them AI-engineer playbooks that ship with runnable scripts (retrieval metrics, paired prompt comparison, CSV profiling, log triage, cost modelling, skill linting), plus task revision and retry, search and .zip export, and 158 automated tests. Some of its skill playbooks are listed for sale on Agensi (4 live on the creator page, more submitted and pending review).",
    tech: ["Python", "Multi-Agent", "LLM Agents", "OpenRouter", "Anthropic API", "SSE", "SQLite", "Tool Use"],
    category: "Agentic AI",
    icon: Bot,
    github: "https://github.com/MOHAMEDMETAWEA/ai-office",
    extraLink: { label: "AI Office skills on Agensi", url: "https://agensi.io/creators/mohamed-mostafa-metawea" },
    image: null,
    get video() { return MEDIA["ai-office-demo.mp4"] },
    get video2() { return MEDIA["ai-office-real-v16.mp4"] },
    get video3() { return "/ai-office-v17-16x9.mp4" },
    video3Label: "Newest session (v1.7)",
    video3Poster: "/media/ai-office-v17-16x9-poster.jpg",
    video3Caption: "Newest session (v1.7, 3m19s): a real OpenRouter free-model call inside the app. The model loads the llm-cost-optimizer skill, runs its bundled cost_model.py through the app's script runner, and reports the numbers the script returned ($1,920/month baseline, $288 saved by trimming input 40%). The office now has 39 skills, 158 automated tests, and trigger testing of the 8 new skill descriptions (80/80 should-load prompts, 0/80 wrong loads, 35/40 vague). The scripts were tested on small fixtures; the public Render demo runs in scripted mock mode.",
    video2Caption: "Second video (v1.6): a real OpenRouter free-model session on local demo data. It is edited, captioned, silent and played at 2x (about 3m47s). Free-tier models vary from run to run: in this take the meeting created 2 follow-up tasks although told not to, one participant reply was cut off, and a revision was not shorter. Quality % comes from structure checks, the model cost is assumed $0, and the mailbox and calendar are local demo data. The public Render demo runs in scripted mock mode.",
    get gallery() { return [MEDIA["ai-office-1.jpg"], MEDIA["ai-office-2.jpg"], MEDIA["ai-office-3.jpg"]] },
    caption: "Screenshots from the demo recording: a finished goal with the GM's report, chatting with an employee, and a meeting.",
    caseStudy: {
      problem: "One AI chat does not behave like a team. It is hard to give work to several specialists, see who is doing what, and keep a human in control of risky actions.",
      solution: "The CEO gives a goal. The General Manager splits it into tasks, employees work in waves (research, then making, then review), and each deliverable opens as a formatted document with its quality checks and token use. Hiring, sending email and calendar changes are only requested by agents and happen only when the CEO clicks Approve.",
      how: "A bounded tool-use loop per run with step and token budgets, an audit log and per-role tool allow-lists. Skills load on demand from SKILL.md files, and untrusted content (emails, web text) is wrapped as data. Live events stream to the UI over SSE. The backend has no third-party runtime dependencies and is covered by automated backend, API and headless-browser UI tests.",
      status: "Working prototype. The demo video was recorded on real free models through OpenRouter's free tier, which is limited to about 50 requests a day (roughly 3 goals a day), so output quality is that of free models. The project also has an offline mock mode, used only for testing the UI and clearly labelled as scripted output. No live web search in the free-model mode. Version 1.5 added task revision and retry, search and .zip export. Version 1.6 (skills update) has 31 bundled skills, 8 of them rewritten with deeper checklists and output formats, versioned skill upgrades, and 124 automated tests that use scripted mock model calls. The public demo runs in scripted mock mode only. Version 1.7 adds 8 AI-engineer skills with 6 callable scripts, a script runner with per-script flag validation, and trigger testing of the 8 new descriptions against 200 prompts (80/80 should-load, 0/80 wrongly loaded). Some skill playbooks are listed for sale on Agensi (25 on the creator page as of Dec 1)."
    },
  },
  {
    id: 21,
    title: "netauto-lab: Network Automation Platform on Real FRR Routers",
    featured: true,
    isNew: true,
    description: "A network automation platform in Python, tested against 3 real FRRouting (FRR 10.4.5) routers running OSPF and iBGP, not mocks. It renders configs from Jinja2 templates, pushes only the difference, detects drift, audits compliance, keeps change history with rollback, and validates OSPF and BGP after each change. Includes a REST API and dashboard (FastAPI), Prometheus metrics and a CI workflow. Automated tests include integration tests against the live routers.",
    tech: ["Python", "FastAPI", "FRRouting", "OSPF", "BGP", "Jinja2", "SQLite", "Prometheus", "Netmiko", "GitHub Actions"],
    category: "Network Automation",
    icon: Server,
    github: "https://github.com/MOHAMEDMETAWEA/netauto-lab",
    image: null,
    get video() { return MEDIA["netauto-demo.mp4"] },
    caption: "Topology of the lab (3 FRR routers, OSPF area 0, iBGP AS 65000). The video is a labeled replay of captured output from a real run.",
    caseStudy: {
      problem: "Changing router configs by hand causes drift and mistakes, and it is hard to know whether a change broke the network.",
      solution: "Describe the desired state in templates, see the diff first (dry run is the default), push only what differs, validate the network afterwards, and roll back if needed.",
      how: "Templates and a hierarchical config parser build the diff and the minimal command set. Drivers talk to FRR (vtysh) or to IOS-style devices (Netmiko). History and snapshots live in SQLite. The FastAPI service exposes drift, compliance, push, validate and rollback.",
      status: "Working prototype. Tested on emulated FRR routers and, read-only, on a public Cisco IOS XE router. Not tested: pushing configuration to a real Cisco device, more than 3 routers, other vendors. Grafana and docker-compose were not run. The demo video is a labeled replay of captured output."
    },
  },
  {
    id: 18,
    title: "Restaurant n8n AI Agent",
    featured: true,
    isNew: true,
    description: "Restaurant management assistant built with n8n, Supabase and LangChain. Customers and admins use it through a Telegram bot: menu questions answered with RAG over the menu PDFs, ordering with order-status tracking, loyalty points and promo codes, and an admin panel with daily sales reports.",
    tech: ["n8n", "LangChain", "Supabase", "PostgreSQL", "OpenRouter", "Telegram Bot"],
    category: "Agentic AI",
    icon: Utensils,
    github: "https://github.com/MOHAMEDMETAWEA/Restaurant_n8n_AI_Agent",
    image: "https://raw.githubusercontent.com/MOHAMEDMETAWEA/Restaurant_n8n_AI_Agent/main/assets/Screenshot%202026-04-24%20065955.png",
    video: "/restaurant_management_system.mp4",
    caseStudy: {
      problem: "A restaurant needs one place where customers can ask about the menu and order, and admins can manage orders and see sales.",
      solution: "A Telegram bot for both sides. Customers browse the menu, order and track order status, with loyalty points and promo codes. Admins get a control panel and daily sales reports.",
      how: "An n8n workflow routes each message to an AI agent (OpenRouter LLM with memory and tools). Menu and restaurant questions are answered with RAG over the menu PDFs stored in a Supabase vector store; orders and stats live in Supabase PostgreSQL."
    },
  },
  {
    id: 17,
    title: "Dream AI Analyses Project",
    featured: false,
    isNew: true,
    description: "Comprehensive AI analyses project exploring data-driven insights through generative AI applications.",
    tech: ["Python", "Generative AI", "Data Analysis", "NLP", "Machine Learning"],
    category: "Agentic AI",
    icon: Brain,
    github: "https://github.com/MOHAMEDMETAWEA/dream-ai-project",
    image: null,
    video: "/Dreams_Analyses.mp4"
  },
  {
    id: 1,
    title: "MedAgent — Bilingual Clinical Triage Assistant",
    featured: true,
    isNew: true,
    description: "DEPI team project I contributed to: a bilingual (Arabic/English) clinical triage assistant. A ReAct agent with 14 clinical tools grounds its answers in a curated knowledge base (RAG), runs red-flag and hallucination safety checks, and can hand a structured summary to a doctor. Stack: FastAPI, Next.js, PostgreSQL with pgvector, Docker, Prometheus and OpenTelemetry. Status per the repo: MVP ready. Clinical reviewer sign-off and a real-clinic pilot are listed as next steps and are not done.",
    tech: ["ReAct Agent", "RAG", "pgvector", "FastAPI", "Next.js", "PostgreSQL", "Docker", "Prometheus", "OpenTelemetry"],
    category: "Agentic AI",
    icon: Bot,
    github: "https://github.com/MOHAMEDMETAWEA/MedAgent",
    image: null,
    video: "/Med-Agent-Test.mp4",
    caseStudy: {
      problem: "Arabic-speaking patients need to triage symptoms in plain language and know how serious it is, instead of getting a generic 'see a doctor' answer.",
      solution: "Bilingual (Arabic and English) assistant that gives a severity level (Emergency, Urgent or Routine), the most likely possibilities in hedged language, what to do now and when to escalate, and can hand a structured clinical summary to a doctor.",
      how: "A ReAct agent with 14 clinical tools works in three phases (provisional differential, safety intake, grounded plan). Answers are grounded in a curated knowledge base with RAG, with red-flag and hallucination safety checks.",
      role: "Team lead on this DEPI team project. Built the first demo and explained the project and the experiment to the team, then everyone worked together on the same work.",
      status: "Early-stage MVP: clinical reviewer sign-off and a real-clinic pilot are not done yet."
    },
  },
  {
    id: 2,
    title: "AI Personal Assistant — Multi-Agent System",
    featured: true,
    isNew: true,
    description: "Multi-agent AI system built in n8n with central Orchestrator routing tasks across 9 specialized sub-agents (Calendar, Email, Search, Weather, Notes, Reminders, Social Media, Data Analysis, Web Automation). Supports voice (Groq Whisper) and image (Gemini) input through WhatsApp and Telegram. Integrates Google Calendar, Gmail and Sheets via OAuth2 and runs on free-tier APIs. A personal project built as a working prototype; the n8n workflow exports are in the repo and no usage figures are claimed. The monthly saving is an estimate of about $75 a month, against $0 now.",
    tech: ["n8n", "OpenRouter", "Groq", "Gemini", "Multi-Agent", "OAuth2"],
    category: "Agentic AI",
    icon: Bot,
    github: "https://github.com/MOHAMEDMETAWEA/My-n8n-Assistant",
    image: "/project-ai-assistant.png",
    caseStudy: {
      problem: "Everyday tasks (calendar, email, search, notes) are spread across many apps and need one command center in the messaging apps people already use.",
      solution: "A personal assistant on WhatsApp and Telegram that handles calendar, email, search, weather, notes, reminders, social posting, data work and web requests, with voice and image input.",
      how: "A central orchestrator with a Think Tool breaks each request into steps and routes it to one of 9 specialized sub-agents. Voice is transcribed with Groq Whisper and images are analyzed with Gemini."
    },
    schematic: { src: "https://raw.githubusercontent.com/MOHAMEDMETAWEA/My-n8n-Assistant/main/assets/n8n_workflow.png", caption: "n8n workflow snapshot from the project repo" },
  },
  {
    id: 3,
    title: "AI-Based Face Recognition Attendance System",
    featured: true,
    description: "Graduation project: a real-time face recognition attendance system with a liveness (anti-spoofing) check based on the open-source Silent-Face-Anti-Spoofing models. Flask web dashboard where admins register employees and view date-wise attendance logs, and employees are marked by webcam scan. Graduation prototype: a local Flask app with a pickle-file demo database. The project does not ship an evaluation script, so no accuracy figures are claimed here.",
    tech: ["Python", "OpenCV", "Flask", "CNN", "Liveness Detection"],
    category: "Computer Vision",
    icon: Eye,
    github: "https://github.com/MOHAMEDMETAWEA/Graduation-project-Face-attendance-system-face-recognition-based-on-AI-",
    get image() { return MEDIA["face.jpg"] },
    caption: "The project's real Flask app running locally: home, login and register pages (no camera in this capture).",
    caseStudy: {
      problem: "Attendance tracking needs to be automatic and hard to fake with a photo or a video.",
      solution: "Employees are marked present by a webcam scan. Admins register employees and view date-wise attendance logs on a web dashboard.",
      how: "Real-time face recognition in Python and OpenCV, with a liveness (anti-spoofing) check based on the open-source Silent-Face-Anti-Spoofing models. Flask serves the dashboard.",
      status: "Graduation project, working prototype with a pickle-file demo database."
    },
  },
  {
    id: 4,
    title: "Heart Disease Risk Prediction System",
    featured: false,
    description: "Machine learning web app that estimates coronary artery disease risk from 7 clinical parameters and gives risk scores with recommendations, for healthcare professionals. Personal Streamlit demo using logistic regression and random forest. A related LightGBM/XGBoost model with SHAP was built in the DEPI graduation team project. Student prototype, not a clinical tool: the notebooks report about 63% accuracy on a small 43-row test set.",
    tech: ["Python", "Machine Learning", "Streamlit", "Scikit-learn"],
    category: "Healthcare AI",
    icon: Heart,
    github: "https://github.com/MOHAMEDMETAWEA/HeartDisease-Predictor",
    get image() { return MEDIA["heart_result.jpg"] },
    get video() { return MEDIA["heart.mp4"] },
    get gallery() { return [MEDIA["heart_form.jpg"]] },
    caption: "The project's real Streamlit app running locally with its trained model (Low Risk result shown).",
  },
  {
    id: 5,
    title: "Multilabel Comment Toxicity Detection",
    featured: false,
    description: "Multi-label text classifier that flags six types of toxicity (toxic, severe toxic, obscene, threat, insult, identity hate) using a Bidirectional LSTM trained on the Jigsaw Toxic Comment dataset. Ships with a trained Keras model and a Gradio demo for scoring comments. Prototype built from a notebook plus the Gradio demo.",
    tech: ["Python", "TensorFlow", "Bidirectional LSTM", "NLP", "Gradio"],
    category: "NLP",
    icon: MessageSquare,
    github: "https://github.com/MOHAMEDMETAWEA/CommentToxicity_project",
    get image() { return MEDIA["tox_result1.jpg"] },
    get video() { return MEDIA["tox.mp4"] },
    get gallery() { return [MEDIA["tox_form.jpg"]] },
    caption: "The project's real Gradio app running locally with its trained toxicity.keras model.",
  },
  {
    id: 6,
    title: "Job-Resume Matching System",
    featured: false,
    description: "Flask web app where recruiters enter a job description, candidates upload resumes, and the system ranks resumes by similarity score using scikit-learn text matching.",
    tech: ["Python", "Flask", "Scikit-learn", "NLP", "Bootstrap"],
    category: "NLP",
    icon: FileText,
    github: "https://github.com/MOHAMEDMETAWEA/Building-a-Job-Description-and-Resume-Matching-System-With-Python-Using-Machine-Learning",
    get image() { return MEDIA["resume_result.jpg"] },
    get video() { return MEDIA["resume.mp4"] },
    get gallery() { return [MEDIA["resume_form.jpg"]] },
    caption: "The project's real Flask app running locally on its 12 sample resumes.",
  },
  {
    id: 7,
    title: "FashionGAN - Generative Fashion",
    featured: false,
    description: "A Generative Adversarial Network for creating synthetic fashion images. Personal deep learning project.",
    tech: ["Python", "TensorFlow", "GANs", "Deep Learning", "Computer Vision"],
    category: "Generative AI",
    icon: Sparkles,
    github: "https://github.com/MOHAMEDMETAWEA/FashionGAN-project",
    get image() { return MEDIA["gan.jpg"] },
    caption: "Real output from the project's training notebook: generated 4x4 grid and training loss.",
  },
  {
    id: 8,
    title: "Deep Audio Classification",
    featured: false,
    description: "A deep learning system for classifying audio files into different categories. Personal deep learning project.",
    tech: ["Python", "TensorFlow", "CNN", "Audio Processing"],
    category: "Deep Learning",
    icon: Music,
    github: "https://github.com/MOHAMEDMETAWEA/DeepAudioClassification_Project",
    get image() { return MEDIA["audio.jpg"] },
    caption: "Real project output: the exported results.csv from the forest-recording inference run (100 recordings).",
  },
  {
    id: 9,
    title: "Potato Disease Classification",
    featured: false,
    description: "CNN image classifier for potato plant diseases, trained on the PlantVillage potato images, with a FastAPI model server and web and mobile client apps (React, React Native).",
    tech: ["Python", "TensorFlow", "CNN", "FastAPI", "React"],
    category: "Computer Vision",
    icon: Leaf,
    github: "https://github.com/MOHAMEDMETAWEA/Potato-Disease-Classification-Using-CNN",
    get image() { return MEDIA["potato_result1.jpg"] },
    get video() { return MEDIA["potato.mp4"] },
    caption: "The project's real Streamlit app running locally with the trained CNN on a sample leaf image.",
  },
  {
    id: 10,
    title: "Iris Detection System",
    featured: false,
    description: "Eye and iris tracking project: captures and annotates webcam images, augments the data, and trains a ResNet50V2-based CNN to predict iris position, with a real-time webcam demo.",
    tech: ["Python", "TensorFlow", "OpenCV", "ResNet50V2", "Data Augmentation"],
    category: "Computer Vision",
    icon: Aperture,
    github: "https://github.com/MOHAMEDMETAWEA/IrisDetection-project",
    get image() { return MEDIA["iris.jpg"] },
    get video() { return MEDIA["iris.mp4"] },
    caption: "Notebook outputs, not a live run: labelled samples, training loss and test predictions (dots mark the points). Model weights are not in the repo.",
  },
  {
    id: 11,
    title: "Deep CNN Emotion Recognition",
    featured: false,
    description: "Facial emotion recognition using a deep convolutional neural network.",
    tech: ["Python", "Keras", "CNN", "OpenCV"],
    category: "Computer Vision",
    icon: Activity,
    github: "https://github.com/MOHAMEDMETAWEA/Deep-CNN-emotion-recognition",
    get image() { return MEDIA["emo.jpg"] },
    get video() { return MEDIA["emotion.mp4"] },
    caption: "Real run of the saved model on dataset sample images (happy vs sad only, not a general emotion detector). Notebook test accuracy: 93.3% on 15 images.",
  },
  {
    id: 12,
    title: "Healthcare Predictive Analytics",
    featured: false,
    description: "DEPI team project: a machine learning system for predicting patient health risks from healthcare data, with exploratory analysis, model development and a Streamlit app.",
    tech: ["Python", "Scikit-learn", "Pandas", "Streamlit", "Healthcare Analytics"],
    category: "Healthcare AI",
    icon: Activity,
    github: "https://github.com/MOHAMEDMETAWEA/Depi_Graduation_project",
    get image() { return MEDIA["health.jpg"] },
    caption: "Real output from the project's EDA notebook: class and feature distributions.",
  },
  {
    id: 13,
    title: "FastAPI Projects Collection",
    featured: false,
    description: "A learning collection of FastAPI projects and experiments: path and query parameters, validation, clean architecture, CQRS, dependency injection, Docker, React/Next.js/Vue integrations and small AI agent demos.",
    tech: ["Python", "FastAPI", "Docker", "Supabase", "React"],
    category: "Backend",
    icon: Server,
    github: "https://github.com/MOHAMEDMETAWEA/Fast_Api",
    get image() { return MEDIA["fa_exec.jpg"] },
    get video() { return MEDIA["fa.mp4"] },
    get gallery() { return [MEDIA["fa_docs.jpg"]] },
    caption: "The collection's FastAPI books app running locally: Swagger docs and a live request.",
  },
  {
    id: 14,
    title: "Deep Learning Book RAG",
    featured: false,
    description: "RAG question-answering system over the Deep Learning book (Goodfellow, Bengio, Courville): hybrid search (70% vector, 30% keyword), query expansion, reranking, chapter filtering and saved chat history. FastAPI backend, PostgreSQL with pgvector, Streamlit UI.",
    tech: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Streamlit", "RAG", "Sentence Transformers"],
    category: "Generative AI",
    icon: BookOpen,
    github: "https://github.com/MOHAMEDMETAWEA/Deep-Learning-Book_RAG",
    image: null,
    video: "/RAG_DeepLearningBook.mp4",
  },
  {
    id: 15,
    title: "Prompt Engineering",
    featured: false,
    description: "Hands-on notebooks for prompt engineering, LangChain and instruction-tuned LLM workflows, used for learning and prototyping.",
    tech: ["Python", "OpenAI API", "LangChain", "Prompt Engineering"],
    category: "Generative AI",
    icon: Lightbulb,
    github: "https://github.com/MOHAMEDMETAWEA/Prompt-Engineering",
    get image() { return MEDIA["prompt.jpg"] },
    caption: "Real prompt and model response from the project's notebook.",
  },
  {
    id: 16,
    title: "DEPI Generative & Agentic AI Projects",
    featured: false,
    description: "Collection of projects completed during the DEPI Generative AI Professional program. Labs and projects on LLMs, RAG and autonomous agents.",
    tech: ["Python", "LangChain", "OpenAI", "RAG", "Multi-Agent Systems", "LLMs"],
    category: "Generative AI",
    icon: Rocket,
    github: "https://github.com/MOHAMEDMETAWEA/DEPI_GENERATIVE---AGENTIC-AI-Professional_Laps-projects",
    get image() { return MEDIA["depi.jpg"] },
    caption: "Real output from a DEPI course lab notebook (CNN digit classifier).",
  },
  {
    id: 20,
    title: "Arabic OCR with Fine-tuned Vision-Language Models",
    featured: false,
    description: "Learning project from a course: working through the open-source fine-tuning of a vision-language model for Arabic document OCR (checkpoints, scripts and evaluation notebooks). Based on the public arabic-legal-documents-ocr model; the model is not my own and no results are claimed.",
    tech: ["Python", "Vision-Language Models", "Fine-tuning", "Arabic OCR"],
    category: "Computer Vision",
    icon: Eye,
    github: "https://github.com/MOHAMEDMETAWEA/Finetune-VLMs-for-Complex-Arabic-OCR",
    image: null,
  },
]

const certifications = [
  // ═══════ Flagship Professional Certificates ═══════
  {
    title: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Rigorous 14-course professional certificate covering machine learning, deep learning, neural networks, generative AI, LLMs, transformers, and AI agents with hands-on model deployment.",
    icon: Award,
    certificateUrl: "/cert-ibm-ai-engineering-pro.pdf",
    verifyUrl: "https://coursera.org/verify/professional-cert/MW0S92MWY4XF"
  },
  {
    title: "Generative AI Professional Program",
    issuer: "DEPI",
    period: "Nov 2025 - Jun 2026",
    description: "Industry-focused program covering LLMs, RAG systems, agentic AI, prompt engineering, and end-to-end production deployment of generative AI applications.",
    icon: Brain,
    certificateUrl: "/generative-ai-applications-specialist.png",
    verifyUrl: null
  },
  {
    title: "Machine Learning Specialization",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "3-course specialization by Andrew Ng covering supervised learning, unsupervised learning, recommender systems, and reinforcement learning with hands-on model building.",
    icon: Brain,
    certificateUrl: "/Coursera K2UKWZ4APRL6.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/K2UKWZ4APRL6"
  },
  {
    title: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "9-course specialization covering the OpenAI suite, LangChain, RAG, vector databases, AI agents, and the Model Context Protocol (MCP).",
    icon: Bot,
    certificateUrl: "/Coursera KA9W2QX9ME4U.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/KA9W2QX9ME4U"
  },
  {
    title: "AWS AI Practitioner",
    issuer: "Amazon Web Services",
    period: "2025",
    description: "Foundational certification validating knowledge of AWS AI/ML services, responsible AI, and model selection best practices on the AWS cloud platform.",
    icon: Cloud,
    certificateUrl: "/AWS_AIPractitionerCertificate.png",
    verifyUrl: null
  },

  // ═══════ Deep Learning Specialization - DeepLearning.AI ═══════
  {
    title: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "Jun 2026",
    description: "5-course specialization by Andrew Ng covering the foundations of deep learning: neural networks, hyperparameter tuning and optimization, ML strategy, convolutional networks for computer vision, and sequence models (RNNs, LSTMs, Transformers) that power modern LLMs.",
    icon: Cpu,
    certificateUrl: "/Coursera NANC9WTEWYDL.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/NANC9WTEWYDL"
  },
  {
    title: "Neural Networks and Deep Learning",
    issuer: "DeepLearning.AI / Coursera",
    period: "2025",
    description: "Foundational deep learning course covering neural network architecture, forward and backpropagation, and vectorized implementation from scratch.",
    icon: Cpu,
    certificateUrl: "/Coursera CTGWDS950MKC.pdf",
    verifyUrl: "https://coursera.org/verify/CTGWDS950MKC"
  },
  {
    title: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization & Optimization",
    issuer: "DeepLearning.AI / Coursera",
    period: "2025",
    description: "Advanced techniques for tuning, regularizing, and optimizing deep neural networks, including initialization, batch normalization, and Adam optimization.",
    icon: Gauge,
    certificateUrl: "/Coursera Z7KTIV7G08FZ.pdf",
    verifyUrl: "https://coursera.org/verify/Z7KTIV7G08FZ"
  },
  {
    title: "Structuring Machine Learning Projects",
    issuer: "DeepLearning.AI / Coursera",
    period: "2025",
    description: "Strategic course on building production ML systems - train/dev/test splits, error analysis, data distribution mismatch, and end-to-end learning workflows.",
    icon: Workflow,
    certificateUrl: "/Coursera S5DD3AFNRB3L.pdf",
    verifyUrl: "https://coursera.org/verify/S5DD3AFNRB3L"
  },
  {
    title: "Convolutional Neural Networks",
    issuer: "DeepLearning.AI / Coursera",
    period: "2025",
    description: "Hands-on CNN course covering visual recognition, residual networks, object detection, face recognition, and neural style transfer for computer vision.",
    icon: Eye,
    certificateUrl: "/Coursera YUJETL39JUMZ.pdf",
    verifyUrl: "https://coursera.org/verify/YUJETL39JUMZ"
  },
  {
    title: "Sequence Models",
    issuer: "DeepLearning.AI / Coursera",
    period: "2025",
    description: "Deep learning for sequential data - RNNs, GRUs, LSTMs, attention mechanisms, and the Transformer architecture that powers modern LLMs.",
    icon: Layers,
    certificateUrl: "/Coursera HHEB3VS9FIJC.pdf",
    verifyUrl: "https://coursera.org/verify/HHEB3VS9FIJC"
  },

  // ═══════ IBM Generative AI & Deep Learning Courses ═══════
  {
    title: "Machine Learning with Python",
    issuer: "IBM / Coursera",
    period: "Apr 2026",
    description: "Comprehensive course covering supervised and unsupervised machine learning algorithms, classification, regression, and clustering using Python and Scikit-learn.",
    icon: Brain,
    certificateUrl: "/cert-machine-learning-python-ibm.pdf",
    verifyUrl: "https://coursera.org/verify/U79HGNZL84DQ"
  },
  {
    title: "Introduction to Deep Learning & Neural Networks with Keras",
    issuer: "IBM / Coursera",
    period: "Apr 2026",
    description: "Foundational course on deep learning concepts, neural network architectures, and building trainable models using the Keras API.",
    icon: Brain,
    certificateUrl: "/cert-intro-dl-neural-networks-keras.pdf",
    verifyUrl: "https://coursera.org/verify/9IA9AJ2BHUDQ"
  },
  {
    title: "Introduction to Neural Networks and PyTorch",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Hands-on course covering neural network fundamentals and practical model implementation using the PyTorch framework for AI research.",
    icon: Cpu,
    certificateUrl: "/cert-intro-neural-networks-pytorch.pdf",
    verifyUrl: "https://coursera.org/verify/ORVGWOJ5SF3V"
  },
  {
    title: "Deep Learning with PyTorch",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced deep learning techniques and production-grade model building using PyTorch, including custom datasets and transfer learning workflows.",
    icon: Cpu,
    certificateUrl: "/cert-dl-pytorch.pdf",
    verifyUrl: "https://coursera.org/verify/VOBNR11IEJFP"
  },
  {
    title: "Deep Learning with Keras and TensorFlow",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Comprehensive course on building and training deep learning models using the Keras and TensorFlow frameworks for scalable AI systems.",
    icon: Brain,
    certificateUrl: "/cert-dl-keras-tensorflow.pdf",
    verifyUrl: "https://coursera.org/verify/J3AG39R9KN19"
  },
  {
    title: "AI Capstone Project with Deep Learning",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Capstone project applying deep learning skills end-to-end to solve a real-world AI challenge, from data pipeline to trained and evaluated model.",
    icon: Rocket,
    certificateUrl: "/cert-ai-capstone-deep-learning.pdf",
    verifyUrl: "https://coursera.org/verify/6XEL75XUDVWO"
  },
  {
    title: "Generative AI Foundational Models for NLP & Language Understanding",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Course on foundational generative AI models for natural language processing, language representation, and transformer-based understanding.",
    icon: MessageSquare,
    certificateUrl: "/cert-gen-ai-foundational-models-nlp.pdf",
    verifyUrl: "https://coursera.org/verify/UHDL3UISTU3A"
  },
  {
    title: "Generative AI Language Modeling with Transformers",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced course on generative AI language modeling techniques using transformer architectures for text generation and understanding.",
    icon: Sparkles,
    certificateUrl: "/cert-gen-ai-language-modeling-transformers.pdf",
    verifyUrl: "https://coursera.org/verify/VCAE9IAGFC4Y"
  },
  {
    title: "Generative AI and LLMs: Architecture and Data Preparation",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "In-depth course on large language model architectures, training data pipelines, and generative AI system design for production.",
    icon: Layers,
    certificateUrl: "/cert-gen-ai-llms-architecture.pdf",
    verifyUrl: "https://coursera.org/verify/GGP8IG8M8RQ2"
  },
  {
    title: "Generative AI Engineering and Fine-Tuning Transformers",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Practical course on engineering generative AI solutions and fine-tuning transformer models for domain-specific applications.",
    icon: Cog,
    certificateUrl: "/cert-gen-ai-engineering-transformers.pdf",
    verifyUrl: "https://coursera.org/verify/I74ORD2QWJNB"
  },
  {
    title: "Generative AI Advanced Fine-Tuning for LLMs",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced techniques for fine-tuning large language models, including Parameter-Efficient Fine-Tuning (PEFT), LoRA, and RLHF methods.",
    icon: TrendingUp,
    certificateUrl: "/cert-gen-ai-fine-tuning-llms.pdf",
    verifyUrl: "https://coursera.org/verify/G6BGF0RXM8UZ"
  },
  {
    title: "Fundamentals of AI Agents Using RAG and LangChain",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Course on building autonomous AI agents using Retrieval-Augmented Generation pipelines and the LangChain framework for tool-using LLMs.",
    icon: Bot,
    certificateUrl: "/cert-ai-agents-rag-langchain.pdf",
    verifyUrl: "https://coursera.org/verify/RWIMWPQSJ2YL"
  },
  {
    title: "Project: Generative AI Applications with RAG and LangChain",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Hands-on capstone building a production generative AI application using a complete RAG pipeline and LangChain orchestration.",
    icon: Rocket,
    certificateUrl: "/cert-gen-ai-rag-langchain-project.pdf",
    verifyUrl: "https://coursera.org/verify/05ZHA5PO3OJ4"
  },

  // ═══════ Andrew Ng ML Specialization Courses ═══════
  {
    title: "Advanced Learning Algorithms",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "Course covering neural networks, decision trees, and best practices for building, training, and tuning machine learning models.",
    icon: TrendingUp,
    certificateUrl: "/Coursera 7KHL0EX5HTK6.pdf",
    verifyUrl: "https://coursera.org/verify/7KHL0EX5HTK6"
  },
  {
    title: "Unsupervised Learning, Recommenders & Reinforcement Learning",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "Advanced ML course covering clustering, anomaly detection, recommender systems, and reinforcement learning techniques.",
    icon: TrendingUp,
    certificateUrl: "/Coursera VTHCGLVU4BQP.pdf",
    verifyUrl: "https://coursera.org/verify/VTHCGLVU4BQP"
  },

  // ═══════ Scrimba AI Engineering Specialization Courses ═══════
  {
    title: "Learn AI Agents",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Comprehensive course on designing and building autonomous AI agents with modern frameworks, tool use, and multi-step reasoning.",
    icon: Bot,
    certificateUrl: "/Coursera 9LXRFGOHE9Y8.pdf",
    verifyUrl: "https://coursera.org/verify/9LXRFGOHE9Y8"
  },
  {
    title: "Build AI Apps with LangChain.js",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Practical course on building production AI applications using the LangChain.js framework for chaining LLMs, tools, and memory.",
    icon: Code,
    certificateUrl: "/Coursera GQ84048LIJG7.pdf",
    verifyUrl: "https://coursera.org/verify/GQ84048LIJG7"
  },
  {
    title: "Learn OpenAI's Assistant API",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Hands-on training with OpenAI's Assistant API for building intelligent conversational agents with function calling and code execution.",
    icon: MessageSquare,
    certificateUrl: "/Coursera RWD0Q1ORABUQ.pdf",
    verifyUrl: "https://coursera.org/verify/RWD0Q1ORABUQ"
  },
  {
    title: "Intro to DALL.E and GPT Vision",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Course covering DALL.E image generation and GPT Vision for building multimodal AI applications that understand images and text.",
    icon: Eye,
    certificateUrl: "/Coursera 9CJFM7RPO753.pdf",
    verifyUrl: "https://coursera.org/verify/9CJFM7RPO753"
  },
  {
    title: "Intro to Model Context Protocol (MCP)",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Introduction to the Model Context Protocol for securely connecting AI models with external tools, data sources, and services.",
    icon: Cpu,
    certificateUrl: "/Coursera AXMGLBYIMYJF.pdf",
    verifyUrl: "https://coursera.org/verify/AXMGLBYIMYJF"
  },
  {
    title: "RAG with Embeddings & Vector Databases",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Comprehensive course on Retrieval-Augmented Generation, embeddings, and vector databases for building accurate, knowledge-grounded AI.",
    icon: Database,
    certificateUrl: "/Coursera D6ZYH0HP6SM3.pdf",
    verifyUrl: "https://coursera.org/verify/D6ZYH0HP6SM3"
  },
  {
    title: "Intro to AI Engineering",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Foundational course introducing AI engineering concepts, the modern toolchain, and best practices for building AI-powered applications.",
    icon: Rocket,
    certificateUrl: "/Coursera 29TTEDKUJRP1.pdf",
    verifyUrl: "https://coursera.org/verify/29TTEDKUJRP1"
  },
  {
    title: "Open-source AI Models",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Course covering open-source AI models - selection, deployment, and integration into production applications as cost-effective alternatives.",
    icon: Code,
    certificateUrl: "/Coursera AWWBPIHIVH5S.pdf",
    verifyUrl: "https://coursera.org/verify/AWWBPIHIVH5S"
  },
  {
    title: "Deploy AI Apps with Cloudflare",
    issuer: "Scrimba / Coursera",
    period: "Mar 2025",
    description: "Practical course on deploying AI applications using Cloudflare's edge computing platform and serverless functions for low-latency inference.",
    icon: Cloud,
    certificateUrl: "/Coursera PTC1WJO0Y35E.pdf",
    verifyUrl: "https://coursera.org/verify/PTC1WJO0Y35E"
  },
  {
    title: "AI Workflow: Business Priorities & Data Ingestion",
    issuer: "IBM / Coursera",
    period: "Mar 2025",
    description: "Enterprise-focused course on AI workflows, business alignment, and data ingestion strategies for delivering impactful AI projects.",
    icon: Workflow,
    certificateUrl: "/Coursera 7EZ36W89PBT4.pdf",
    verifyUrl: "https://coursera.org/verify/7EZ36W89PBT4"
  },

  // ═══════ Additional Specialized AI Credentials ═══════
  {
    title: "Multimodal GenAI & RAG Applications",
    issuer: "DeepLearning.AI",
    period: "2025",
    description: "Advanced course on building multimodal generative AI applications that combine text, image, and audio with RAG architectures.",
    icon: Layers,
    certificateUrl: "/Multimodal_GenAI_RAG_Apps.pdf",
    verifyUrl: null
  },
  {
    title: "Post-Training LLMs: Fine-Tuning & RLHF",
    issuer: "DeepLearning.AI",
    period: "2025",
    description: "Advanced techniques for post-training large language models, including supervised fine-tuning and reinforcement learning from human feedback.",
    icon: Cpu,
    certificateUrl: "/generative-ai-advanced-fine-tuning-for-llms.png",
    verifyUrl: null
  },

  // ═══════ Government & Industry AI Programs ═══════
  {
    title: "IBM Data Science Professional Certificate",
    issuer: "DEPI / Ministry of Communications & IT",
    period: "Nov 2024 - May 2025",
    description: "Government-sponsored data scientist track through the Digital Egypt Pioneers Initiative (DEPI), covering data analysis, machine learning, and data engineering through hands-on projects and real-world case studies.",
    icon: TrendingUp,
    certificateUrl: "/Screenshot 2025-10-24 232504.png",
    verifyUrl: null
  },
  {
    title: "Machine Learning for Data Analysis",
    issuer: "Digital Egypt Pioneers Initiative (DEPI)",
    period: "Oct 2025 - Dec 2025",
    description: "Intensive government program (90 technical hours + 30 freelancing hours) covering machine learning for data analysis, completed with a final score of 97%.",
    icon: TrendingUp,
    certificateUrl: "/Mohamed Mostafa Abdelsattar Metawea.pdf",
    verifyUrl: null
  },
  {
    title: "AI Training Program",
    issuer: "National Telecommunication Institute (NTI)",
    period: "Oct 2025 - Jan 2026",
    description: "Intensive government AI training program covering machine learning, deep learning, and practical AI system implementation for national tech development.",
    icon: Cpu,
    certificateUrl: null,
    verifyUrl: null
  },
  {
    title: "Orange AI Level 1 Certification",
    issuer: "Orange Digital Center",
    period: "Nov 2024",
    description: "AI fundamentals certification (24 hours) covering core machine learning concepts, model building, and practical AI applications from Orange's flagship digital skills program, completed with a 96% score.",
    icon: Sparkles,
    certificateUrl: "/Screenshot 2025-11-07 061857.png",
    verifyUrl: null
  },
  {
    title: "AI & Machine Learning Bootcamp",
    issuer: "Sprints × Microsoft Summer Camp",
    period: "2025",
    description: "40-hour intensive bootcamp in partnership with Microsoft covering artificial intelligence and machine learning fundamentals, model building, and applied AI development.",
    icon: Brain,
    certificateUrl: "/Screenshot 2025-11-07 061821.png",
    verifyUrl: null
  }
]


function ThemeToggle() {
  const [light, setLight] = useState(false)
  useEffect(() => {
    setLight(document.documentElement.getAttribute('data-theme') === 'light')
  }, [])
  const toggle = () => {
    const next = !light
    setLight(next)
    if (next) document.documentElement.setAttribute('data-theme', 'light')
    else document.documentElement.removeAttribute('data-theme')
    try { localStorage.setItem('theme', next ? 'light' : 'dark') } catch (e) {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-pressed={light}
      className="theme-toggle inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/40 text-emerald-500 transition-colors hover:bg-emerald-500/10"
    >
      {light ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}

// Language colors for GitHub stats
const languageColors: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#2B7489',
  JavaScript: '#F1E05A',
  Jupyter: '#DA5B0B',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Shell: '#89E051',
  Dockerfile: '#384D54',
}

// ─── AI Chatbot Responses ────────────────────────────────────────────

const aiResponses: Record<string, string> = {
  "hello": "Hello! 👋 I'm Mohamed's AI Assistant. I can help you learn about his skills, projects, and experience. What would you like to know?",
  "hi": "Hi there! 👋 I'm Mohamed's AI Personal Assistant demo. Ask me about his projects, skills, or experience!",
  "skills": "Mohamed's top skills include:\n• Python, TensorFlow, Keras\n• LangChain, LangGraph, RAG with FAISS, AI Agents\n• GPT-4o and other LLM APIs\n• Computer Vision (OpenCV, CNNs, YOLO)\n• NLP (Transformers, text classification)\n• MLOps (Docker, FastAPI, MLflow)\n• n8n Workflow Automation",
  "projects": "Mohamed has many projects including:\n🍽️ Restaurant n8n AI Agent — Complete System\n✨ Dream AI Analyses — Data-Driven Insights\n🏥 MedAgent — Clinical triage assistant (DEPI team project)\n🤖 AI Personal Assistant — 9 sub-agents\n👁️ Face Recognition Attendance System\n❤️ Heart Disease Predictor\n🧠 And many more in GenAI & CV!",
  "restaurant": "The Restaurant n8n AI Agent is a complete management system that handles ordering, order tracking, loyalty points and admin reports using n8n and Supabase. Customers and admins use it through a Telegram bot!",
  "dream ai": "Dream AI Analyses is a project exploring data-driven insights through generative AI applications. It showcases the integration of NLP and Machine Learning for comprehensive data analysis.",
  "experience": "Mohamed interned at Cellula Technologies (Feb-Mar 2025) as a Machine Learning Intern, where he deployed 3 ML models as REST APIs using Flask and Docker, and developed predictive maintenance systems.",
  "contact": "You can reach Mohamed at:\n📧 mohamedmostafametawea@gmail.com\n📱 +20 105 548 5561\n🔗 LinkedIn: mohamed-mostafa-metawea\n💻 GitHub: MOHAMEDMETAWEA",
  "education": "Mohamed holds a B.Sc. in Communication & Electronics Engineering from October 6 University (2020-2025) with a GPA of 3.44/4.0, specializing in AI & ML.",
  "medagent": "MedAgent is a bilingual (Arabic/English) clinical triage assistant built in the DEPI program as a team project. It uses a ReAct agent with 14 clinical tools, RAG over a curated knowledge base, safety checks, and Prometheus/OpenTelemetry observability. Early-stage MVP; real-clinic pilot not done yet.",
  "assistant": "The AI Personal Assistant is a multi-agent system with a central Orchestrator routing tasks across 9 sub-agents: Calendar, Email, Search, Weather, Notes, Reminders, Social Media, Data Analysis, and Web Automation. It supports WhatsApp & Telegram with voice/image processing! Working prototype.",
  "certifications": "Mohamed's certifications include:\n🎓 IBM AI Engineering Professional Certificate\n🎓 Deep Learning Specialization (DeepLearning.AI)\n🎓 AI Engineering Specialization (Scrimba/Coursera)\n🎓 ML Specialization (Stanford/DeepLearning.AI)\n🎓 AWS AI Practitioner\n🎓 Generative AI Professional (DEPI)\n🎓 Machine Learning for Data Analysis (DEPI, 97%)\n🎓 AI & Machine Learning Bootcamp (Sprints × Microsoft)\n🎓 12 IBM Generative AI & Deep Learning courses\nAnd many more!",
}

function getAIResponse(input: string): string {
  const lower = input.toLowerCase().trim()
  
  for (const [key, response] of Object.entries(aiResponses)) {
    if (lower.includes(key)) return response
  }
  
  if (lower.includes("who") || lower.includes("about")) {
    return "Mohamed is an AI Engineer specializing in Generative AI & Agentic Systems. He builds intelligent multi-agent systems, computer vision solutions, and NLP applications. Ask me about his 'skills', 'projects', or 'experience'!"
  }
  
  if (lower.includes("hire") || lower.includes("work") || lower.includes("job")) {
    return "Mohamed is actively looking for opportunities in AI Engineering! He's open to roles in Generative AI, Agentic Systems, MLOps, and AI Research. Reach out via email at mohamedmostafametawea@gmail.com 🚀"
  }
  
  return "I can tell you about Mohamed's skills, projects, experience, education, certifications, or contact info. Try asking about any of these! 💡"
}

// ─── AI Chatbot Component ────────────────────────────────────────────

function AIChatbot() {
  const [messages, setMessages] = useState<{role: 'user' | 'ai'; text: string}[]>([
    { role: 'ai', text: "👋 Hi! I'm Mohamed's AI Assistant. Ask me about his skills, projects, or experience!" }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = useCallback(() => {
    if (!input.trim()) return
    
    const userMessage = input.trim()
    setMessages(prev => [...prev, { role: 'user', text: userMessage }])
    setInput('')
    setIsTyping(true)

    // Simulate typing delay
    setTimeout(() => {
      const response = getAIResponse(userMessage)
      setMessages(prev => [...prev, { role: 'ai', text: response }])
      setIsTyping(false)
    }, 600 + Math.random() * 800)
  }, [input])

  const suggestions = ["Skills", "Projects", "Experience", "Contact"]

  return (
    <>
      {/* Floating Chat Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close AI Personal Assistant" : "Open AI Personal Assistant"}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center"
        whileHover={{ scale: 1.1, boxShadow: "0 8px 30px rgba(16,185,129,0.5)" }}
        whileTap={{ scale: 0.95 }}
        animate={isOpen ? { rotate: 0 } : { rotate: 0 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Pulse ring */}
        {!isOpen && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-emerald-400"
            animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as const }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-48px)] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-900/20 border border-slate-200/60 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">AI Personal Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
                    <span className="text-emerald-100 text-xs">Online • Demo Mode</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="h-[320px] overflow-y-auto p-4 space-y-3 scroll-smooth">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-br-md'
                      : 'bg-slate-100 text-slate-700 rounded-bl-md'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-slate-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                    <motion.div className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                    <motion.div className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} />
                    <motion.div className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            <div className="px-4 pb-2">
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <motion.button
                    key={s}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setInput(s)
                      setTimeout(() => {
                        setMessages(prev => [...prev, { role: 'user', text: s }])
                        setIsTyping(true)
                        setTimeout(() => {
                          setMessages(prev => [...prev, { role: 'ai', text: getAIResponse(s) }])
                          setIsTyping(false)
                        }, 600 + Math.random() * 800)
                      }, 50)
                      setInput('')
                    }}
                    className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium hover:bg-emerald-100 transition-colors border border-emerald-200/50"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="px-4 pb-4 pt-2">
              <div className="flex items-center gap-2 bg-slate-50 rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                <Terminal className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none py-1.5"
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="p-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// ─── Animated Section Wrapper ────────────────────────────────────────

function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] as const }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─── Scroll Progress Indicator ───────────────────────────────────────

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 origin-left z-[60]"
      style={{ scaleX }}
    />
  )
}

// ─── Back to Top Button ──────────────────────────────────────────────

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 500)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          aria-label="Back to top"
          whileHover={{ scale: 1.1, boxShadow: "0 8px 25px rgba(16,185,129,0.4)" }}
          whileTap={{ scale: 0.9 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 shadow-lg flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

// ─── GitHub Stats Component ──────────────────────────────────────────

function GitHubStats() {
  const [stats, setStats] = useState<{
    totalRepos: number
    totalStars: number
    totalForks: number
    followers: number
    languages: { name: string; count: number }[]
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const GH_USER = 'MOHAMEDMETAWEA'
    const headers = { 'Accept': 'application/vnd.github.v3+json' }
    Promise.all([
      fetch(`https://api.github.com/users/${GH_USER}`, { headers }).then(r => r.ok ? r.json() : Promise.reject()),
      fetch(`https://api.github.com/users/${GH_USER}/repos?sort=updated&per_page=100`, { headers }).then(r => r.ok ? r.json() : Promise.reject())
    ])
      .then(([user, userRepos]) => {
        const languageStats: Record<string, number> = {}
        let totalStars = 0
        let totalForks = 0
        userRepos.forEach((repo: { language?: string | null; stargazers_count?: number; forks_count?: number }) => {
          if (repo.language) {
            languageStats[repo.language] = (languageStats[repo.language] || 0) + 1
          }
          totalStars += repo.stargazers_count || 0
          totalForks += repo.forks_count || 0
        })
        const sortedLanguages = Object.entries(languageStats)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 8)
          .map(([name, count]) => ({ name, count: count as number }))
        setStats({
          totalRepos: user.public_repos ?? 0,
          totalStars,
          totalForks,
          followers: user.followers ?? 0,
          languages: sortedLanguages
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white/5 rounded-xl p-4 animate-pulse">
            <div className="h-8 w-16 bg-white/10 rounded mb-2"></div>
            <div className="h-4 w-24 bg-white/10 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const statItems = [
    { icon: GitBranch, value: `${stats.totalRepos}+`, label: "Repositories", gradient: "from-emerald-500/10 to-teal-500/10", border: "border-emerald-500/20", iconColor: "text-emerald-400" },
    { icon: Star, value: stats.totalStars, label: "Stars Earned", gradient: "from-amber-500/10 to-orange-500/10", border: "border-amber-500/20", iconColor: "text-amber-400" },
    { icon: GitFork, value: stats.totalForks, label: "Forks", gradient: "from-blue-500/10 to-indigo-500/10", border: "border-blue-500/20", iconColor: "text-blue-400" },
    { icon: Users, value: stats.followers, label: "Followers", gradient: "from-purple-500/10 to-pink-500/10", border: "border-purple-500/20", iconColor: "text-purple-400" },
  ]

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
    >
      {statItems.map((item, idx) => {
        const Icon = item.icon
        return (
          <motion.div 
            key={idx} 
            variants={scaleIn}
            whileHover={{ scale: 1.05, y: -3 }}
            className={`bg-gradient-to-br ${item.gradient} backdrop-blur-sm border ${item.border} rounded-xl p-4 text-center cursor-default`}
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <Icon className={`h-5 w-5 ${item.iconColor}`} />
              <span className="text-2xl font-bold text-white">{item.value}</span>
            </div>
            <p className="text-slate-400 text-sm">{item.label}</p>
          </motion.div>
        )
      })}

      {/* Language Distribution */}
      {stats.languages.length > 0 && (
        <motion.div variants={fadeInUp} className="col-span-2 md:col-span-4 mt-4">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <h4 className="text-white font-medium mb-3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              Top Languages
            </h4>
            <div className="flex flex-wrap gap-2">
              {stats.languages.map((lang) => (
                <motion.div 
                  key={lang.name}
                  whileHover={{ scale: 1.08 }}
                  className="flex items-center gap-2 bg-white/5 rounded-full px-3 py-1.5 hover:bg-white/10 transition-colors cursor-default"
                >
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: languageColors[lang.name] || '#8B8B8B' }}
                  />
                  <span className="text-white text-sm">{lang.name}</span>
                  <span className="text-slate-400 text-xs">{lang.count}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

// ─── Skills Visualization ────────────────────────────────────────────

function SkillBar({ name, data, index }: { name: string; data: { skills: string[]; icon: React.ComponentType<{ className?: string }> }; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const Icon = data.icon

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] as const }}
      whileHover={{ y: -6, boxShadow: "0 16px 40px -8px rgba(16,185,129,0.2)" }}
      className="bg-white rounded-xl p-5 shadow-lg border border-slate-100 hover:border-emerald-200 transition-all duration-300 cursor-default"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: 10, scale: 1.1 }}
            className="p-2 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg"
          >
            <Icon className="h-5 w-5 text-emerald-600" />
          </motion.div>
          <h3 className="font-semibold text-slate-900">{name}</h3>
        </div>
      </div>
      
      
      <div className="flex flex-wrap gap-1.5">
        {data.skills.map((skill, sIdx) => (
          <motion.div
            key={skill}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: index * 0.08 + 0.4 + sIdx * 0.04 }}
          >
            <Badge variant="secondary" className="bg-slate-50 text-slate-600 text-xs hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-default">
              {skill}
            </Badge>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Project Card ────────────────────────────────────────────────────

function DiagramCard({ steps, compact = false }: { steps: string[]; compact?: boolean }) {
  return (
    <div className="diagram-card relative w-full h-full flex flex-col justify-center px-4 py-4">
      <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <span className="diagram-node rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-center leading-tight">{s}</span>
            {i < steps.length - 1 && <ChevronRight className="diagram-arrow h-3.5 w-3.5 shrink-0" aria-hidden />}
          </React.Fragment>
        ))}
      </div>
      <span className="absolute bottom-1.5 right-2.5 text-[9px] uppercase tracking-wider diagram-label">Illustrative diagram, not a screenshot</span>
    </div>
  )
}

function ProjectCard({ project, isFeatured = false }: { project: typeof projects[0]; isFeatured?: boolean }) {
  const Icon = project.icon
  const [isOpen, setIsOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [cutSrc, setCutSrc] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [previewing, setPreviewing] = useState(false)
  const tapRef = useRef(false)
  useEffect(() => {
    if (!cutSrc) return
    const el = videoRef.current
    if (!el) return
    el.load()
    el.play().catch(() => {})
  }, [cutSrc])
  const hasVideo = Boolean((project as any).video)
  const hasDedicatedRepo = project.github !== personalInfo.github
  const cs = (project as any).caseStudy as Record<string, string> | undefined

  return (
    <>
      <TiltCard className="h-full">
        <motion.div
          variants={fadeInUp}
          whileHover={{ y: -8, boxShadow: "0 20px 40px -12px rgba(16,185,129,0.2)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
          className={`group relative overflow-hidden rounded-2xl h-full ${
            isFeatured 
              ? 'bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/30 border border-emerald-100/50' 
              : 'bg-white border border-slate-200'
          } shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer`}
          onClick={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setIsOpen(true)
            }
          }}
          role="button"
          tabIndex={0}
      >
        {/* Featured badge */}
        {isFeatured && (
          <div className="absolute top-3 right-3 z-10">
            <Badge className="bg-gradient-to-r from-amber-400 to-orange-400 text-white border-0 text-xs">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          </div>
        )}
        
        {/* New badge */}
        {project.isNew && (
          <div className="absolute top-3 left-3 z-10">
            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0 text-xs animate-pulse">
              New
            </Badge>
          </div>
        )}

        {/* Media preview if available */}
        {(project.image || hasVideo) && (
          <div
            className="h-48 overflow-hidden relative bg-slate-900 group"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPreviewing(true) }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPreviewing(false) }}
            onPointerDown={(e) => {
              if (e.pointerType !== 'mouse' && !previewing) {
                tapRef.current = true
                setPreviewing(true)
              }
            }}
            onClickCapture={(e) => {
              if (tapRef.current) { tapRef.current = false; e.stopPropagation(); e.preventDefault() }
            }}
          >
            {hasVideo ? (
              <>
                <img
                  src={project.image || posterFor((project as any).video)}
                  alt={`${project.title} preview`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-90"
                />
                {previewing && (
                  <video
                    src={(project as any).video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="none"
                    aria-label={`${project.title} video preview`}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-slate-900 flex items-center gap-1.5 shadow-lg group-hover:scale-105 transition-transform">
                    <Play className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                    <span>Watch Demo</span>
                  </div>
                </div>
              </>
            ) : (
              <motion.img 
                src={project.image || ''} 
                alt={project.title}
                loading="lazy"
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
          </div>
        )}
        
        <div className="p-5">
          <div className="flex items-start gap-3 mb-3">
            <motion.div 
              whileHover={{ rotate: 15, scale: 1.1 }}
              className={`p-2.5 rounded-xl transition-colors ${
              isFeatured 
                ? 'bg-emerald-100 group-hover:bg-emerald-200' 
                : 'bg-slate-100 group-hover:bg-emerald-100'
            }`}>
              <Icon className={`h-5 w-5 ${isFeatured ? 'text-emerald-600' : 'text-slate-600 group-hover:text-emerald-600'} transition-colors`} />
            </motion.div>
            <div className="flex-1 min-w-0">
              <h3 className={`font-semibold truncate ${isFeatured ? 'text-lg text-slate-900' : 'text-base text-slate-800 group-hover:text-emerald-600'} transition-colors`}>
                {project.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <Badge variant="outline" className="text-xs">
                  {project.category}
                </Badge>
                {hasVideo && (
                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0 text-[10px] py-0">
                    Video Demo
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <p className={`text-sm text-slate-600 mb-3 ${cs ? 'line-clamp-3' : 'line-clamp-2'}`}>
            {cs ? cs.solution : project.description}
          </p>
          {cs?.role && isFeatured && (
            <p className="text-xs text-slate-500 mb-3 line-clamp-2"><span className="font-semibold text-slate-700">Role: </span>{cs.role}</p>
          )}
          
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.tech.slice(0, 3).map((tech) => (
              <Badge key={tech} variant="secondary" className="text-xs bg-slate-50 text-slate-600">
                {tech}
              </Badge>
            ))}
            {project.tech.length > 3 && (
              <Badge variant="secondary" className="text-xs bg-slate-50 text-slate-500">
                +{project.tech.length - 3}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              {hasVideo ? (
                <Button 
                  variant="default" 
                  size="sm" 
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs h-8"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsOpen(true)
                  }}
                >
                  <Play className="h-3.5 w-3.5 mr-1 fill-white" />
                  Watch Demo
                </Button>
              ) : hasDedicatedRepo ? (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 h-8"
                  onClick={(e) => {
                    e.stopPropagation()
                    window.open(project.github, '_blank', 'noopener,noreferrer')
                  }}
                >
                  <Github className="h-4 w-4 mr-1.5" />
                  View Code
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 h-8"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsOpen(true)
                  }}
                >
                  View Details
                </Button>
              )}
            </motion.div>
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setIsOpen(true)
              }}
              aria-label={`Open details for ${project.title}`}
              className="flex items-center text-xs text-slate-400 rounded hover:text-emerald-600"
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span>Details</span>
              <ChevronRight className="h-3 w-3 ml-1" aria-hidden="true" />
            </motion.button>
          </div>
        </div>
        
        {/* Hover gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        
        {/* Shine effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none overflow-hidden">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-white/10 to-transparent rotate-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />
        </div>
        </motion.div>
      </TiltCard>

      {/* Project Modal */}
      <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) setPlaying(false) }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 text-slate-100 border-slate-800 [&_.text-slate-500]:text-slate-400 [&_.text-slate-700]:text-slate-300 [&_.text-slate-600]:text-slate-300 [&_[data-slot=badge].text-foreground]:text-slate-200 [&_[data-slot=badge].text-foreground]:border-slate-600">
          <DialogHeader>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Icon className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-xl">{project.title}</DialogTitle>
                <DialogDescription className="sr-only">{project.description}</DialogDescription>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">{project.category}</Badge>
                  {hasVideo && <Badge className="bg-emerald-100 text-emerald-700">Interactive Video Demo</Badge>}
                </div>
              </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* Media in modal: one video per project, newest session first */}
            {(project.image || hasVideo) && (
              <div>
                {(project as any).video3Label && (
                  <p className="text-sm font-medium text-slate-700 mb-2">{(project as any).video3Label}</p>
                )}
                <div className="rounded-xl overflow-hidden bg-black flex justify-center items-center relative border border-slate-800">
                  {hasVideo && (project as any).video3 ? (
                    <>
                      <video
                        ref={videoRef}
                        src={cutSrc ?? (project as any).video3}
                        poster={(project as any).video3Poster}
                        controls
                        playsInline
                        preload="none"
                        title={`${project.title} Full Demo Video`}
                        className="w-full max-h-80 aspect-video object-contain"
                      />
                      {!playing && (
                        <button
                          type="button"
                          onClick={() => { setPlaying(true); videoRef.current?.play().catch(() => {}) }}
                          className="absolute inset-0 flex items-center justify-center group cursor-pointer"
                          aria-label={`Play the newest ${project.title} session`}
                        >
                          <img
                            src={(project as any).video3Poster}
                            alt=""
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-contain"
                          />
                          <span className="relative rounded-full bg-emerald-600/95 text-white px-4 py-2 text-sm font-medium shadow-lg group-hover:bg-emerald-500">
                            ▶ Play newest session
                          </span>
                        </button>
                      )}
                    </>
                  ) : hasVideo ? (
                    <video
                      src={(project as any).video}
                      controls
                      autoPlay
                      loop
                      playsInline
                      preload="metadata"
                      title={`${project.title} Full Demo Video`}
                      className="w-full max-h-80 object-contain"
                    />
                  ) : (
                    <img
                      src={project.image || ''}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full max-h-80 object-cover"
                    />
                  )}
                </div>
                {(project as any).video3Caption && (
                  <p className="text-xs text-slate-500 mt-1">{(project as any).video3Caption}</p>
                )}
                {(project as any).video3 && (
                  <p className="text-xs text-slate-500 mt-1">
                    Same session in other cuts:{' '}
                    <button
                      type="button"
                      className="underline hover:text-emerald-600"
                      onClick={() => { setPlaying(true); setCutSrc('/ai-office-v17-1x1.mp4') }}
                    >
                      square (1:1)
                    </button>
                    {' · '}
                    <button
                      type="button"
                      className="underline hover:text-emerald-600"
                      onClick={() => { setPlaying(true); setCutSrc('/ai-office-v17-9x16.mp4') }}
                    >
                      vertical (9:16)
                    </button>
                  </p>
                )}
                {cutSrc && (
                  <p className="text-xs text-slate-500 mt-1">
                    Playing the {cutSrc.includes('1x1') ? 'square (1:1)' : 'vertical (9:16)'} cut ·{' '}
                    <button
                      type="button"
                      className="underline hover:text-emerald-600"
                      onClick={() => { setCutSrc(null); setPlaying(false) }}
                    >
                      back to the newest session
                    </button>
                  </p>
                )}
              </div>
            )}

            {((project as any).video2 || ((project as any).video3 && (project as any).video)) && (
              <details className="rounded-lg border border-slate-200 p-3">
                <summary className="text-sm font-medium text-slate-700 cursor-pointer">
                  Earlier recordings ({(project as any).video2 && (project as any).video3 ? "v1.6 and the first demo" : "the first demo"})
                </summary>
                <ul className="mt-2 space-y-2 text-xs text-slate-600">
                  {(project as any).video2 && (
                    <li>
                      <a className="underline" href={(project as any).video2} target="_blank" rel="noreferrer">Real-model session (v1.6)</a>
                      <p className="text-slate-500 mt-1">{(project as any).video2Caption}</p>
                    </li>
                  )}
                  {(project as any).video3 && (project as any).video && (
                    <li>
                      <a className="underline" href={(project as any).video} target="_blank" rel="noreferrer">First demo recording</a>
                    </li>
                  )}
                </ul>
              </details>
            )}
            {(project as any).caption && (
              <p className="text-xs text-slate-500 -mt-2">{(project as any).caption}</p>
            )}
            {((project as any).gallery as string[] | undefined)?.map((g) => (
              <img key={g} src={g} alt={`${project.title} screenshot`} loading="lazy" decoding="async" className="w-full max-h-80 object-contain rounded-xl border border-slate-200" />
            ))}
            {(project as any).schematic && (
              <div>
                <img src={(project as any).schematic.src} alt={`${project.title} workflow`} loading="lazy" decoding="async" className="w-full max-h-80 object-contain rounded-xl border border-slate-200 bg-white" />
                <p className="text-xs text-slate-500 mt-1">{(project as any).schematic.caption}</p>
              </div>
            )}
            {hasVideo && project.image && (
              <div>
                <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" decoding="async" className="w-full max-h-80 object-contain rounded-xl border border-slate-200" />
                <p className="text-xs text-slate-500 mt-1">Screenshot from the project repo</p>
              </div>
            )}
            {cs ? (
              <div className="space-y-3 text-slate-600 text-sm leading-relaxed">
                {([['The problem', cs.problem], ['What it does', cs.solution], ['How it works', cs.how], ['My role', cs.role], ['Status', cs.status]] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}><h4 className="font-semibold text-slate-900">{k}</h4><p>{v}</p></div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 text-base leading-relaxed">
                {project.description}
              </p>
            )}
            
            <div>
              <h4 className="font-medium text-slate-900 mb-2">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <Badge key={tech} className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button asChild className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                <a href={hasDedicatedRepo ? project.github : personalInfo.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4 mr-2" />
                  {hasDedicatedRepo ? 'View Code on GitHub' : 'View GitHub Profile'}
                  <ExternalLink className="h-3 w-3 ml-2" />
                </a>
              </Button>
              {(project as any).extraLink && (
                <Button asChild variant="outline" className="flex-1 border-emerald-600 text-emerald-700 hover:bg-emerald-50 bg-white">
                  <a href={(project as any).extraLink.url} target="_blank" rel="noopener noreferrer">
                    {(project as any).extraLink.label}
                    <ExternalLink className="h-3 w-3 ml-2" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

// ─── GitHub Repos Section ────────────────────────────────────────────

interface GitHubRepo {
  id: string
  title: string
  description: string
  github: string
  stars: number
  forks: number
  language: string | null
  topics: string[]
  updatedAt: string
  tech: string[]
  category: string
  icon: typeof Code
  featured: boolean
  image: null
  version: null
}

function GitHubRepos() {
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const GH_USER = 'MOHAMEDMETAWEA'
    fetch(`https://api.github.com/users/${GH_USER}/repos?sort=updated&per_page=30`, {
      headers: { 'Accept': 'application/vnd.github.v3+json' }
    })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then((repoList: {
        id: number
        name: string
        description: string | null
        html_url: string
        stargazers_count: number
        forks_count: number
        language: string | null
        topics: string[]
        pushed_at: string
      }[]) => {
        const transformed = repoList
          .filter(repo => !repo.name.startsWith('.'))
          .slice(0, 6)
          .map((repo) => ({
            id: `gh-${repo.id}`,
            title: repo.name.replace(/-/g, ' ').replace(/_/g, ' '),
            description: repo.description || 'No description available',
            github: repo.html_url,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            language: repo.language,
            topics: repo.topics || [],
            updatedAt: repo.pushed_at,
            tech: (repo.topics || []).slice(0, 4).length > 0 ? (repo.topics || []).slice(0, 4) : [repo.language || 'Code'],
            category: repo.language || 'Project',
            icon: (repo.topics || []).includes('n8n') ? Workflow : (repo.topics || []).includes('ai') ? Bot : Code,
            featured: false,
            image: null,
            version: null
          }))
        setRepos(transformed)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="bg-white rounded-xl p-5 animate-pulse border border-slate-200">
            <div className="h-5 w-32 bg-slate-100 rounded mb-3"></div>
            <div className="h-4 w-full bg-slate-100 rounded mb-2"></div>
            <div className="h-4 w-3/4 bg-slate-100 rounded mb-4"></div>
            <div className="flex gap-2 mb-4">
              <div className="h-5 w-16 bg-slate-100 rounded"></div>
              <div className="h-5 w-20 bg-slate-100 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <motion.div 
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {repos.map((repo) => {
        const Icon = repo.icon || Code
        return (
          <motion.div
            key={repo.id}
            variants={fadeInUp}
            whileHover={{ y: -5, boxShadow: "0 12px 30px -8px rgba(16,185,129,0.15)" }}
            className="group bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-center gap-3 mb-3">
              <motion.div 
                whileHover={{ rotate: 10 }}
                className="p-2 bg-slate-100 rounded-lg group-hover:bg-emerald-100 transition-colors"
              >
                <Icon className="h-4 w-4 text-slate-600 group-hover:text-emerald-600 transition-colors" />
              </motion.div>
              <h3 className="font-medium text-slate-800 group-hover:text-emerald-600 transition-colors line-clamp-1">
                {repo.title}
              </h3>
            </div>
            
            <p className="text-sm text-slate-600 mb-3 line-clamp-2">{repo.description}</p>
            
            <div className="flex flex-wrap gap-1.5 mb-3">
              {repo.tech.slice(0, 3).map((tech: string) => (
                <Badge key={tech} variant="secondary" className="text-xs bg-slate-50 text-slate-600">
                  {tech}
                </Badge>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                {repo.stars > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {repo.stars}
                  </span>
                )}
                {repo.forks > 0 && (
                  <span className="flex items-center gap-1">
                    <GitFork className="h-3 w-3" />
                    {repo.forks}
                  </span>
                )}
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                  <a href={repo.github} target="_blank" rel="noopener noreferrer">
                    <Github className="h-3 w-3 mr-1" />
                    View
                  </a>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

// ─── Particle Background ─────────────────────────────────────────────

function ParticleField() {
  const box = useRef<HTMLDivElement>(null)
  // Pause the background animation while the hero is offscreen or the tab is hidden.
  useEffect(() => {
    const el = box.current
    const hero = el?.closest('#hero') as HTMLElement | null
    if (!el) return
    const set = (off: boolean) => { el.dataset.off = off ? '1' : '0'; hero?.classList.toggle('hero-off', off) }
    let visible = true
    const upd = () => set(!visible || document.hidden)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; upd() })
    io.observe(el)
    document.addEventListener('visibilitychange', upd)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', upd) }
  }, [])
  // Deterministic pseudo-random values so server and client render the same particles.
  const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
  return (
    <div ref={box} className="pfield absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="pf-p absolute w-1 h-1 bg-emerald-400/30 rounded-full"
          style={{
            left: `${(rnd(i, 1) * 100).toFixed(2)}%`,
            top: `${(rnd(i, 2) * 100).toFixed(2)}%`,
            ['--dx' as string]: `${(rnd(i, 3) * 20 - 10).toFixed(2)}px`,
            animationDuration: `${(4 + rnd(i, 4) * 4).toFixed(2)}s`,
            animationDelay: `${(rnd(i, 5) * 3).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Main Portfolio Component ────────────────────────────────────────

// Visual polish layer: pointer spotlight on cards and heading reveals. Respects reduced motion.
function FxEnhancer() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const cards = Array.from(document.querySelectorAll<HTMLElement>('main section [class*="rounded-2xl"][class*="border"], main section [class*="rounded-xl"][class*="border"]'))
    cards.forEach((el) => {
      el.classList.add('fx-card')
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    })
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.fx-card') as HTMLElement | null
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    if (fine && !reduce) document.addEventListener('pointermove', onMove, { passive: true })
    const heads = Array.from(document.querySelectorAll<HTMLElement>('main section h2'))
    heads.forEach((h) => h.classList.add('fx-heading'))
    let io: IntersectionObserver | null = null
    if (reduce || !('IntersectionObserver' in window)) {
      heads.forEach((h) => h.classList.add('fx-in'))
    } else {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('fx-in'); io?.unobserve(en.target) } })
      }, { threshold: 0.4 })
      heads.forEach((h) => io!.observe(h))
    }
    return () => { document.removeEventListener('pointermove', onMove); io?.disconnect() }
  }, [])
  return null
}

export default function Portfolio() {
  const [, setMediaReady] = useState(false)
  useEffect(() => {
    const go = () => { void loadMedia().then(() => setMediaReady(true)) }
    const w = window as unknown as { requestIdleCallback?: (f: () => void) => void }
    if (w.requestIdleCallback) w.requestIdleCallback(go); else setTimeout(go, 800)
  }, [])
  const [activeSection, setActiveSection] = useState('hero')
  const [showAllCerts, setShowAllCerts] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  // Mouse tracking for gradient effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      
      // Track active section for nav highlights
      const sections = ['hero', 'about', 'skills', 'projects', 'experience', 'certifications', 'contact']
      for (const sectionId of sections.reverse()) {
        const el = document.getElementById(sectionId)
        if (el && window.scrollY >= el.offsetTop - 200) {
          setActiveSection(sectionId)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (!element) return
    setActiveSection(sectionId)
    // Close the mobile menu first: it unmounts while an in-flight smooth scroll is
    // still measuring the document, which cancels the scroll and leaves the page
    // where it was. Close, let layout settle, then scroll with the fixed header offset.
    setIsMenuOpen(false)
    window.setTimeout(() => {
      const header = document.querySelector('header nav') as HTMLElement | null
      const headerHeight = header?.getBoundingClientRect().height ?? 64
      const top = element.getBoundingClientRect().top + window.scrollY - headerHeight - 8
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' })
    }, 0)
  }

  const navItems = [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'contact', label: 'Contact' }
  ]

  return (
    <MotionConfig reducedMotion="user">
    <FxEnhancer />
    <div className="min-h-screen bg-[#090d14] overflow-x-hidden">
      {/* Advanced Animation Layer */}
      
      {/* Scroll Progress */}
      <ScrollProgressBar />
      <Buddy answer={getAIResponse} />
      
      {/* Back to Top */}
      <BackToTop />
      
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40" />
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
            left: mousePosition.x - 300,
            top: mousePosition.y - 300,
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-200/20 to-teal-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-teal-200/20 to-cyan-200/20 rounded-full blur-3xl" />
      </div>

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-emerald-400 focus:px-4 focus:py-2 focus:text-slate-950">
        Skip to content
      </a>

      {/* Navigation Header */}
      <header>
        <motion.nav 
          role="navigation"
          aria-label="Main navigation"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
            scrolled ? 'bg-slate-950/90 backdrop-blur-xl shadow-lg shadow-black/20' : 'bg-slate-950/30 backdrop-blur-sm'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <motion.div 
                className="flex items-center gap-3 cursor-pointer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollToSection('hero')}
              >
                <Avatar className="h-10 w-10 border-2 border-emerald-500 ring-2 ring-emerald-500/20">
                  <AvatarImage src="/avatar.png" alt={personalInfo.name} />
                  <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white">MM</AvatarFallback>
                </Avatar>
                <span className={`font-bold text-lg ${scrolled ? 'text-slate-900' : 'text-slate-800'}`}>
                  Mohamed Metawea
                </span>
              </motion.div>
              
              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-1">
                {navItems.filter((item) => item.id !== 'contact').map((item, idx) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + idx * 0.08, ease: [0.22, 1, 0.36, 1] as const }}
                    onClick={() => scrollToSection(item.id)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeSection === item.id
                        ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                        : scrolled 
                          ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </motion.button>
                ))}
                <span className="ml-2"><ThemeToggle /></span>
                <Button size="sm" className="ml-3 bg-emerald-400 text-slate-950 hover:bg-emerald-300" onClick={() => scrollToSection('contact')}>
                  Contact
                </Button>
              </div>

              <span className="md:hidden ml-auto mr-2"><ThemeToggle /></span>
              {/* Mobile Menu Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={isMenuOpen}
                className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              >
                  {isMenuOpen ? <X className="h-6 w-6 text-slate-100" /> : <Menu className="h-6 w-6 text-slate-100" />}
              </motion.button>
            </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as const }}
                className="md:hidden overflow-hidden bg-[#090d14] shadow-2xl shadow-black/40"
              >
                <div className="py-4 border-t border-slate-200">
                  <div className="flex flex-col gap-1">
                    {navItems.map((item, idx) => (
                      <motion.button
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.06 }}
                        onClick={() => scrollToSection(item.id)}
                        className={`px-4 py-3 rounded-lg text-sm font-medium text-left transition-all ${
                          activeSection === item.id
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {item.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>
    </header>

    <main id="main-content">

      {/* ═══════════════════════════ HERO SECTION ═══════════════════════════ */}
      <section id="hero" className="min-h-screen flex items-center justify-center pt-16 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none z-0">
          <motion.div 
            className="absolute -inset-[100px] opacity-50"
            style={{
              background: `radial-gradient(circle 400px at ${mousePosition.x}px ${mousePosition.y}px, rgba(16, 185, 129, 0.15), transparent 80%)`
            }}
          />
        </div>
        <ParticleField />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={false}
              animate="visible"
              variants={staggerContainer}
              className="hero-copy order-2 lg:order-1 text-center lg:text-left"
            >
              <motion.div variants={fadeInUp}>
                <motion.div whileHover={{ scale: 1.05 }} className="inline-block">
                  <Badge className="mb-4 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 hover:from-emerald-200 hover:to-teal-200 px-4 py-1.5 border-0 cursor-default">
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    AI Engineer · Egypt
                  </Badge>
                </motion.div>
              </motion.div>
              
              <h1 className="text-3xl sm:text-5xl lg:text-4xl xl:text-[2.75rem] font-bold text-slate-900 mb-4 leading-tight">
                <span className="hero-mask mr-3"><span className="hero-line">Mohamed Mostafa</span></span>
                <span className="hero-mask">
                  <span
                    className="hero-line fx-grad bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 bg-clip-text text-transparent bg-[length:200%_200%]"
                    style={{ animationDelay: "0.12s" }}
                  >
                    Metawea
                  </span>
                </span>
              </h1>
              
              <motion.div variants={fadeInUp} className="text-xl sm:text-2xl text-slate-600 mb-4 font-medium min-h-8">
                {personalInfo.role}
              </motion.div>
              
              <motion.p variants={fadeInUp} className="accent-text text-emerald-600 font-semibold mb-6 text-lg">
                {personalInfo.specialization}
              </motion.p>
              
              <motion.p variants={fadeInUp} className="text-slate-600 mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                {personalInfo.bio}
              </motion.p>
              
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 justify-center lg:justify-start mb-8">
                <MagneticButton>
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-200/50 border-0"
                    onClick={() => scrollToSection('projects')}
                  >
                    <Rocket className="mr-2 h-5 w-5" />
                    View Projects
                  </Button>
                </MagneticButton>
                <MagneticButton>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="resume-btn border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-white/50 backdrop-blur-sm"
                    asChild
                  >
                    <a href="#" onClick={(e) => { e.preventDefault(); import("@/lib/cvData").then((m) => { const a = document.createElement("a"); a.href = m.CV; a.download = "Mohamed_Mostafa_Metawea_CV.pdf"; document.body.appendChild(a); a.click(); a.remove(); }); }}>
                      <Download className="mr-2 h-5 w-5" />
                      Download Resume
                    </a>
                  </Button>
                </MagneticButton>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex items-center gap-4 justify-center lg:justify-start">
                {[
                  { href: personalInfo.github, icon: Github, label: "GitHub Profile" },
                  { href: personalInfo.linkedin, icon: Linkedin, label: "LinkedIn Profile" },
                  { href: personalInfo.whatsapp, icon: MessageSquare, label: "WhatsApp" },
                  { href: `mailto:${personalInfo.email}`, icon: Mail, label: "Email Mohamed" }
                ].map(({ href, icon: Icon, label }, idx) => (
                  <MagneticButton key={idx}>
                    <Button variant="ghost" size="icon" aria-label={label} className="hover:bg-emerald-50 hover:text-emerald-600 rounded-xl" asChild>
                      <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
                        <Icon className="h-5 w-5" />
                      </a>
                    </Button>
                  </MagneticButton>
                ))}
              </motion.div>
            </motion.div>

            <motion.div 
              initial={false}
              className="hero-photo-wrap order-1 lg:order-2 flex justify-center"
            >
              <motion.div 
                className="relative"
                variants={heroFloat}
                initial="initial"
                animate="animate"
              >
                {/* Decorative elements */}
                <motion.div 
                  className="fx-spin absolute -inset-4 bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-cyan-500/20 rounded-full blur-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-3xl transform rotate-6 opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-3xl transform -rotate-3 opacity-20" />
                
                <motion.img
                  src="/my-photo.jpg"
                  alt={personalInfo.name}
                  className="hero-photo-dark relative w-36 h-36 sm:w-80 sm:h-80 object-cover rounded-3xl shadow-2xl border-4 border-white z-10"
                  whileHover={{ scale: 1.03, rotate: 1 }}
                  transition={{ duration: 0.3 }}
                />

                {/* Floating Tech Icons */}
                <motion.div 
                  className="fx-fa absolute -top-6 -right-6 p-3 bg-white rounded-2xl shadow-lg border border-emerald-100 z-20"
                >
                  <Brain className="h-6 w-6 text-emerald-500" />
                </motion.div>
                <motion.div 
                  className="fx-fb absolute top-1/2 -left-10 p-2.5 bg-white rounded-2xl shadow-lg border border-teal-100 z-20"
                >
                  <Code className="h-5 w-5 text-teal-500" />
                </motion.div>
                <motion.div 
                  className="fx-fc absolute bottom-10 -right-8 p-2 bg-white rounded-2xl shadow-lg border border-cyan-100 z-20"
                >
                  <Sparkles className="h-4 w-4 text-cyan-500" />
                </motion.div>
                
                {/* Floating badges */}
                <motion.div 
                  initial={{ opacity: 0, x: 30, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                  className="absolute -bottom-4 -right-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-4 border border-slate-100"
                >
                  <motion.div 
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium text-slate-700">AI · ML · GenAI</span>
                  </motion.div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, x: -30, y: -10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="absolute -top-4 -left-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-4 border border-slate-100"
                >
                  <motion.div 
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Award className="h-5 w-5 text-amber-500" />
                    <span className="text-sm font-medium text-slate-700">Data → Models → Software</span>
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <motion.button 
          aria-label="Scroll to About section" onClick={() => scrollToSection('about')}
          animate={{ y: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
        >
          <ChevronDown className="h-8 w-8" />
        </motion.button>
      </section>

      {/* ═══════════════════════════ ABOUT SECTION ═══════════════════════════ */}
      <section id="about" className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-emerald-200 text-emerald-700 bg-emerald-50/50">
              About Me
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4" lead="Engineering the Future of" accent="Intelligent Systems" accentClassName="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent" />
          </AnimatedSection>

          <div className="max-w-3xl mx-auto mb-12">
            {/* Education Card */}
            <AnimatedSection delay={0.1}>
              <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.3 }}>
                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-shadow duration-300 h-full">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <motion.div 
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        className="p-3 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl"
                      >
                        <GraduationCap className="h-6 w-6 text-emerald-600" />
                      </motion.div>
                      <div>
                        <CardTitle className="text-xl">Education</CardTitle>
                        <CardDescription>{education.period}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="font-semibold text-lg text-slate-900 mb-1">{education.degree}</h3>
                    <p className="text-emerald-600 font-medium mb-3">{education.university}</p>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm text-slate-500">GPA:</span>
                      <Badge className="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border-0">{education.gpa}</Badge>
                    </div>
                    <ul className="space-y-2">
                      {education.highlights.map((highlight, idx) => (
                        <motion.li 
                          key={idx} 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: idx * 0.12 }}
                          className="flex items-start gap-2 text-sm text-slate-600"
                        >
                          <motion.div 
                            className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"
                            initial={{ scale: 0 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.12 + 0.1, type: "spring" }}
                          />
                          {highlight}
                        </motion.li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatedSection>

          </div>

          {/* GitHub Stats */}
          <AnimatedSection delay={0.3}>
            <motion.div 
              whileHover={{ y: -3 }}
              transition={{ duration: 0.3 }}
              className="lt-panel bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Github className="h-6 w-6 text-white" />
                  <h3 className="text-xl font-bold text-white">GitHub Activity</h3>
                </div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/10" asChild>
                    <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-1" />
                      View Profile
                    </a>
                  </Button>
                </motion.div>
              </div>
              <GitHubStats />
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══════════════════════════ AI ENGINEERING PILLARS ═══════════════════════════ */}
      <section className="lt-panel py-16 px-4 relative bg-slate-900 text-white my-8 rounded-3xl mx-4 lg:mx-auto max-w-7xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-6xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge className="mb-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Core Specialization
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              AI System Pillars & Architecture
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
              Building multi-agent orchestrations, RAG systems, computer vision pipelines, and deployment tooling.
            </p>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Bot,
                title: "Agentic Systems",
                subtitle: "Multi-Agent Orchestrations",
                desc: "LangChain, LangGraph, n8n workflows, Model Context Protocol (MCP), and autonomous tool execution.",
                gradient: "from-emerald-500/20 to-teal-500/20",
                badge: "LangGraph · MCP"
              },
              {
                icon: Sparkles,
                title: "Generative AI & RAG",
                subtitle: "Vector Search",
                desc: "FAISS vector indexing, hybrid search, reranking, prompt engineering, and fine-tuning (LoRA, PEFT) and RLHF.",
                gradient: "from-teal-500/20 to-cyan-500/20",
                badge: "FAISS · LoRA"
              },
              {
                icon: Eye,
                title: "Computer Vision",
                subtitle: "Deep Perception & Biometrics",
                desc: "CNN emotion recognition, YOLO object detection, face recognition with an anti-spoofing liveness check, and image classification.",
                gradient: "from-cyan-500/20 to-blue-500/20",
                badge: "OpenCV · YOLO"
              },
              {
                icon: Server,
                title: "MLOps & Deployment",
                subtitle: "Deployment Tooling",
                desc: "Docker containerization, FastAPI RESTful services, CI/CD, MLflow experiment tracking, and Prometheus monitoring.",
                gradient: "from-blue-500/20 to-emerald-500/20",
                badge: "Docker · FastAPI"
              }
            ].map((pillar, idx) => {
              const PillarIcon = pillar.icon
              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -6, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  className={`bg-gradient-to-br ${pillar.gradient} bg-slate-800/80 backdrop-blur-md border border-slate-700/60 rounded-2xl p-6 flex flex-col justify-between shadow-xl`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-white/10 rounded-xl">
                        <PillarIcon className="h-6 w-6 text-emerald-400" />
                      </div>
                      <Badge variant="outline" className="text-[10px] text-emerald-300 border-emerald-500/30">
                        {pillar.badge}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-1">{pillar.title}</h3>
                    <p className="text-xs font-semibold text-emerald-400 mb-3">{pillar.subtitle}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.desc}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ SKILLS SECTION ═══════════════════════════ */}
      <section id="skills" className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-emerald-200 text-emerald-700 bg-emerald-50/50">
              Technical Skills
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4" lead="Technologies &" accent="Expertise" accentClassName="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent" />
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(skills).map(([name, data], idx) => (
              <SkillBar key={name} name={name} data={data} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ PROJECTS SECTION ═══════════════════════════ */}
      <section id="projects" className="py-20 px-4 relative bg-gradient-to-b from-white via-slate-50/50 to-white">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-emerald-200 text-emerald-700 bg-emerald-50/50">
              Featured Work
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4" lead="My" accent="Projects" accentClassName="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent" />
            <p className="text-slate-600 max-w-2xl mx-auto">
              A collection of 15+ projects showcasing expertise in AI, Machine Learning, Computer Vision, NLP, and n8n Automation
            </p>
          </AnimatedSection>

          {/* Featured Projects */}
          <AnimatedSection className="mb-12" delay={0.1}>
            <div className="flex items-center gap-2 mb-6">
              <Star className="h-5 w-5 text-amber-500" />
              <h3 className="text-xl font-semibold text-slate-900">Featured Projects</h3>
            </div>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid md:grid-cols-2 gap-6"
            >
              {[19, 21, 1, 18, 2, 3].map((id) => projects.find(p => p.id === id)!).map((project) => (
                <ProjectCard key={project.id} project={project} isFeatured />
              ))}
            </motion.div>
          </AnimatedSection>

          {/* All Projects Grid */}
          <AnimatedSection delay={0.2}>
            <div className="flex items-center gap-2 mb-6">
              <GitBranch className="h-5 w-5 text-slate-400" />
              <h3 className="text-xl font-semibold text-slate-900">More Projects</h3>
            </div>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {projects.filter(p => !p.featured).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </motion.div>
          </AnimatedSection>

          {/* Live GitHub Repos */}
          <AnimatedSection className="mt-12" delay={0.3}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <motion.div className="fx-spin3">
                  <RefreshCw className="h-5 w-5 text-emerald-500" />
                </motion.div>
                <h3 className="text-xl font-semibold text-slate-900">Latest from GitHub</h3>
              </div>
              <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mr-1.5 animate-pulse" />
                Live Data
              </Badge>
            </div>
            <GitHubRepos />
          </AnimatedSection>
        </div>
      </section>

      {/* ═══════════════════════════ EXPERIENCE SECTION ═══════════════════════════ */}
      <section id="experience" className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-emerald-200 text-emerald-700 bg-emerald-50/50">
              Career Journey
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4" lead="Professional" accent="Experience" accentClassName="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent" />
          </AnimatedSection>

          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <motion.div 
                className="absolute left-8 top-0 bottom-0 w-0.5"
                initial={{ height: 0 }}
                whileInView={{ height: "100%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                style={{ background: "linear-gradient(to bottom, #10b981, #14b8a6, #06b6d4)" }}
              />
              
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }}
                className="relative pl-20"
              >
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="absolute left-0 w-16 h-16 bg-white rounded-2xl shadow-lg border-2 border-emerald-500 flex items-center justify-center"
                >
                  <Briefcase className="h-7 w-7 text-emerald-600" />
                </motion.div>
                
                <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.3 }}>
                  <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-xl">{experience.title}</CardTitle>
                          <p className="text-emerald-600 font-medium">{experience.company}</p>
                        </div>
                        <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                          <Calendar className="h-3 w-3 mr-1" />
                          {experience.period}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {experience.responsibilities.map((resp, idx) => (
                          <motion.li 
                            key={idx} 
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.12 }}
                            className="flex items-start gap-3"
                          >
                            <motion.div 
                              className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0"
                              initial={{ scale: 0 }}
                              whileInView={{ scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ delay: idx * 0.12 + 0.1, type: "spring" }}
                            />
                            <span className="text-slate-600">{resp}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ CERTIFICATIONS SECTION ═══════════════════════════ */}
      <section id="certifications" className="py-20 px-4 relative bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-emerald-200 text-emerald-700 bg-emerald-50/50">
              Credentials
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4" lead="Professional" accent="Certifications" accentClassName="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent" />
            <p className="text-slate-600">{certifications.length} industry-recognized certifications in AI and Data Science</p>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(showAllCerts ? certifications : certifications.slice(0, 12)).map((cert, idx) => {
              const Icon = cert.icon
              return (
                <motion.div
                  key={idx}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  custom={(idx % 3) * 0.06}
                >
                  <motion.div
                    whileHover={{ y: -6, boxShadow: "0 16px 40px -8px rgba(16,185,129,0.15)" }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="group border border-slate-200 hover:border-emerald-300 transition-all duration-300 bg-white/80 backdrop-blur-sm h-full">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <motion.div 
                            whileHover={{ rotate: 12, scale: 1.1 }}
                            className="p-2.5 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl group-hover:from-emerald-200 group-hover:to-teal-200 transition-colors"
                          >
                            <Icon className="h-5 w-5 text-emerald-600" />
                          </motion.div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 group-hover:text-emerald-600 transition-colors">
                              {cert.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-sm text-emerald-600 font-medium">{cert.issuer}</span>
                              <span className="text-xs text-slate-400">•</span>
                              <span className="text-xs text-slate-500">{cert.period}</span>
                            </div>
                            
                            {cert.verifyUrl && (
                              <div className="mt-1">
                                <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                                  ID: {cert.verifyUrl.split('/').pop()}
                                </Badge>
                              </div>
                            )}

                            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{cert.description}</p>
                            
                            {/* Certificate Actions */}
                            {(cert.certificateUrl || cert.verifyUrl) && (
                              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                                {cert.certificateUrl && (
                                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-7 text-xs border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                      asChild
                                    >
                                      <a href={cert.certificateUrl} target="_blank" rel="noopener noreferrer">
                                        <Download className="h-3 w-3 mr-1" />
                                        View Certificate
                                      </a>
                                    </Button>
                                  </motion.div>
                                )}
                                {cert.verifyUrl && (
                                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-7 text-xs text-slate-500 hover:text-emerald-600"
                                      asChild
                                    >
                                      <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="h-3 w-3 mr-1" />
                                        Verify
                                      </a>
                                    </Button>
                                  </motion.div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
          {certifications.length > 12 && (
            <div className="mt-8 text-center">
              <Button
                variant="outline"
                onClick={() => setShowAllCerts(v => !v)}
                aria-expanded={showAllCerts}
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                {showAllCerts ? 'Show fewer certifications' : `Show all ${certifications.length} certifications`}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════ CONTACT SECTION ═══════════════════════════ */}
      <section id="contact" className="lt-panel lt-contact py-20 px-4 relative">
        <div className="lt-contact-bg absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <AnimatedSection className="text-center mb-12">
            <Badge className="mb-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Get in Touch
            </Badge>
            <KineticHeading className="text-3xl sm:text-4xl font-bold text-white mb-4" lead="Let's Build Something" accent="Amazing" accentClassName="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent" />
            <p className="text-slate-400 max-w-2xl mx-auto">
              Ready to bring AI-powered solutions to your next project? Let&apos;s discuss how we can work together.
            </p>
          </AnimatedSection>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-6xl mx-auto mb-12"
          >
            {[
              { icon: Mail, label: 'Email', value: personalInfo.email, href: `mailto:${personalInfo.email}` },
              { icon: Phone, label: 'Phone', value: personalInfo.phone, href: 'tel:+201055485561' },
              { icon: MessageSquare, label: 'WhatsApp', value: 'Message me', href: personalInfo.whatsapp },
              { icon: MapPin, label: 'Location', value: personalInfo.location, href: null },
              { icon: Linkedin, label: 'LinkedIn', value: 'Connect', href: personalInfo.linkedin }
            ].map(({ icon: Icon, label, value, href }, idx) => (
              <motion.div key={idx} variants={scaleIn}>
                <motion.div
                  whileHover={{ y: -5, boxShadow: "0 12px 30px rgba(16,185,129,0.15)" }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm group">
                    <CardContent className="pt-6 text-center">
                      <motion.div 
                        whileHover={{ scale: 1.15, rotate: 8 }}
                        className="p-3 bg-emerald-500/20 rounded-xl w-fit mx-auto mb-3 group-hover:bg-emerald-500/30 transition-colors"
                      >
                        <Icon className="h-6 w-6 text-emerald-400" />
                      </motion.div>
                      <p className="text-slate-400 text-sm mb-1">{label}</p>
                      {href ? (
                        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} className="break-words text-white hover:text-emerald-400 transition-colors text-sm break-all">
                          {value}
                        </a>
                      ) : (
                        <p className="text-white text-sm">{value}</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>

          <AnimatedSection className="flex flex-wrap justify-center gap-4">
            <motion.div 
              whileHover={{ scale: 1.06, boxShadow: "0 8px 30px rgba(16,185,129,0.35)" }} 
              whileTap={{ scale: 0.97 }}
            >
              <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 border-0" asChild>
                <a href={`mailto:${personalInfo.email}`}>
                  <Mail className="mr-2 h-5 w-5" />
                  Send Email
                </a>
              </Button>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.06, boxShadow: "0 8px 20px rgba(255,255,255,0.1)" }} 
              whileTap={{ scale: 0.97 }}
            >
              <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10" asChild>
                <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-5 w-5" />
                  GitHub Profile
                </a>
              </Button>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>
    </main>

      {/* Footer */}
      <footer className="lt-panel lt-footer py-8 px-4 bg-slate-900 border-t border-slate-800 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/avatar.png" alt={personalInfo.name} />
                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xs">MM</AvatarFallback>
              </Avatar>
              <span className="text-slate-400 text-sm">
                © 2026 {personalInfo.name}. All rights reserved.
              </span>
            </motion.div>
            <div className="flex items-center gap-4">
              {[
                { href: personalInfo.github, icon: Github, label: "GitHub Profile" },
                { href: personalInfo.linkedin, icon: Linkedin, label: "LinkedIn Profile" },
                { href: personalInfo.whatsapp, icon: MessageSquare, label: "WhatsApp" },
                { href: `mailto:${personalInfo.email}`, icon: Mail, label: "Email Mohamed" }
              ].map(({ href, icon: Icon, label }, idx) => (
                <motion.div key={idx} whileHover={{ scale: 1.15, y: -3 }} whileTap={{ scale: 0.9 }}>
                  <Button variant="ghost" size="icon" aria-label={label} className="hover:bg-slate-800 hover:text-emerald-400" asChild>
                    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>
                      <Icon className="h-5 w-5 text-slate-400" />
                    </a>
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
    </MotionConfig>
  )
                  }
