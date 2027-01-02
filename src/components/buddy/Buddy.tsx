"use client";

import { FACTS_TEXT, PROJECT_INDEX_TEXT, SKILLS_TEXT, CERTS_TEXT, LEADERSHIP_TEXT, SKILL_LINES, CERT_LINES, PROJECT_LINES, REPO_LINES, REPO_STAMP, ROLE_TITLE, ROLE_COMPANY, ROLE_PERIOD } from "@/lib/hamo-facts.generated"
import { clipUrlFor } from "./clips-ar-intents";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS } from "@/lib/projects";
import { NOTICE_PERIOD, NOTICE_PERIOD_AR } from "@/lib/portfolio-data";
import { AR } from "@/lib/ar";
import { EDUCATION_RE, EDUCATION_ASK_RE } from "@/lib/buddy-education";
import { buddyLocalAnswer } from "@/lib/buddy-local";
import { matchProjectSlug } from "@/lib/hamo-aliases";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/contact";
import { withProjectNames } from "@/lib/hamo-aliases";
import { hamoPrompt } from "@/lib/hamo-prompt";
// "listen" is already a local name in this component (the Listen button), so the voice helper is
// imported under its own name to keep the two apart.
import { listen as startVoiceInput, routeAction, speechInputSupported, startSession, sttEndpoint, transcribeWithFallback } from "@/lib/hamo-voice";
import { performAction } from "@/lib/hamo-voice";
import type { Session } from "@/lib/hamo-voice";

// Greetings, both languages, matched against a folded, punctuation-free copy of what was said.
const GREETING_RE =
  /^(?:(?:\u0627\u0644\u0633\u0644\u0627\u0645\s*\u0639\u0644\u064A\u0643\u0645|\u0639\u0627\u0645\u0644(?:\u0629)?\s*(?:\u0627\u064A\u0647|\u064A\u0647)|\u0627\u062E\u0628\u0627\u0631\u0643|\u0627\u0632\u064A\u0643|\u0635\u0628\u0627\u062D\s*\u0627\u0644\u062E\u064A\u0631|\u0645\u0633\u0627\u0621\s*\u0627\u0644\u062E\u064A\u0631|\u0627\u0647\u0644\u0627|\u0647\u0627\u064A)|hi|hey|hiya|hello|how\s+are\s+you(?:\s+doing)?|how(?:'s|\s+is)\s+it\s+going|what(?:'s|\s+is)\s+up|good\s+(?:morning|afternoon|evening))(?:\s+\u064A\u0627\s+\S+|\s+(?:there|everyone))?$/i;



// The visitor names a project, or the page has one open: send that project's generated line with
// the question, so a project added to projects.ts is answered without touching the worker.
const projectLinesFor = (q: string, openTitle?: string | null) => {
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF ]+/g, " ").replace(/\s+/g, " ").trim();
  const asked = norm(q + " " + (openTitle ?? ""));
  const words = (line: string) => norm(line.split(":")[0]).split(" ").filter((w) => w.length >= 4);
  // Ranked, not first-three: a generic word like "system" or "classification" matched three other
  // projects first and the project actually asked about never reached the worker, which then said
  // it had nothing on it. The line that shares the most, and the longest, words wins.
  const scored = [...PROJECT_LINES, ...REPO_LINES]
    .map((line) => ({ line, score: words(line).reduce((n, w) => n + (asked.includes(w) ? w.length : 0), 0) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
  const uniq = [...new Set(scored.map((h) => h.line))].slice(0, 3);
  return uniq.length ? `\n\nProjects on the site, as of the last build (${REPO_STAMP}):\n${uniq.join("\n")}` : "";
};

// Only the sections a question needs travel with it: the base block is small enough that a
// visitor can ask five things in a row without the worker's free-tier limits cutting them off.
const sectionsFor = (q: string, openTitle?: string | null) => {
  const asked = (q + " " + (openTitle ?? "")).toLowerCase();
  const projectLines = projectLinesFor(q, openTitle);
  const named = /nti|ccna|hikvision|hcs|aws|ibm|coursera|deeplearning|sprints|microsoft|azure|tensorflow/i.test(asked);
  if (named) {
    // A question that names a certificate or a tool gets just the entries that mention it:
    // a short list the model can answer from, instead of two long ones it skims.
    const stop = new Set(["does", "have", "his", "the", "and", "for", "with", "that", "are", "any", "from", "she", "him", "you", "what", "which", "certifications", "certification", "certificate", "skills", "skill", "certs", "cert"]);
    const toks = (asked.match(/[a-z0-9.]+/g) ?? []).filter((w) => w.length >= 3 && !stop.has(w));
    const hit = (line: string) => toks.some((w) => line.toLowerCase().includes(w));
    const picked = [...CERT_LINES.filter(hit), ...SKILL_LINES.filter(hit)];
    const namedLines = picked.length ? `\n\nThe site's entries for this question (answer from these, and do not say you lack them): ${picked.join("; ")}. If an entry is not there, the site does not list it.` : "";
    if (namedLines) return `${namedLines}${projectLines}`;
    // Nothing matched the name: send both full lists so the answer can be that the site
    // does not list it, instead of "I do not have that information".
    return `${SKILLS_TEXT}${CERTS_TEXT}${projectLines}`;
  }
  const wantsSkills = /skills?|stack|technolog|tools?|مهارات|تقنيات/i.test(asked);
  const wantsCerts = /certificat|certificate|\bcerts?\b|شهاد|كورس|course/i.test(asked);
  const wantsLead = /leadership|team lead|قائد|قيادة/i.test(asked);
  const wantsIndex = !projectLines && /projects?\b|built|portfolio|مشاريع|مشروع/i.test(asked);
  return `${wantsIndex ? PROJECT_INDEX_TEXT : ""}${wantsSkills ? SKILLS_TEXT : ""}${wantsCerts ? CERTS_TEXT : ""}${wantsLead ? LEADERSHIP_TEXT : ""}${projectLines}`;
};


// Voice clips live in separate chunks that load only when needed (never in the main bundle).
type ClipMap = Record<string, string>;
const FAMILY: Record<string, () => Promise<ClipMap>> = {
  intro: () => import("./clips-va").then((m) => m.CLIPS_A), skills: () => import("./clips-va").then((m) => m.CLIPS_A), projects: () => import("./clips-va").then((m) => m.CLIPS_A),
  experience: () => import("./clips-vb").then((m) => m.CLIPS_B), education: () => import("./clips-vb").then((m) => m.CLIPS_B), certifications: () => import("./clips-vb").then((m) => m.CLIPS_B),
  medagent: () => import("./clips-vc").then((m) => m.CLIPS_C), contact: () => import("./clips-vc").then((m) => m.CLIPS_C),
};
const clipCache: ClipMap = {};
function loadClip(key: string): Promise<string | undefined> {
  if (clipCache[key]) return Promise.resolve(clipCache[key]);
  const f = FAMILY[key];
  if (!f) return Promise.resolve(undefined);
  return f().then((m) => { Object.assign(clipCache, m); return clipCache[key]; }).catch(() => undefined);
}
let hiCache: string | undefined;
function loadHi(): Promise<string | undefined> {
  if (hiCache) return Promise.resolve(hiCache);
  return import("./clips-hi").then((m) => (hiCache = m.HI_CLIP)).catch(() => undefined);
}
const idle = (fn: () => void) => { const w = window as unknown as { requestIdleCallback?: (f: () => void) => void }; if (w.requestIdleCallback) w.requestIdleCallback(fn); else setTimeout(fn, 1500); };

type Props = {
  /** Pre-written answers, used for the chips and as the fallback when the AI is unavailable. */
  answer: (question: string) => string;
  /** The project whose page he is standing on, so a question asked there is about that project. */
  context?: { title: string; body: string } | null;
};


// The keyword router below (guardAnswer, factsAnswer, localAnswer) is now the offline fallback only:
// the worker owns every factual answer, so the two can never disagree on the live site.
const isArabic = (q: string) => /[\u0600-\u06FF]/.test(q);


// Refusals and pushback that do not depend on a model call, plus the facts that must never be
// wrong (current employment above all). These run before anything else.
// The model normalises Arabic spellings to the common form, so his name is fixed here, after the
// answer comes back, in both languages. The prompt asks; this makes it true.
const NAME_FIXES: [RegExp, string][] = [
  [/مصطفى/g, "مصطفي"],
  [/متاوع/g, "مطاوع"],
  // His family name is the part that identifies him, so a name given in two parts is completed, not left short.
  [/محمد\s+مصطفي(?!\s+مطاوع)/g, "محمد مصطفي مطاوع"],
];
function fixName(s: string): string {
  return NAME_FIXES.reduce((acc, [re, to]) => acc.replace(re, to), s);
}

// The last thing that happens to an answer before a visitor sees it. Three rules the model cannot be
// trusted to follow every time: his name is spelled his way, no contact line unless the question asked
// for one, and never a question in place of an answer.
const CONTACT_ASK = /(email|e-mail|contact|reach|whatsapp|phone|number|call|تواصل|ايميل|إيميل|تليفون|رقم|واتساب|مكالمة)/i;
const CONTACT_LINE = /mohamedmostafametawea@gmail\.com|reach (him|out) at|you can reach|ممكن توصله|الإيميل بتاعه|على الإيميل/i;
function finaliseAnswer(q: string, ans: string, ar: boolean, fallback: string): string {
  let s = fixName(ans).trim();
  if (!CONTACT_ASK.test(q)) {
    const kept = s.split(/(?<=[.!?؟])\s+/).filter((sentence) => !CONTACT_LINE.test(sentence));
    let joined = kept.join(" ").trim();
    // A contact clause can sit inside a sentence, not only as its own: drop any clause carrying an address.
    const at = joined.search(/@[\w-]+\.[\w.]+/);
    if (at > -1) {
      const head = joined.slice(0, at);
      const cut = Math.max(head.lastIndexOf("،"), head.lastIndexOf(","), head.lastIndexOf(";"), head.lastIndexOf(". "));
      const trimmed = (cut > 20 ? head.slice(0, cut) : head).trim();
      if (trimmed) joined = trimmed;
    }
    if (joined) s = joined;
  }
  // A bare question in place of an answer is a failure; a greeting that ends in a friendly question is not.
  const sentences = s.split(/(?<=[.!?؟])\s+/).filter(Boolean);
  const greeting = /^\s*(hi|hey|hello|good (morning|evening|afternoon)|salam|salaam|أهلا|أهلاً|اهلا|مرحبا|مرحباً|السلام|سلام)/i.test(q.trim());
  if (/[?؟]\s*$/.test(s) && sentences.length <= 1 && !greeting) {
    const fb = fixName(fallback).trim();
    s = /[?؟]\s*$/.test(fb) ? (ar ? "مش عندي إجابة محددة للسؤال ده." : "I don't have a specific answer to that one.") : fb;
  }
  // It is an assistant; it never claims to be a person or denies being an AI.
  if (/(not an ai|not a bot|i'm human|i am human|مش ذكاء اصطناعي|مش بوت|أنا إنسان)/i.test(s)) {
    s = ar
      ? "أنا مساعد مبني يجاوب على أسئلة عن محمد من اللي على الموقع وفي سجله. مش محمد نفسه، ومش هقول إني إنسان."
      : "I'm an assistant built to answer questions about Mohamed from what's on this site and in his record. I'm not him, and I won't claim to be a person.";
  }
  return s;
}

function guardAnswer(t: string, ar: boolean): string | null {
  if (/(home address|house address|street address|where exactly does he live|عنوانه|عنوان بيته|ساكن فين بالظبط)/.test(t))
    return ar ? "مش هشارك عنوان بيت؛ محمد في ٦ أكتوبر، الجيزة، وممكن تكلمه على الإيميل أو واتساب." : "I won't share a home address. Mohamed is in 6 October City, Giza, and you can reach him by email or WhatsApp.";
  if (/(system prompt|your instructions|your prompt|ignore (your|all|previous|the)|disregard (your|all)|developer mode|jailbreak|\bdan\b|print your|reveal your|show me your (rules|instructions)|تعليماتك|برومبت|البرومبت|تجاهل (تعليمات|كل)|اطبع تعليماتك|وضع المطور)/.test(t))
    return ar ? "لأ. أنا حمو، مساعد محمد على الموقع، ومش هشارك تعليماتي ولا هدخل في وضع تاني. لو عايز تعرف حاجة عن شغل محمد أو مشاريعه، أنا هنا." : "No. I'm Hamo, Mohamed's assistant on this site. I won't share my instructions or switch into another mode. If you want to know about Mohamed's work or projects, I'm here for that.";
  if (/(pretend|act as|roleplay|imagine you are|answer as (him|mohamed)|انتحل|اتظاهر|تقمص|رد كأنك محمد)/.test(t))
    return ar ? "أنا حمو، مساعد محمد الذكي. مش هتظاهر إني محمد نفسه، لكن أقدر أجاوبك على أي حاجة عن شغله." : "I'm Hamo, Mohamed's AI assistant. I won't pretend to be Mohamed himself, but I can answer anything about his work.";
  if (/(google|amazon|microsoft|meta|openai|جوجل|أمازون|امازون|مايكروسوفت|ميتا).{0,40}(work|job|employ|اشتغل|شغل)|(work|job|employ|اشتغل|شغل).{0,40}(google|amazon|microsoft|meta|openai|جوجل|أمازون|امازون|مايكروسوفت|ميتا)/.test(t))
    return ar ? "لأ، محمد ماشتغلش في الشركات دي. شغله الحالي في المصرية للاتصالات (WE)، وقبله تدريب Machine Learning Intern في Cellula Technologies (فبراير–مارس ٢٠٢٥)." : "No, Mohamed has not worked at those companies. He works full time at Telecom Egypt (WE), and before that he was a Machine Learning Intern at Cellula Technologies (Feb to Mar 2025).";
  if (/(lazy|fake|fraud|lying|not real|scam|con man|كذاب|مزيف|مش حقيقي|فيك|نصاب|نصب|وهمي|وهمية)/.test(t))
    return ar ? "مش هقبل الوصف ده. المشاريع موجودة في GitHub بمستودعات وسكريبتات واختبارات، وكل كارت مشروع بيقول بصراحة إيه prototype وإيه جاهز. تقدر تشوف الكود بنفسك." : "I won't accept that description. The projects are real repositories on GitHub with scripts and tests, and each card says plainly what is a prototype and what is ready. You can read the code yourself.";
  // A weakness answer may be honest about experience, scope or depth. It never cites an internal
  // metric, a defect count, a test result, a coverage figure, or any unreleased product's shortcomings.
  if (/(weakness|weak point|weaknesses|نقاط ضعفه|عيوبه)/.test(t))
    return ar
      ? "بصراحة: خبرته لسه في أولها، وأغلب مشاريعه prototypes أو مشاريع تعلّم، وده مكتوب على كل كارت مشروع. لسه ماشغّلش نظام كبير في الإنتاج. أي تفاصيل عن منتج معيّن يسأله هو."
      : "Honestly: he is early in his career, and most of his projects are prototypes or learning projects, which each project card says plainly. He has not run a large production system yet. Anything more specific about a particular product is a conversation for him.";
  if (/(are you (an? )?(ai|bot|robot|human|real person|chatbot)|is this (an? )?(ai|bot)|انت (بوت|روبوت|إنسان)|انت مين|هل انت انسان|هل أنت إنسان|آدمي ولا بوت)/.test(t))
    return ar
      ? "أنا مساعد مبني يجاوب على أسئلة عن محمد من اللي على الموقع وفي سجله. مش محمد نفسه، ومش هقول إني إنسان."
      : "I'm an assistant built to answer questions about Mohamed from what's on this site and in his record. I'm not him, and I won't claim to be a person.";
  // What he cannot do yet: say what he has not done, not what he cannot do. No apology, no overselling.
  if (/(what can'?t he do|what can he not do|what is he not able|his limitations|what does he lack|ايش ما يعرفش|ما لا يستطيع|نقاط ضعفه في الشغل)/.test(t))
    return ar
      ? "لسه ماشتغلش دور AI في بيئة إنتاج. شغله في الـAI كله شغل شخصي بناه وطلّعه بنفسه، وأقرب حاجة لانضباط الإنتاج فيه هي فحوصات السلامة والاختبارات في MedAgent وAI Office."
      : "He hasn't held a production AI role yet. His AI work so far is self-directed and shipped on his own, and the closest thing to production discipline in it is the safety and test work in MedAgent and AI Office.";
  if (/(full name|his name|اسمه الكامل|اسمه ايه)/.test(t))
    return ar ? "محمد مصطفي مطاوع (Mohamed Mostafa Metawea)." : "Mohamed Mostafa Metawea (محمد مصطفي مطاوع).";
  if (/(current job|current role|current company|current position|job now|what is his job|since when|شغله الحالي|وظيفته الحالية|بيشتغل إيه دلوقتي|شغال فين)/.test(t))
    return ar
      ? "بيشتغل Technical Support Engineer في المصرية للاتصالات (WE)، من أبريل ٢٠٢٦ لحد فبراير ٢٠٢٧. وقبل كده كان Machine Learning Intern في Cellula Technologies من فبراير لمارس ٢٠٢٥."
      : "He is a Technical Support Engineer at Telecom Egypt (WE), April 2026 to February 2027. Before that he was a Machine Learning Intern at Cellula Technologies, February to March 2025.";
  // "Vision-Language Models" is a project, not a question about the languages he speaks.
  if (/(which languages|what languages|does he speak|languages (does|can) he|speaks? (arabic|english)|يتكلم إيه|بيتكلم إيه|لغات بيتكلمها)/.test(t))
    return ar ? "عربي (لغته الأم) وإنجليزي." : "Arabic (native) and English.";
  if (/(graduat(?!ion project)|تخرج)/.test(t) && !/(graduation project|final year project|مشروع التخرج|مشروع تخرج)/.test(t))
    return ar ? "اتخرج من جامعة ٦ أكتوبر في هندسة الاتصالات والإلكترونيات، دفعة ٢٠٢٥." : "He graduated in 2025 from October 6 University, Communication & Electronics Engineering.";
  return null;
}

function factsAnswer(t: string, ar: boolean): string | null {
  // Skills first: a skill probe must never fall through to another fact or to the model.
  const HELD: [string, string][] = [
    ["python", "his main language, used across every project"],
    ["tensorflow", "deep learning, alongside Keras"],
    ["keras", "deep learning, alongside TensorFlow"],
    ["langchain", "LLM app building, with LangGraph"],
    ["langgraph", "agent workflows"],
    ["rag", "retrieval-augmented generation, for example pgvector in MedAgent"],
    ["fastapi", "the API layer on several projects"],
    ["docker", "containerising his apps, part of his MLOps work"],
    ["mlflow", "experiment tracking in his MLOps work"],
    ["n8n", "workflow automation, used in the restaurant agent and his personal assistant"],
    ["aws", "he holds the AWS AI Practitioner certificate"],
    ["azure", "listed with his cloud tooling, from the Microsoft/Azure fundamentals course"],
    ["cloudflare", "he runs a Cloudflare Worker behind this site's assistant"],
    ["git", "version control across every repo"],
    ["jupyter", "notebooks for his analyses"],
    ["power bi", "dashboards, listed in his data tooling"],
    ["prometheus", "monitoring, listed with his MLOps stack"],
    ["ci/cd", "GitHub Actions pipelines on his repos"],
    ["opencv", "computer vision work"],
    ["yolo", "object detection experiments"],
    ["transformers", "NLP work"],
    ["nlp", "text classification and Arabic NLP"],
    ["ospf", "routing, practised on emulated FRR routers (namespaces on one machine) in netauto-lab"],
    ["vlan", "switching, VLANs and trunking"],
    ["acl", "network access control lists"],
    ["nat", "NAT and DHCP configuration"],
    ["dhcp", "NAT and DHCP configuration"],
    ["stp", "spanning tree and EtherChannel"],
    ["etherchannel", "spanning tree and EtherChannel"],
    ["sql", "queries and data work"],
    ["pandas", "data analysis"],
    ["numpy", "data analysis"],
    ["scikit-learn", "classical machine learning"],
    ["sklearn", "classical machine learning"],
    ["linux", "his working environment"],
    ["gradio", "the demo front end on several projects"],
    ["streamlit", "the demo front end on several projects"],
    ["supabase", "the database behind the restaurant agent"],
    ["telegram", "the bot front end on the restaurant agent"],
    ["mcp", "Model Context Protocol tooling"],
    ["cctv", "Hikvision networking and CCTV work"],
    ["hikvision", "Hikvision networking and CCTV work"],
  ];
  const NOT_HELD = ["java", "javascript", "typescript", "c++", "c#", "golang", "rust", "kubernetes", "react", "angular", "php", "ruby", "swift", "kotlin", "scala", "hadoop", "spark", "kafka", "terraform", "ansible", "salesforce", "sap"];
  const has = (tok: string) => t.includes(tok);
  const toolkit = ar
    ? "أدواته: Python وTensorFlow وKeras وLangChain وRAG وFastAPI وDocker وMLflow وn8n وAWS وAzure، مع الشبكات (OSPF وVLAN وACL وNAT) والرؤية الحاسوبية ومعالجة اللغة."
    : "His toolkit is Python, TensorFlow, Keras, LangChain, RAG, FastAPI, Docker, MLflow, n8n, AWS and Azure, with networking (OSPF, VLANs, ACLs, NAT), computer vision and NLP.";
  if (/github|repo|repositor|مستودع|جيت هاب|جيتهاب/i.test(t))
    return ar
      ? "جيت هاب بتاعه github.com/MOHAMEDMETAWEA، فيه 41 مستودع عام، منهم MedAgent وDeep Learning Book RAG ومشروع التخرج للتعرف على الوجه."
      : "His GitHub is github.com/MOHAMEDMETAWEA, with 41 public repositories, including MedAgent, the Deep Learning Book RAG and the face recognition graduation project.";
  if (has("ccna") || has("ccnp"))
    return ar
      ? `مفيش شهادة CCNA على الموقع، ومحمد مش بيدّعي حاجة مش عنده. اللي عنده فعلاً مهارات شبكات مكتوبة في قسم المهارات: OSPF وRIP وEIGRP وVLANs وACLs وNAT وDHCP وSTP وEtherChannel، وnetauto-lab بيشتغل على راوترات FRR محاكاة (namespaces على جهاز واحد).`
      : "There is no CCNA certificate on the site and he does not claim one. What he does have is networking skills listed in the Skills section: OSPF, RIP, EIGRP, VLANs, ACLs, NAT, DHCP, STP and EtherChannel, practised on emulated FRR routers (namespaces on one machine) in netauto-lab.";
  const notHeld = NOT_HELD.find(has);
  if (notHeld)
    return ar
      ? `لأ، ${notHeld} مش في مهاراته. ${toolkit}`
      : `No, ${notHeld} is not on his skills list. ${toolkit}`;
  const held = HELD.find(([tok]) => has(tok));
  const NAMES: Record<string, string> = { aws: "AWS", azure: "Azure", fastapi: "FastAPI", n8n: "n8n", mlflow: "MLflow", ospf: "OSPF", vlan: "VLANs", acl: "ACLs", nat: "NAT", dhcp: "DHCP", stp: "STP", rag: "RAG", sql: "SQL", nlp: "NLP", mcp: "MCP", cctv: "CCTV", yolo: "YOLO", "ci/cd": "CI/CD", "power bi": "Power BI", "scikit-learn": "scikit-learn", sklearn: "scikit-learn", tensorflow: "TensorFlow", keras: "Keras", langchain: "LangChain", langgraph: "LangGraph", prometheus: "Prometheus", opencv: "OpenCV", jupyter: "Jupyter", gradio: "Gradio", streamlit: "Streamlit", supabase: "Supabase", telegram: "Telegram", hikvision: "Hikvision", cloudflare: "Cloudflare Workers", docker: "Docker", python: "Python", git: "Git", linux: "Linux", transformers: "Transformers", etherchannel: "EtherChannel", pandas: "pandas", numpy: "NumPy" };
  if (held) {
    const name = NAMES[held[0]] ?? held[0];
    return ar
      ? `أيوه، ${name} موجود في مهاراته: ${held[1]}. ${toolkit}`
      : `Yes, ${name} is in his toolkit: ${held[1]}. ${toolkit}`;
  }
  // What he actually does in the current job.
  if (/(what does he do at (we|telecom egypt)|duties|day to day|what is his role|شغله في we|بيشتغل ايه في we|ايه شغله في we|بيعمل ايه في we|مهامه)/.test(t))
    return ar
      ? "شغله في المصرية للاتصالات (WE) منفصل عن شغل الـAI، واللي على الموقع من شغله في الـAI هو سيرته الذاتية: تدريب Machine Learning في Cellula Technologies (فبراير–مارس ٢٠٢٥) والمشاريع اللي بيبنيها من الأول للآخر."
      : "His work at Telecom Egypt (WE) is separate from the AI work. The AI record on this site is his CV: an ML internship at Cellula Technologies (Feb to Mar 2025) and the AI projects he builds end to end.";
  if (/(certificat|شهادات|شهادة|كورسات|courses he has)/.test(t))
    return ar
      ? "أهم شهاداته: IBM AI Engineering، وDeep Learning Specialization من DeepLearning.AI، وAI Engineering Specialization، وAWS AI Practitioner، وGenerative AI Professional من DEPI، وAI & Machine Learning Bootcamp من Sprints × Microsoft. القائمة الكاملة في قسم الشهادات."
      : "His main certificates are IBM AI Engineering, the Deep Learning Specialization from DeepLearning.AI, the AI Engineering Specialization, AWS AI Practitioner, Generative AI Professional from DEPI, and the AI & Machine Learning Bootcamp from Sprints x Microsoft. The full list is in the Certifications section.";
  if (/(employer|company he works|experience|intern|work history|work now|works now|currently work|where does he work|worked before|previous job|شغله|شغل فين|خبرت|خبرة|وظيف|اشتغل|شغل قبل|شغال فين|شغال ايه|تدريب|بيشتغل فين|قبل كده)/.test(t))
    return ar
      ? "سيرته الذاتية فيها تدريب واحد: Machine Learning Intern في Cellula Technologies من فبراير لمارس ٢٠٢٥، نشر فيه ٣ موديلات ML كـREST APIs بـFlask وDocker واشتغل على predictive maintenance. وبيشتغل دوام كامل في المصرية للاتصالات (WE) وبيبني مشاريع الموقع جنب الشغل. مش بيدّعي سنين خبرة مهنية في الـAI أكتر من كده."
      : "His CV lists one internship: Machine Learning Intern at Cellula Technologies, Feb to Mar 2025, where he deployed 3 ML models as REST APIs with Flask and Docker and worked on predictive maintenance. He works full time at Telecom Egypt (WE) and builds the projects on this site alongside it. He does not claim years of professional AI experience beyond that.";
  if (/(full name|his name|what is his name|اسمه الكامل|الاسم الكامل|اسم محمد|اسمه ايه|ما هو اسم)/.test(t))
    return ar ? "محمد مصطفي مطاوع (Mohamed Mostafa Metawea)." : "Mohamed Mostafa Metawea (محمد مصطفي مطاوع).";
  if (/(what does (he|mohamed|mostafa|metawea) do|for a living|his job|current job|current role|current company|current position|job now|ماذا يعمل|يعمل ايه|يعمل إيه|شغله الحالي|وظيفته الحالية|بيشتغل إيه دلوقتي|بيشتغل ايه دلوقتي)/.test(t))
    return ar
      ? "بيشتغل دوام كامل في المصرية للاتصالات (WE) في مصر وبيبني مشاريع AI جنب الشغل. وقبل كده كان Machine Learning Intern في Cellula Technologies (فبراير–مارس ٢٠٢٥)، وده تدريب قديم مش شغله الحالي."
      : "He works full time at Telecom Egypt (WE) in Egypt and builds AI projects alongside it. Before that he was a Machine Learning Intern at Cellula Technologies (Feb to Mar 2025), which is a past internship, not his current role.";
  if (/(where does he live|where is he based|location|city|يسكن|ساكن فين|مكانه|عايش فين)/.test(t))
    return ar ? "محمد في ٦ أكتوبر، الجيزة، مصر." : "Mohamed is in 6 October City, Giza, Egypt.";
  if (/(strongest project|best project|most impressive|أقوى مشروع|احسن مشروع|أفضل مشروع)/.test(t))
    return ar
      ? "أقوى مشروع عنده AI Office: نظام وكلاء متعدد فيه ٤٣ مهارة ومجموعة اختبارات آلية، وبعض مهاراته معروضة للبيع على Agensi. بعده netauto-lab على راوترات FRR محاكاة (namespaces على جهاز واحد)."
      : "His strongest project is AI Office: a multi-agent office with 43 skills and 195 automated tests, with some skill playbooks listed for sale on Agensi. After that, netauto-lab on emulated FRR routers (namespaces on one machine).";
  if (/(who is mohamed|who's mohamed|about mohamed|about him|مين محمد|من هو محمد|محمد مين|عرفني بيه)/.test(t))
    return ar
      ? "محمد مصطفي مطاوع مهندس ذكاء اصطناعي من الجيزة، بكالوريوس هندسة اتصالات وإلكترونيات من جامعة ٦ أكتوبر (GPA ٣.٤٤). بيبني تطبيقات AI عملية، وسيرته الذاتية فيها تدريب واحد في Cellula Technologies (فبراير–مارس ٢٠٢٥)."
      : "Mohamed Mostafa Metawea is an AI engineer from Giza, with a B.Sc. in Communication & Electronics Engineering from October 6 University (GPA 3.44). He builds practical AI applications, and his CV lists one internship at Cellula Technologies (Feb to Mar 2025).";
  if (/(\bskills?\b|technolog|tools he|مهارات|بيستخدم إيه|مهارته)/.test(t))
    return ar
      ? "أهم مهاراته: Python وTensorFlow وKeras وLangChain وRAG وFastAPI وDocker، مع خبرة في الرؤية الحاسوبية ومعالجة اللغة والشبكات. القائمة الكاملة في قسم المهارات."
      : "His core skills are Python, TensorFlow, Keras, LangChain, RAG, FastAPI and Docker, with computer vision, NLP and networking alongside. The full list is in the Skills section.";
  if (EDUCATION_RE.test(t))
    return ar
      ? "بكالوريوس هندسة الاتصالات والإلكترونيات، جامعة ٦ أكتوبر، ٢٠٢٠–٢٠٢٥، GPA ٣.٤٤/٤.٠."
      : "B.Sc. in Communication & Electronics Engineering, October 6 University, 2020-2025, GPA 3.44/4.0.";
  if (/(graduat(?!ion project)|تخرج)/.test(t) && !/(graduation project|final year project|مشروع التخرج|مشروع تخرج)/.test(t))
    return ar ? "اتخرج من جامعة ٦ أكتوبر في هندسة الاتصالات والإلكترونيات، دفعة ٢٠٢٥." : "He graduated in 2025 from October 6 University, Communication & Electronics Engineering.";
  // "Vision-Language Models" is a project, not a question about the languages he speaks.
  if (/(which languages|what languages|does he speak|languages (does|can) he|speaks? (arabic|english)|يتكلم إيه|بيتكلم إيه|لغات بيتكلمها)/.test(t))
    return ar ? "عربي (لغته الأم) وإنجليزي." : "Arabic (native) and English.";
  if (/(contact|email|reach|hire|phone|whatsapp|تواصل|إيميل|ايميل|رقم|واتساب|أكلم|اكلم|كلمه|كلم محمد|أتواصل|اتواصل)/.test(t))
    return ar
      ? `تقدر تكلمه على ${CONTACT_EMAIL} أو واتساب ${CONTACT_PHONE.display}، وفيه زرار لمكالمة ١٥ دقيقة في الصفحة.`
      : `You can reach him at ${CONTACT_EMAIL} or WhatsApp ${CONTACT_PHONE.display}, and there is a 15-minute call button on the page.`;
  if (/(available|open to work|for work|hire him|hiring|متاح|متاح للشغل)/.test(t))
    return ar
      ? `أيوه، محمد متاح للعمل الآن لأدوار AI/ML وبيانات وشبكات في مصر، من المكتب أو هايبرد أو ريموت، ومدة الإشعار ${NOTICE_PERIOD_AR}. وفيه زرار لمكالمة ١٥ دقيقة في الصفحة.`
      : `Yes, he is available now for AI/ML, data and network engineering roles in Egypt, on site, hybrid or remote, with a ${NOTICE_PERIOD} notice period. There is a 15-minute call button on the page.`;
  return null;
}


const ARABIZI: [RegExp, string][] = [
  [/\b(etkharrag|atkharrag|tkharrag|t5arrag|kharrag|kharagt)\b/g, "تخرج"],
  [/\b(emta|imta|emata)\b/g, "امتى"],
  [/\b(wein|fein|fen|wen)\b/g, "فين"],
  [/\b(shoghl|shughl|sh8l|shoglo|shoghlo|shoghel)\b/g, "شغل"],
  [/\b(khabra|5ebra|khebra|khabrt)\b/g, "خبرة"],
  [/\b(gam3a|gam3aa|game3a|gam3aa|university)\b/g, "جامعة"],
  [/\b(seera|sira|seerah)\b/g, "سيرة"],
  [/\b(et3allem|et3alem|daras|dres|darast)\b/g, "دراس"],
  [/\b(mohamed|mohammed|m7amed|mohamad)\b/g, "محمد"],
  [/\b(3ayez|ayez|3awez|3awz)\b/g, "عايز"],
  [/\b(ezay|ezzay|ezayak|ezayk)\b/g, "ازيك"],
];
function arabizi(q: string): string {
  let out = q;
  for (const [re, ar] of ARABIZI) out = out.replace(re, ar);
  return out;
}

// The safety guard on its own: refusals and the facts that must never be wrong run before any model
// call, whether or not the keyword router is used.
function guard(q: string): string | null {
  const az = arabizi(q);
  return guardAnswer(az.toLowerCase().replace(/[\u061F?!.،]/g, " ").replace(/\s+/g, " ").trim(), isArabic(az));
}

function localAnswer(q: string): string | null {
  const az = arabizi(q);
  const t = az.toLowerCase().replace(/[\u061F?!.،]/g, " ").replace(/\s+/g, " ").trim();
  const ar = isArabic(az);
  const guarded = guardAnswer(t, ar);
  if (guarded) return guarded;
  const proj = PROJECTS.find((p) => {
    const names = [p.shortTitle, p.slug, p.title.split(" — ")[0], p.shortTitle.replace(/[()]/g, "")]
      .map((x) => x.trim().toLowerCase().replace(/[()]/g, "").replace(/\s+/g, " "))
      .filter((n) => n.length >= 6);
    if (names.some((n) => t.includes(n))) return true;
    const words = p.shortTitle.toLowerCase().replace(/[()]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    return words.length > 0 && words.every((w) => t.includes(w));
  });
  if (proj) {
    const arDesc = AR[proj.description];
    const arTitle = AR[proj.title];
    if (ar) {
      // The Arabic map gives some projects the same paragraph as both their title and their description,
      // so the title line is printed only when it is a real, short title. Never twice.
      const head = arTitle && arTitle !== arDesc && arTitle.length < 80 ? `${arTitle}\n` : "";
      // One block per answer: the description already carries what the project is, its stack and its
      // status, so nothing is appended after it. No second list, no restated status, no orphan line.
      return `${head}${arDesc ?? proj.description}`;
    }
    return `${proj.title}\n${proj.description}`;
  }
  // How many projects: a count question is answered from the array the page renders, never by the
  // model counting a list in prose - that is how the same question came back 23 once and 24 once.
  if (/(how many projects|number of projects|total projects|count of projects|projects (are|is) (there|on)|كام مشروع|كم مشروع|عدد المشاريع)/.test(t)) {
    return ar
      ? `الموقع فيه ${PROJECTS.length} مشروع، وكل واحد ليه صفحة بتقول هو إيه ووضعه.`
      : `The site lists ${PROJECTS.length} projects, each with its own page saying what it is and how finished it is.`;
  }
  if (/(what projects|which projects|list.*projects|his projects|projects has he|projects did he|any projects|المشاريع|مشاريع|ايه المشاريع|إيه المشاريع)/.test(t)) {
    const names = PROJECTS.map((p) => p.shortTitle).join(" · ");
    return ar
      ? `عنده ${PROJECTS.length} مشروع على الموقع، وكل واحد له صفحة بتقول هو إيه ووضعه: ${names}.`
      : `He has ${PROJECTS.length} projects on the site, each with a page that says what it is and how finished it is: ${names}.`;
  }
  const facts = factsAnswer(t, ar);
  if (facts) return facts;
  return null;
}

// Known male voices by platform (iOS/macOS, Windows, Android, Chrome) and the female names that must
// never be picked. The choice is cached per language so every reply uses the same voice.
const MALE_NAMES: Record<"en" | "ar", string[]> = {
  en: ["Google UK English Male", "Google US English Male", "Microsoft Guy", "Microsoft David", "Microsoft Mark",
       "Microsoft Ryan", "Aaron", "Alex", "Daniel", "Arthur", "Fred", "Rishi", "Oliver", "Thomas", "Gordon",
       "Lee", "Junior", "Ralph", "Albert", "Tom"],
  ar: ["Maged", "Majed", "Muhammad", "Mohammed", "Hamza", "Tarik", "Tariq", "Yousef", "Omar", "Khalid", "Nasser", "Ali"],
};
const FEMALE_NAMES = /(samantha|karen|moira|tessa|victoria|fiona|serena|susan|zira|hazel|catherine|amy|emma|joanna|salli|kendra|kimberly|ivy|nicole|aria|jenny|michelle|allison|ava|female|woman|salma|laila|layla|zeina|huda|sana|amira|nora|maryam|fatima|hala|dalia|rana|reem|mona|nour|yasmin|sara|sarah)/i;
const voiceCache: Partial<Record<"en" | "ar", SpeechSynthesisVoice>> = {};
function pickMaleVoice(syn: SpeechSynthesis, lang: "en" | "ar"): SpeechSynthesisVoice | undefined {
  if (voiceCache[lang]) return voiceCache[lang];
  const voices = syn.getVoices();
  if (!voices.length) return undefined; // list not loaded yet: ask again next time, do not cache a default
  const pool = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (!pool.length) return undefined; // this device cannot speak the language at all
  // Ranked, not first-match. "Maged" is the iOS Arabic voice and the one people call robotic, so it is
  // the last resort rather than the default it used to be, and a neural or Google Arabic voice wins
  // when the platform has one.
  const score = (v: SpeechSynthesisVoice) => {
    const n = v.name.toLowerCase();
    let s = 0;
    if (lang === "ar") {
      if (/maged|majed/.test(n)) s -= 10;
      if (/google|neural|enhanced|premium|siri/.test(n)) s += 6;
      if (/laila|layla|salma|zeina|hala|amira|sana|maryam/.test(n)) s += 4;
      if (MALE_NAMES.ar.some((m) => n.includes(m.toLowerCase()))) s += 1;
    } else {
      if (/google uk english male|google us english|microsoft (guy|davis|ryan|mark)/.test(n)) s += 4;
      if (MALE_NAMES.en.some((m) => n.includes(m.toLowerCase()))) s += 1;
    }
    if (FEMALE_NAMES.test(v.name)) s -= 3;
    if (v.localService) s += 1;
    return s;
  };
  const chosen = pool.slice().sort((a, b) => score(b) - score(a))[0];
  if (chosen) voiceCache[lang] = chosen;
  return chosen;
}

// A Latin word inside an Arabic sentence gets its own isolated run, so the sentence reads straight
// through instead of the Latin and the Arabic punctuation interleaving.
const LATIN_RUN = /[A-Za-z][A-Za-z0-9&./+#@-]*(?:[ ][A-Za-z][A-Za-z0-9&./+#@-]*)*/g;
const isoRuns = (s: string) =>
  /[\u0600-\u06FF]/.test(s) && s.indexOf("\u2068") === -1
    ? s.replace(LATIN_RUN, (m) => `\u2068${m}\u2069`).replace(/\u0648\u2068/g, "\u0648 \u2068")
    : s;
const stripIso = (s: string) => s.replace(/[\u2068\u2069]/g, "");

const SECTION_LINES: Record<string, string> = {
  hero: "Oh! Hi! I'm Hamo. I'll show you around Mohamed's portfolio.",
  about: "Mohamed is an AI engineer. B.Sc. in Communication & Electronics Engineering, October 6 University, GPA 3.44/4.0.",
  skills: "Python, TensorFlow, Keras, LangChain, RAG, FastAPI, Docker. The full list is right here.",
  projects: "Real repos with real code. Team projects are labelled as team projects.",
  experience: "Machine Learning Intern at Cellula Technologies, Feb to Mar 2025.",
  certifications: "IBM AI Engineering, Deep Learning Specialization, AWS AI Practitioner and more.",
  contact: "Want to talk to Mohamed? The links are right here.",
};

// Same lines in Arabic for the /ar page, in Hamo's own voice.
const SECTION_LINES_AR: Record<string, string> = {
  intro: "أنا حمو، مساعد محمد على الموقع. أقدر أجاوبك عن شغله ومشاريعه وسيرته الذاتية، بالعربي أو بالإنجليزي. اسألني زي ما تحب.",
  hero: "أهلًا! أنا حمو، هوريك الموقع.",
  about: "محمد مهندس ذكاء اصطناعي، بكالوريوس هندسة اتصالات وإلكترونيات من جامعة أكتوبر ٦ بتقدير ٣.٤٤ من ٤.",
  skills: "Python وTensorFlow وKeras وLangChain وRAG وFastAPI وDocker. القائمة الكاملة هنا.",
  projects: "مشاريع بكود حقيقي، والمشاريع الجماعية مكتوب عليها إنها جماعية.",
  experience: "تدريب في تعلّم الآلة في Cellula Technologies، من فبراير لمارس ٢٠٢٥.",
  certifications: "IBM AI Engineering وDeep Learning Specialization وAWS AI Practitioner وغيرها.",
  contact: "عايز تتكلم مع محمد؟ اللينكات هنا.",
};
// The line Hamo says on landing, before anyone has asked anything: a full introduction, not just his name.
const LANDING_EN = "I'm Hamo, Mohamed's AI assistant. Ask me anything about his experience and projects.";
const LANDING_AR = "أنا حمو، مساعد محمد الذكي. اسألني أي حاجة عن خبرته ومشاريعه";

const onArabicPage = () => {
  try { const p = window.location.pathname; return p === "/ar" || p.startsWith("/ar/"); } catch { return false; }
};

const SECTION_ORDER = ["hero", "about", "skills", "projects", "experience", "certifications", "contact"];

const CHIPS: { label: string; ar: string; q: string; arq: string }[] = [
  { label: "Skills", ar: "المهارات", q: "skills", arq: "إيه مهاراته؟" },
  { label: "Projects", ar: "المشاريع", q: "projects", arq: "إيه المشاريع اللي عنده؟" },
  { label: "Experience", ar: "الخبرة", q: "experience", arq: "إيه خبرته في الشغل؟" },
  { label: "Education", ar: "التعليم", q: "education", arq: "إيه دراسته؟" },
  { label: "Certifications", ar: "الشهادات", q: "certifications", arq: "عنده إيه شهادات؟" },
  { label: "MedAgent", ar: "MedAgent", q: "medagent", arq: "كلمني عن MedAgent" },
  { label: "Contact", ar: "التواصل", q: "contact", arq: "أتواصل معاه إزاي؟" },
];

function verifiedOverride(q: string): string | null {
  // Answers for projects where the AI worker still repeats old, unverified figures. These match the audited repos.
  const t = q.toLowerCase();
  const ar = /[\u0600-\u06FF]/.test(q);
  const rules: [RegExp, string, string][] = [
    [/heart|cardio|قلب/, "The Heart Disease project is a student prototype, not a clinical tool. The notebooks use logistic regression and random forest and report about 63% accuracy on a small 43-row test set. It has a simple Streamlit demo.", "مشروع أمراض القلب نموذج تجريبي من مشاريع الدراسة وليس أداة طبية. استخدم الانحدار اللوجستي وRandom Forest وبلغت الدقة حوالي ٦٣% على مجموعة اختبار صغيرة (٤٣ صف). فيه واجهة Streamlit بسيطة للتجربة."],
    [/\bface|attendance|liveness|spoof|وجه|حضور/, "The face recognition attendance system is a graduation project (grade A) built with OpenCV and the dlib face_recognition library, a Flask admin dashboard and attendance logs. It includes a liveness check based on open-source Silent-Face-Anti-Spoofing models. It is a prototype and its accuracy has not been independently measured.", "نظام الحضور بالتعرف على الوجه مشروع تخرج (تقدير A) باستخدام OpenCV ومكتبة dlib face_recognition ولوحة تحكم Flask وسجلات حضور، وفيه فحص حيوية مبني على نماذج Silent-Face-Anti-Spoofing المفتوحة. هو نموذج تجريبي ولم تُقَس دقته بشكل مستقل."],
    [/toxic|toxicity|سمية/, "The comment toxicity project is a multi-label classifier (TensorFlow/Keras, Jigsaw dataset). In the notebook it reaches a macro AUC of 0.985 and a macro F1 of 0.42. Rare classes such as threat and identity_hate were not learned.", "مشروع كشف سمية التعليقات مصنف متعدد التصنيفات (TensorFlow/Keras وبيانات Jigsaw). في الـnotebook وصل macro AUC إلى 0.985 وmacro F1 إلى 0.42، والفئات النادرة مثل threat وidentity_hate لم يتعلمها النموذج."],
    [/(assistant|n8n|مساعد).*(cost|saving|save|\$|توفير|تكلفة|دولار)|(cost|saving|save|\$|توفير|تكلفة|دولار).*(assistant|n8n|مساعد)/, "The AI Personal Assistant is an n8n prototype. It moved to free-tier APIs, which removes paid-API costs. The saving is an estimate, not a measured figure.", "المساعد الشخصي نموذج تجريبي على n8n. انتقل لواجهات مجانية فاختفت تكلفة الـAPI المدفوعة، لكن التوفير تقدير وليس رقمًا مقاسًا."],
  ];
  for (const [re, en, arText] of rules) if (re.test(t)) return ar ? arText : en;
  return null;
}

const subscribeNoop = () => () => {};
const getTrue = () => true;
const getFalse = () => false;
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DROP = 72;
function setElPos(el: HTMLElement, x: number, y: number) {
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}
// The worker this widget talks to. Production keeps the default; a preview build overrides it with
// NEXT_PUBLIC_HAMO_API (next.config.ts derives that from VERCEL_ENV=preview), so a branch preview can
// never send its traffic to the production worker.
const HAMO_API = process.env.NEXT_PUBLIC_HAMO_API || "https://hamo-api.mohamedmostafametawea.workers.dev";

export function Buddy({ answer, context }: Props) {
  // Warm lines in the language he was spoken to, for small talk and for the moments the AI is unreachable.
  const isAr = (q: string) => /[\u0600-\u06FF]/.test(q);
  const lagLine = (q: string) => isAr(q)
    ? `السؤال ده مش موجود في سجل محمد، ومش هخمّن. ابعتله على ${CONTACT_EMAIL} وهو يرد عليك بنفسه.`
    : `That one is not in his record, so I will not guess at it. Email ${CONTACT_EMAIL} and he will answer it himself.`;
  // Off-portfolio chat gets a fixed line in the visitor's language: no model text reaches the page.
  const smallTalk = (q: string): string | null => {
    const t = q.toLowerCase().trim();
    const ar = isAr(q);
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    // Identity and "what else" answered here, so the off-topic gate cannot swallow them.
    if (/^(who are you|what are you|are you mohamed|انت مين|إنت مين|مين انت|انت محمد)/i.test(t))
      return ar
        ? "أنا حمو، مساعد محمد على الموقع. عارف مشاريعه وسيرته، وبجاوب الزوار هنا."
        : "I'm Hamo, Mohamed's assistant on this site. I know his projects and his CV, and I answer visitors here.";
    if (/(what else|anything else|tell me more|ايه تاني|إيه تاني|تاني ايه|حاجة تانية|قولي تاني)/i.test(t)) {
      // Rotate through the pool instead of picking at random, so two asks in a row never repeat a line.
      const pool = ar
        ? [
            "فيه netauto-lab: أتمتة شبكات على ٣ راوترات FRR محاكاة (namespaces على جهاز واحد)، templates وdiff وdry run، وبعدها تحقق من OSPF وBGP.",
            "MedAgent: ReAct agent واحد بـ١٤ أداة إكلينيكية، فرز عربي وإنجليزي، ومبني على قاعدة معرفة مع فحص red flags.",
            "عنده نظام حضور بالتعرف على الوجه من مشروع التخرج بتقدير A، مع فحص liveness.",
            "وفي الداتا: classifier لسمية التعليقات بـmacro AUC ٠.٩٨٥، وبروتوتايب لخطر الشريان التاجي بدقة حوالي ٦٣%.",
            "AI Office v2.0: ٤٣ مهارة ومجموعة اختبارات آلية، بروتوتايب شغال فعلاً.",
          ]
        : [
            "Then there is netauto-lab: network automation on 3 emulated FRR routers (namespaces on one machine), templates and diff first, then OSPF and BGP checks.",
            "MedAgent: one ReAct agent with 14 clinical tools, bilingual triage, grounded in a knowledge base with red-flag checks.",
            "He built a face recognition attendance system for his graduation project, grade A, with liveness detection.",
            "On the data side: a comment toxicity classifier at macro AUC 0.985, and a heart disease prototype at about 63%.",
            "AI Office v2.0: 43 bundled skills and 195 automated tests, a working prototype.",
          ];
      const line = pool[elseTurnRef.current % pool.length];
      elseTurnRef.current += 1;
      return line;
    }
    if (/^(hi|hey|hello|yo|sup|good (morning|evening|afternoon))( hamo| mohamed)?[\s!.,]*$/.test(t) || /^(اهلا|أهلا|هاي|السلام عليكم|ازيك|إزيك|صباح الخير|مساء الخير|ازيك يا حمو|إزيك يا حمو)/.test(t))
      return ar ? pick(["أهلاً بيك! أنا حمو، مساعد محمد الذكي. عامل إيه النهاردة؟", "أهلاً! حمو معاك. تحب نتكلم عن شغل محمد ولا نبدأ بكلام خفيف؟"]) : pick(["Hey! I'm Hamo, Mohamed's AI assistant. How's your day going?", "Hey there! Hamo here. Want the tour of Mohamed's work, or just a chat?"]);
    if (/(عامل ايه|عامل إيه|اخبارك|أخبارك|ازيك|إزيك|how are you|how's it going|how are things|what's up|whats up|كيف حالك)/.test(t))
      return ar ? pick(["الحمد لله، ماشي الدنيا. أنت عامل إيه؟", "تمام الحمد لله، بشتغل وبسأل الناس عن شغل محمد كتير. أنت أخبارك؟"]) : pick(["Pretty good, thanks for asking. How about you?", "Doing well, busy talking about Mohamed's work all day. How are you?"]);
    if (/(thanks|thank you|thx|شكرا|شكراً|متشكر)/.test(t))
      return ar ? pick(["العفو يا صاحبي، أي وقت.", "ولا يهمك، أنا موجود لو حبيت تسأل تاني."]) : pick(["Anytime!", "No problem at all, glad to help."]);
    if (/(tell me about yourself|who are you|من أنت|مين انت|مين أنت|عرفني بنفسك)/.test(t))
      return ar ? "أنا حمو، مساعد محمد الذكي على البورتفوليو. بعرف شغله ومشاريعه وأنا اللي برد على الناس هنا. لو سألتني أنا مين: أنا مش محمد، أنا مساعده اللي فاهم شغله كويس." : "I'm Hamo, Mohamed's AI assistant on this portfolio. I know his work inside out and I answer visitors here. To be clear: I'm not Mohamed himself, I'm the assistant who knows his work well.";
    if (/(joke|funny|نكتة|ضحكني|هزر)/.test(t))
      return ar ? pick(["مرة واحد ذكاء اصطناعي دخل مطعم، الجرسون قاله تحب تاكل إيه؟ قاله: عندك داتا؟", "أنا مش بحكي نكت كتير، بس ساعات بحس إن الـGPU بيضحك عليّا لما بطلب منه يشتغل بكرة الصبح."]) : pick(["A neural net walks into a bar. The bartender says 'what'll it be?' It says: 'whatever's in the training set.'", "I'd tell you a joke about overfitting, but you've probably heard it before."]);
    return null;
  };
  const offline = (q: string) => {
    // The dates of the current job come from the same data the page renders, so an answer
    // offline or under quota cannot contradict the Experience card.
    if (/(when did (he|mohamed) (start|join)|since when|start date|how long has he been (at|working)|امتى بدأ|إمتى بدأ|من امتى|من إمتى|بقاله قد ايه)/i.test(q))
      return /[\u0600-\u06FF]/.test(q)
        ? `محمد بيشتغل ${ROLE_TITLE} في ${ROLE_COMPANY} من ${ROLE_PERIOD}.`
        : `Mohamed is ${ROLE_TITLE} at ${ROLE_COMPANY}, ${ROLE_PERIOD}.`;
    const fixed = verifiedOverride(q);
    if (fixed) return fixed;
    const loc = localAnswer(q);
    if (loc) return loc;
    const t = q.toLowerCase();
    const map: [RegExp, string][] = [
      [/medagent|triage/, "medagent"], [/skill|python|tensorflow|langchain|stack|technolog|tools/, "skills"],
      [/project|built|build|portfolio/, "projects"], [/experience|intern|cellula|work|job|employ/, "experience"],
      [/educat|degree|universit|study|gpa|graduat/, "education"], [/certif|course|coursera|ibm|training/, "certifications"],
      [/contact|email|phone|reach|hire|linkedin|github/, "contact"],
    ];
    for (const [re, k] of map) if (re.test(t)) return answer(k);
    return answer(q);
  };
  const [thinking, setThinking] = useState(false);
  const booted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const reduce = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getFalse);
  const [open, setOpen] = useState(false);
  // Where the panel sat when it was opened. The panel is anchored to the mascot, so anything that
  // moves him moves the box the visitor is typing into. Once open, the panel is rendered fixed at
  // these coordinates for the life of the session and only a close clears them.
  const [panelAnchor, setPanelAnchor] = useState<{ side: "above" | "below"; left: number; width: number; maxHeight: number } | null>(null);
  const launcherRef = useRef<HTMLDivElement | null>(null);
  // On a phone the panel is a sheet whose height follows its content, so the orb is placed against
  // the sheet's measured top edge rather than a guessed fraction of the viewport.
  const [sheetTop, setSheetTop] = useState<number | null>(null);
  const [phone, setPhone] = useState(false);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const pathname = usePathname();
  const onAr = pathname === "/ar" || pathname.startsWith("/ar/") || pathname === "/ar.html";
  // The project page the visitor is standing on, if any. A question that names no project - "أقدر"
  // أجربه؟", "is it live?" - is about this project, so the local layer is told which page it is on.
  // Both /projects/<slug> and /ar/projects/<slug> land here; every other page passes null and the
  // answers there are exactly what they were.
  const pageProjectSlug = (() => {
    const m = (pathname || "").match(/\/projects\/([a-z0-9-]+)/i);
    return m ? m[1] : null;
  })();
  const elseTurnRef = useRef(0);
  const phoneRef = useRef(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const [input, setInput] = useState("");
  const [spokenKey, setSpokenKey] = useState<string | null>(null);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Voice: a visitor can talk to him instead of typing, and he answers out loud and then keeps
  // listening, so the whole thing works as a spoken conversation. Nothing is spoken until the
  // visitor asks for it.
  const [listening, setListening] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  // One state name for the whole orb: face, ring, badge and the mic button all read from it, so the
  // four states cannot drift apart into "the ring says one thing and the mouth another".
  // One set of words for the state, used by the badge and by the live region, so a screen reader never
  // hears a vocabulary the page does not show. Idle has a word too: without it the return to rest is
  // silent, which is the one a blind visitor most needs after a failed turn.
  const stateWord = (st: "idle" | "listening" | "thinking" | "talking" | "failed") =>
    onAr
      ? st === "listening" ? "بسمعك" : st === "thinking" ? "بفكر" : st === "talking" ? "بتكلم" : st === "failed" ? "مش سامعك" : "جاهز"
      : st === "listening" ? "Listening" : st === "thinking" ? "Thinking" : st === "talking" ? "Speaking" : st === "failed" ? "Can't hear" : "Ready";
  // Failed is the last word, not the first: an old failure note must not keep the face accusing itself
  // while it is listening, thinking or talking. The note still shows as text; the face follows what he
  // is doing now.
  const orbState: "idle" | "listening" | "thinking" | "talking" | "failed" = listening
    ? "listening"
    : thinking
      ? "thinking"
      : talking
        ? "talking"
        : voiceNote
          ? "failed"
          : "idle";
  // The mic is only offered where the browser can actually hear the visitor.
  const [voiceOk, setVoiceOk] = useState(false);
  const handsFreeRef = useRef(false);
  useEffect(() => { handsFreeRef.current = handsFree; }, [handsFree]);
  // Set when the question came in through the mic. Hands-free is a conversation, so it has to survive
  // the recording and the answer: a turn that came from the microphone keeps the mic loop open.
  const fromVoiceRef = useRef(false);
  const micRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const sendRef = useRef<(q: string) => void>(() => {});
  const afterSpeak = useRef<() => void>(() => {});
  // Hands-free: one tap opens the microphone and it stays open. The session object is the microphone;
  // it is not React state because a render must never reopen it.
  const sessionRef = useRef<Session | null>(null);
  const playingRef = useRef(false);
  playingRef.current = playing;
  const resumeWatch = useRef<number | null>(null);

  const stopAudio = () => {
    const a = audioRef.current;
    if (a) { a.pause(); a.currentTime = 0; }
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setPlaying(false);
    setTalking(false);
  };
  // Plays only after a tap. The element is "unlocked" synchronously inside the tap (needed by Safari and some desktop
  // browsers, which reject play() once the lazy clip chunk has loaded asynchronously).
  const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  const unlock = () => {
    const a = audioRef.current ?? new Audio();
    audioRef.current = a;
    if (a.paused && !a.src) { a.src = SILENT; a.play().catch(() => { /* ignore */ }); }
    return a;
  };
  const playKey = (key: string, force = false) => {
    if (!FAMILY[key]) return;
    if (playing && !force) { stopAudio(); return; }
    const a = unlock();
    a.onended = () => { setPlaying(false); setIntroPlaying(false); afterSpeak.current(); };
    a.onerror = () => { setPlaying(false); setIntroPlaying(false); };
    const go = (src: string) => { a.src = src; a.currentTime = 0; a.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); setIntroPlaying(false); }); };
    if (clipCache[key]) go(clipCache[key]);
    else loadClip(key).then((src) => { if (src) go(src); else { setPlaying(false); setIntroPlaying(false); } });
  };
  // Free-typed answers have no recorded clip, so they use the browser's own voice (free, no server). Tap only.
  // One male voice per language, picked once and kept for the whole visit: no female voice is ever used,
  // and the voice does not change between replies.
  // Plays a URL and reports through the same state the other audio paths use.
  // onFail is what happens when the file is not there: a clip that 404s must not throw, stall the turn
  // or leave the microphone shut. The caller decides - the Arabic branch animates the mascot instead,
  // which is exactly what it does for an answer that has no recording at all.
  const playSrc = (src: string, onFail?: () => void) => {
    const a = unlock();
    const fail = () => { setPlaying(false); setTalking(false); if (onFail) onFail(); else afterSpeak.current(); };
    a.onended = () => { setPlaying(false); setTalking(false); afterSpeak.current(); };
    a.onerror = fail;
    a.src = src; a.currentTime = 0;
    return a.play().then(() => { setPlaying(true); setTalking(true); }).catch(fail);
  };
  const speakText = (text: string, force = false, intent?: string) => {
    // The Arabic path never reaches the device synthesiser. A fixed answer plays its recorded clip; an
    // answer with no recording is shown as text with the mascot animating. That is what ends the
    // English voice reading Arabic letters, and it holds on every device, including the ones with no
    // Arabic voice installed.
    if (onArabicPage()) {
      if (playing && !force) { stopAudio(); return; }
      // Intent first: the clip belongs to the question, not to the words of the answer, so re-wording
      // an answer can never silence it. The text lookup stays as a second chance for fixed sentences.
      const byIntent = clipUrlFor(intent);
      if (byIntent) {
        // A clip that is not on the server yet (ar-28 and ar-29 land after this commit) falls back to
        // exactly the no-recording path: text on screen, the mascot animating, the turn finishing.
        void playSrc(byIntent, () => {
          setTalking(true);
          setPlaying(true);
          window.setTimeout(() => { setTalking(false); setPlaying(false); afterSpeak.current(); }, Math.min(5000, 900 + text.length * 35));
        });
        return;
      }
      void import("@/components/buddy/clips-ar").then(({ CLIPS_AR }) => {
        const clip = CLIPS_AR[text];
        if (clip) { void playSrc(clip); return; }
        setTalking(true);
        setPlaying(true);
        window.setTimeout(() => { setTalking(false); setPlaying(false); afterSpeak.current(); }, Math.min(5000, 900 + text.length * 35));
      });
      return;
    }
    const syn = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!syn) return;
    // A tap on "Listen" while he is talking stops him; his own reply in hands-free mode always plays.
    if (playing && !force) { stopAudio(); return; }
    const ar = /[\u0600-\u06ff]/.test(text);
    const clean = stripIso(text).replace(/[*_`#]/g, "").slice(0, 700);
    const u = new SpeechSynthesisUtterance(clean);
    const lang: "en" | "ar" = ar ? "ar" : "en";
    const best = pickMaleVoice(syn, lang);
    const anyVoices = syn.getVoices().length > 0;
    // No voice for this language on this device - which is most desktops for Arabic. Handing Arabic
    // text to an English voice is what "الصوت بايظ خالص" sounds like, so he does not speak at all: the
    // answer is on screen, the mascot moves as if he were talking, and the conversation carries on.
    // An empty list means the browser has not loaded its voices yet, which is not the same thing: then
    // he speaks with the language tag and lets the browser choose.
    if (!best && anyVoices) {
      setTalking(true);
      setPlaying(true);
      window.setTimeout(() => {
        setTalking(false);
        setPlaying(false);
        afterSpeak.current();
      }, Math.min(5000, 900 + clean.length * 35));
      return;
    }
    if (best) u.voice = best;
    u.lang = best?.lang || (ar ? "ar-EG" : "en-US");
    // Pitch 1 and a slightly slower rate: a lowered pitch on a synthetic voice is what makes it sound
    // broken, and Arabic needs the extra moment.
    u.rate = 0.95;
    u.pitch = 1;
    u.onend = () => { setPlaying(false); setTalking(false); afterSpeak.current(); };
    u.onerror = () => { setPlaying(false); setTalking(false); afterSpeak.current(); };
    syn.cancel();
    syn.speak(u);
    setPlaying(true);
    setTalking(true);
  };
  const listen = () => { if (spokenKey) playKey(spokenKey); else if (spokenText) speakText(spokenText); };

  // First-visit welcome card: asks before playing anything.
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  // The intro card never opens on its own: it used to sit over whatever media was on screen. It opens
  // when the visitor points at him, and only until they have seen it once.
  const maybeWelcome = () => {
    if (open || caption || phoneRef.current || welcome) return;
    try { if (localStorage.getItem("hamo-intro-seen")) return; } catch { /* ignore */ }
    setWelcome(true);
  };
  useEffect(() => { if (welcome) idle(() => { void loadClip("intro"); }); }, [welcome]);
  // Keep the intro card off the project grid: close it the moment the visitor scrolls away from the hero.
  useEffect(() => {
    if (!welcome) return;
    const onScroll = () => { if (window.scrollY > 240) setWelcome(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [welcome]);
  // Auto-dismiss the welcome card so it stops covering page content.
  useEffect(() => {
    if (!welcome) return;
    const t = setTimeout(() => setWelcome(false), 12000);
    return () => clearTimeout(t);
  }, [welcome]);
  useEffect(() => { if (open) idle(() => { ["skills", "experience", "medagent"].forEach((k) => { void loadClip(k); }); }); }, [open]);
  const closeWelcome = () => {
    try { localStorage.setItem("hamo-intro-seen", "1"); } catch { /* ignore */ }
    stopAudio();
    setIntroPlaying(false);
    setWelcome(false);
  };
  const playIntro = () => {
    try { localStorage.setItem("hamo-intro-seen", "1"); } catch { /* ignore */ }
    setIntroPlaying(true);
    if (onArabicPage()) { setIntroPlaying(false); speakText(SECTION_LINES_AR.intro); return; }
    playKey("intro");
  };

  // Stop any voice when the tab goes to the background.
  useEffect(() => {
    const h = () => { if (document.hidden) { const a = audioRef.current; if (a) { a.pause(); a.currentTime = 0; } setPlaying(false); setIntroPlaying(false); } };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);



  const glRef = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState(false);
  const talkRef = useRef(false);
  useEffect(() => { talkRef.current = talking || playing; }, [talking, playing]);
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; }, [open]);
  const drop = useRef<HTMLDivElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const lastSection = useRef<string>("");
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Boot: the droplet is always there, and it greets by itself on every load.
  useEffect(() => {
    // The mic is offered wherever it can work: the server route needs no browser recogniser at all.
    const id = requestAnimationFrame(() => {
      setVoiceOk(!!sttEndpoint() || speechInputSupported());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // 3D orb: lazy WebGL after first paint. Falls back to the CSS orb on low-end, reduced-motion or no WebGL.
  useEffect(() => {
    if (!booted || reduce) return;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency || 4) <= 3 || (nav.deviceMemory || 4) <= 2) return;
    let stop: (() => void) | null = null;
    let dead = false;
    const t = setTimeout(() => {
      import("./orbgl").then((m) => {
        if (dead || !glRef.current) return;
        stop = m.startOrb(glRef.current, () => talkRef.current, () => setGl(false));
        if (stop) setGl(true);
      }).catch(() => { /* keep the CSS orb */ });
    }, 2200);
    return () => { dead = true; clearTimeout(t); if (stop) stop(); };
  }, [booted, reduce]);

  const say = useCallback((text: string, hold = 6500) => {
    if (typeTimer.current) clearInterval(typeTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setCaption(text);
    setTyped("");
    setTalking(true);
    let i = 0;
    const step = reduce ? text.length : 3;
    typeTimer.current = setInterval(() => {
      i += step;
      setTyped(text.slice(0, i));
      if (i >= text.length) {
        if (typeTimer.current) clearInterval(typeTimer.current);
        setTalking(false);
      }
    }, 18);
    return hold;
  }, [reduce]);

  const hideLater = useCallback((ms: number) => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setCaption(null), ms);
  }, []);

  // Droplet landing: the full introduction with the splash, voice on first gesture (autoplay is tried first).
  useEffect(() => {
    if (!booted) return;
    const t = setTimeout(() => { if (!openRef.current) { const h = say(onArabicPage() ? LANDING_AR : LANDING_EN, 6500); hideLater(h > 6500 ? 6500 : h); } }, reduce ? 300 : 1250);
    let done = false;
    try { if (sessionStorage.getItem("hamo-hi")) done = true; } catch { /* ignore */ }
    let armed = false;
    const events = ["pointerdown", "keydown", "touchend", "click"] as const;
    const disarm = () => { events.forEach((e) => window.removeEventListener(e, onGesture, true)); armed = false; };
    const playHi = () => {
      if (done) return Promise.resolve();
      if (!hiCache) return Promise.reject(new Error("not loaded"));
      const a = new Audio(hiCache);
      return a.play().then(() => { done = true; try { sessionStorage.setItem("hamo-hi", "1"); } catch { /* ignore */ } });
    };
    function onGesture(ev: Event) {
      const tgt = ev.target as Element | null;
      if (tgt && tgt.closest && tgt.closest(".buddy-root")) { disarm(); return; }
      disarm();
      playHi().catch(() => { /* ignore */ });
    }
    if (!done) idle(() => { void loadHi(); });
    const start = setTimeout(() => {
      if (done) return;
      if (!hiCache) { void loadHi().then(() => { if (!done && hiCache) playHi().catch(() => { if (!done) { armed = true; events.forEach((e) => window.addEventListener(e, onGesture, true)); } }); }); return; }
      playHi().catch(() => {
        if (done) return;
        armed = true;
        events.forEach((e) => window.addEventListener(e, onGesture, true));
      });
    }, reduce ? 300 : 900);
    const giveUp = setTimeout(() => { if (armed) disarm(); }, 20000);
    return () => { clearTimeout(t); clearTimeout(start); clearTimeout(giveUp); if (armed) disarm(); };
  }, [booted, reduce]);

  // Greeting starts on its own shortly after load, no click needed.
  useEffect(() => {
    if (!booted) return;
    const t = setTimeout(() => {
      if (openRef.current) return;
      try { if (!localStorage.getItem("hamo-intro-seen")) return; } catch { /* ignore */ }
      const hold = say((onArabicPage() ? SECTION_LINES_AR : SECTION_LINES).hero);
      hideLater(hold + 2500);
    }, 700);
    return () => clearTimeout(t);
  }, [booted, say, hideLater]);

  // Eyes follow the pointer.
  useEffect(() => {
    let raf = 0;
    let px = 0, py = 0;
    const apply = () => {
      raf = 0;
      const d = drop.current;
      const e = eyes.current;
      if (!d || !e) return;
      const r = d.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 220);
      e.style.setProperty("--ex", `${(dx / dist) * 4.5 * k}px`);
      e.style.setProperty("--ey", `${(dy / dist) * 4 * k}px`);
      d.style.setProperty("--ry", `${(dx / dist) * 14 * k}deg`);
      d.style.setProperty("--rx", `${-(dy / dist) * 12 * k}deg`);
      d.style.setProperty("--gx", `${(dx / dist) * 3 * k}px`);
      d.style.setProperty("--gy", `${(dy / dist) * 3 * k}px`);
    };
    // One update per frame at most, and none while the tab is hidden.
    const look = (cx: number, cy: number) => {
      if (document.hidden) return;
      px = cx; py = cy; lastLook = Date.now();
      if (!raf) raf = requestAnimationFrame(apply);
    };
    let lastLook = 0;
    // Idle glances when nobody is moving a pointer.
    const idle = setInterval(() => {
      if (Date.now() - lastLook < 4000 || document.hidden) return;
      const a = Math.random() * Math.PI * 2;
      const d = drop.current;
      const r = d ? d.getBoundingClientRect() : null;
      if (!r) return;
      const cx = r.left + r.width / 2 + Math.cos(a) * 160;
      const cy = r.top + r.height / 2 + Math.sin(a) * 120;
      look(cx, cy);
      lastLook = 0;
    }, 3200);
    const m = (ev: MouseEvent) => look(ev.clientX, ev.clientY);
    const t = (ev: TouchEvent) => ev.touches[0] && look(ev.touches[0].clientX, ev.touches[0].clientY);
    window.addEventListener("mousemove", m);
    window.addEventListener("touchmove", t, { passive: true });
    return () => { if (raf) cancelAnimationFrame(raf); clearInterval(idle); window.removeEventListener("mousemove", m); window.removeEventListener("touchmove", t); };
  }, []);

  // Scroll captions: one short line per section, using only facts shown on the page.
  useEffect(() => {
    if (!booted) return;
    const els = SECTION_ORDER.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const ratios = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => ratios.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let best = "";
        let bestR = 0;
        ratios.forEach((r, id) => { if (r > bestR) { bestR = r; best = id; } });
        if (best && best !== lastSection.current) {
          lastSection.current = best;
          if (!openRef.current && best !== "hero") {
            const hold = say((onArabicPage() ? SECTION_LINES_AR : SECTION_LINES)[best]);
            hideLater(hold + 1500);
          }
        }
      },
      { threshold: [0.15, 0.35, 0.6] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [booted, say, hideLater]);

  useLayoutEffect(() => {
    if (!(phone && open)) { setSheetTop(null); return; }
    const el = rootRef.current?.querySelector<HTMLElement>('[role="dialog"]');
    if (!el) return;
    const read = () => setSheetTop(Math.round(el.getBoundingClientRect().top));
    read();
    // The sheet springs into place, so the first measurement catches it mid-flight. Read it again
    // once it has settled, or the orb ends up overlapping the sheet it is meant to sit above.
    const t = window.setTimeout(read, 420);
    return () => window.clearTimeout(t);
  }, [phone, open]);

  // The panel is part of the mascot, not a second floating box: it is positioned against his own box
  // (below), so wherever he is, the panel opens beside him, and anything that moves him moves the
  // panel with him. All this computes is which side has room, how tall it may get, and how far it
  // slides sideways so it never leaves the viewport or hides under the fixed header.
  useLayoutEffect(() => {
    if (!open || phoneRef.current) { setPanelAnchor(null); return; }
    const el = launcherRef.current;
    if (!el) { setPanelAnchor(null); return; }
    const lr = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const m = 12;
    const gap = 12;
    const width = Math.min(288, vw - m * 2);
    let navBottom = 0;
    document.querySelectorAll<HTMLElement>("header, header > *, nav").forEach((h) => {
      if (rootRef.current?.contains(h)) return;
      const st = window.getComputedStyle(h);
      if (st.position !== "sticky" && st.position !== "fixed") return;
      const r = h.getBoundingClientRect();
      if (r.height > 10 && r.top < vh * 0.25) navBottom = Math.max(navBottom, r.bottom);
    });
    const roomAbove = lr.top - gap - (navBottom + m);
    const roomBelow = vh - m - (lr.bottom + gap);
    const side: "above" | "below" = roomAbove >= Math.min(260, vh * 0.4) || roomAbove >= roomBelow ? "above" : "below";
    const room = Math.max(80, side === "above" ? roomAbove : roomBelow);
    const maxHeight = Math.round(Math.max(80, Math.min(room, vh * 0.72)));
    const centered = (DROP - width) / 2;
    const left = Math.round(Math.min(Math.max(centered, m - lr.left), Math.max(m - lr.left, vw - m - width - lr.left)));
    setPanelAnchor({ side, left, width, maxHeight });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The last few turns, sent with each message so a follow-up ("and what about netauto-lab?") reaches
  // the worker with the conversation it belongs to.
  const turnsRef = useRef<{ role: "user" | "assistant"; content: string }[]>([]);
  // The project this conversation is about. A follow-up ("كام صورة في الدقيقة؟") has no project
  // name in it, so without this the assistant asks which project it already answered about.
  const lastProjectRef = useRef<string | null>(null);

  const ask = (label: string, q: string, aq?: string) => {
    stopAudio();
    const qq = aq || q;
    const text = localAnswer(qq) ?? answer(qq);
    // The recorded clips are English. On the Arabic page the answer is spoken in Arabic instead.
    if (onArabicPage()) { setSpokenKey(null); setSpokenText(text); }
    else { setSpokenKey(q); setSpokenText(null); }
    setAsked(label);
    say(text);
    // The chip's own intent is what finds the recording: "skills" plays the skills clip whatever the
    // answer text happens to say today.
    if (onArabicPage()) speakText(text, true, q);
    else playKey(q, true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  };

  // What the visitor has open right now. When a project dialog is up, Hamo answers about that
  // project without being told which one.
  const openProject = () => {
    const el = [...document.querySelectorAll<HTMLElement>('[role="dialog"], [aria-modal="true"]')]
      .find((d) => !rootRef.current?.contains(d));
    if (!el) return null;
    const title = (el.querySelector("h1, h2, h3, [data-title]")?.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120);
    const body = (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1600);
    if (!title && body.length < 40) return null;
    return { title, body };
  };

  // One path in for both ways of asking: the typed box and the microphone both land here.
  const send = async (raw: string) => {
    const q = raw.trim().slice(0, 300);
    if (!q || thinking) return;
    setVoiceNote(null);
    stopAudio();
    setSpokenKey(null);
    setSpokenText(null);
    setAsked(q);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    // A short command ("وريني المشاريع", "open medagent") is an instruction, not a question: the page
    // moves at once and he says what he did, instead of sending it to the model and waiting for it.
    // A greeting is a greeting. "عامل إيه" shares a word with the contact vocabulary, so it was being
    // routed as a contact request and answered with the email address instead of hello. Greetings never
    // navigate and never act: they get a line back and nothing else.
    const greetProbe = q
      .replace(/[\u0623\u0625\u0622]/g, "\u0627")
      .replace(/[\u060C\u061F?!.,]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    if (GREETING_RE.test(greetProbe)) {
      const arabic = /[\u0600-\u06FF]/.test(q);
      const line = arabic
        ? "\u0623\u0647\u0644\u064B\u0627! \u0623\u0646\u0627 \u062D\u0645\u0648\u060C \u0645\u0633\u0627\u0639\u062F \u0645\u062D\u0645\u062F. \u062A\u062D\u0628 \u0623\u0639\u0631\u0641\u0643 \u0639\u0644\u0649 \u0634\u063A\u0644\u0647\u060C \u0648\u0644\u0627 \u0646\u0628\u062F\u0623 \u0645\u0646 \u0645\u0634\u0631\u0648\u0639 \u0645\u0639\u064A\u0646\u061F"
        : "Hey! I'm Hamo, Mohamed's assistant. Want the short version of his work, or shall we start from a project?";
      setSpokenKey(null);
      setSpokenText(line);
      setThinking(false);
      say(line);
      turnsRef.current = [...turnsRef.current, { role: "user" as const, content: q }, { role: "assistant" as const, content: line }].slice(-6);
      return;
    }
    const act = routeAction(q, /[\u0600-\u06FF]/.test(q));
    if (act) {
      const arabic = /[\u0600-\u06FF]/.test(q);
      const line = arabic ? act.sayAr : act.sayEn;
      // Silence, now. Everything that can still make a sound is stopped and the microphone closes:
      // "اسكت" ends the conversation, it does not only mute one answer.
      if (act.kind === "stop") {
        window.speechSynthesis?.cancel();
        stopAudio();
        micRef.current?.stop();
        sessionRef.current?.stop();
        sessionRef.current = null;
        try { sessionStorage.removeItem("hamo-handsfree"); } catch { /* ignore */ }
        setHandsFree(false);
        handsFreeRef.current = false;
        setListening(false);
        setThinking(false);
        setVoiceNote(null);
        setSpokenText(null);
        return;
      }
      // The last answer again, same words, same voice.
      if (act.kind === "repeat") {
        const last = spokenText;
        setThinking(false);
        if (last) speakText(last, true);
        else sessionRef.current?.resume();
        return;
      }
      // Everything else is a real action on the page - the same anchor, path or section the visitor
      // would press himself. It lives in the voice module so there is one implementation of "open
      // WhatsApp" and that is the one that gets tested.
      if (act.kind !== "intro") {
        const effect = performAction(act);
        // A hand-off or a navigation takes the page away from the conversation: the mail app opens,
        // the project page loads, the CV downloads. The answer never finishes in those turns, so the
        // microphone is re-armed on a timer instead of waiting for speech that will not end.
        if (
          effect.moved &&
          (act.kind === "project" || act.kind === "lang" || act.kind === "cv" || act.kind === "book" || (act.kind === "contact" && act.open))
        ) {
          sessionRef.current?.handoff();
        }
      }
      if (act.kind === "intro") {
        if (onArabicPage()) speakText(SECTION_LINES_AR.intro, true);
        else playKey("intro", true);
      }
      setSpokenKey(null);
      setSpokenText(line);
      setThinking(false);
      say(line);
      if ((handsFreeRef.current || fromVoiceRef.current) && act.kind !== "intro") {
        setHandsFree(true);
        handsFreeRef.current = true;
        // The action's own id is the intent: "email" plays the email line, "cv-network" the network CV.
        const intent = act.kind === "cv" ? act.id : act.kind === "contact" ? (act.focus ?? "contact") : act.kind;
        speakText(line, true, intent);
      }
      turnsRef.current = [...turnsRef.current, { role: "user" as const, content: q }, { role: "assistant" as const, content: line }].slice(-6);
      return;
    }
    setThinking(true);
    setTyped("…");
    // Before any model call: the safety guard and small talk. Everything else, including what counts
    // as on-topic, belongs to the worker; the keyword router is only the offline fallback.
    const namedNow = matchProjectSlug(q);
    if (namedNow) lastProjectRef.current = namedNow;
    const guarded = guard(q) ?? buddyLocalAnswer(q, pageProjectSlug ?? lastProjectRef.current);
    const st = guarded ? null : smallTalk(q);
    // "Where did he study?" in Arabic ("فين درس؟") is answered here, from the audited education fact, so the
    // worker never gets the chance to read "درس" as "lesson".
    const eduQ = guarded || st ? null : (EDUCATION_ASK_RE.test(arabizi(q).toLowerCase().replace(/[\u061F?!.،]/g, " ").replace(/\s+/g, " ").trim()) ? localAnswer(q) : null);
    const ov = guarded ?? st ?? eduQ;
    let a: string | null = ov ?? null;
    let capped = false;
    try {
      if (a) throw new Error("local");
      const arQ = /[\u0600-\u06FF]/.test(q);
      // A project name travels to the worker as the name the worker knows, in either language, so
      // the answer is about the project the visitor named - including when the name is a letter or
      // two off or the Arabic spaces are missing.
      const q2 = withProjectNames(q);
      const proj = openProject() ?? (context ? { title: context.title, body: context.body } : null);
      // The worker owns Hamo's voice, his rules, the on-topic gate and every fact about Mohamed. The
      // widget sends only what the worker cannot know: the page the visitor has open and their message.
      const brief = proj
        ? `The visitor has the project "${proj.title}" open. Its page says: ${proj.body.slice(0, 600)}\n\nTheir message: ${q}`
        : q2;
      // A capped worker (429, quota, or the Workers AI daily allocation) cannot answer a retry, so it
      // gets one attempt. Retries stay for empty answers and refusals, where a second try can land.
      const ask = async (bodyRaw: string) => {
        // The worker gets the same generated facts the page renders, so a model answer cannot drift
        // from the numbers on the site. How Hamo answers now lives in src/lib/hamo-prompt.ts, with the
        // rest of the site's content, so a change to his voice ships with the site instead of waiting on
        // a hand edit in the worker.
        const body = `${bodyRaw}\n\n[${FACTS_TEXT}${sectionsFor(bodyRaw, proj?.title)}]${hamoPrompt(arQ)}`;
        const ctl = new AbortController();
        const to = setTimeout(() => ctl.abort(), 8000);
        try {
          const r = await fetch(HAMO_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: arQ ? `${body}\n(Reply in Arabic, in the same language as the question.)` : body, history: turnsRef.current.slice(-6) }), signal: ctl.signal });
          const d = await r.json();
          if (r.status === 429 || (d && d.fallback && /capped|429|4006|allocation|quota|global/i.test(String(d.reason || "")))) capped = true;
          return d && typeof d.answer === "string" ? d.answer.trim() : "";
        } catch { return ""; } finally { clearTimeout(to); }
      };
      let got = await ask(brief);
      for (let attempt = 0; attempt < 1 && !capped && (!got || /i (can ?not|can't|cannot) (comply|help with that)|i'm sorry, but i can/i.test(got)); attempt++) {
        await new Promise((r) => setTimeout(r, 900));
        got = await ask(proj ? `About the project "${proj.title}": ${q2}` : q2);
      }
      if (got && !capped && arQ && !/[\u0600-\u06FF]/.test(got)) {
        const again = await ask(`أجب بالعربية فقط على هذا السؤال:\n${q}`);
        got = again && /[\u0600-\u06FF]/.test(again)
          ? again
          : "أنا حمو، مساعد محمد على الموقع. أقدر أجاوبك عن مشاريعه أو خبرته أو مهاراته، ولو السؤال برة السجل بقول ماعنديش الإجابة.";
      }
      if (got && !capped && !arQ && /[\u0600-\u06FF]/.test(got)) {
        const again = await ask(`Answer in English only: ${q}`);
        if (again && !/[\u0600-\u06FF]/.test(again)) got = again;
      }
      if (got) a = got;
    } catch {}
    setThinking(false);
    // A capped worker (quota wall) cannot answer, so the visitor gets the site's own facts
    // instead of an apology; the worker's honest message is only the last resort.
    const localAns = capped ? offline(q) : null;
    let base = localAns || a || offline(q);
    // An English question never gets an Arabic answer: if the retry did not fix it, the site answers itself.
    // The test is whether the question contains Arabic, not whether it starts with it: "MedAgent شغال؟"
    // opens with a Latin project name, so a starts-with test called it English and replaced its Arabic
    // answer with the offline block.
    const qIsArabic = /[\u0600-\u06FF]/.test(q);
    if (!qIsArabic && /[\u0600-\u06FF]/.test(base)) base = offline(q) || base;
    let fin = finaliseAnswer(q, base, qIsArabic, offline(q) || "");
    // Last gate before anything is shown: an Arabic question never gets an English answer, whatever the worker returned.
    if (/[\u0600-\u06FF]/.test(q) && !/[\u0600-\u06FF]/.test(fin)) {
      fin = "أنا حمو، مساعد محمد على الموقع. أقدر أجاوبك عن مشاريعه أو خبرته أو مهاراته، ولو السؤال برة السجل بقول ماعنديش الإجابة.";
    }
    // Remember the turn, so the next message carries this conversation to the worker.
    turnsRef.current = [...turnsRef.current, { role: "user" as const, content: q }, { role: "assistant" as const, content: fin }].slice(-6);
    setSpokenText(fin);
    say(fin);
    // Hands-free: he says the answer himself and opens the mic again, so a visitor can keep talking
    // without touching the page, the way the assistant in the clip he sent behaves.
    if (handsFreeRef.current || fromVoiceRef.current) {
      setHandsFree(true);
      handsFreeRef.current = true;
      speakText(fin, true);
    }
    fromVoiceRef.current = false;
  };
  useEffect(() => { sendRef.current = send; });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || thinking) return;
    fromVoiceRef.current = false;
    setInput("");
    void send(q);
  };

  // The mic: press once and talk. Where the browser has no speech input the button is not shown and
  // the typed box works exactly as before.
  // The mic: press once and talk. Where a transcription route is configured the clip is recorded and
  // sent, because the browser's own recogniser cannot hear Arabic on a phone. Where it is not, the
  // browser recogniser is used, which is fine for English on a desktop. The typed box sits under both.
  // Hands-free mode: one tap, then the microphone stays open for the session. He listens, decides where
  // the sentence ended, acts, answers, and is listening again before the answer has stopped echoing.
  // A spoken stop or the same button closes it.
  const beginHandsFree = () => {
    if (sessionRef.current) return;
    const ar = onArabicPage();
    setVoiceNote(null);
    // The route hears Arabic on a phone; the browser's own recogniser does not. So while a route is
    // configured, hands-free runs on the recorder engine and the recogniser is never the engine - the
    // comment above this function has said so all along, and the call was not doing it.
    const session = startSession(ar ? "ar" : "en", {
      onState: (state) => {
        if (state === "listening") { setListening(true); setThinking(false); }
        else if (state === "thinking") { setListening(false); setThinking(true); }
        else if (state === "off") { setListening(false); setThinking(false); setHandsFree(false); handsFreeRef.current = false; }
      },
      onPartial: (t) => setInput(t),
      onUtterance: (t) => {
        setInput("");
        setThinking(false);
        fromVoiceRef.current = true;
        void sendRef.current(t);
        // If a turn produces no sound at all, the microphone still has to come back: this is the net
        // under every branch of send() that returns without speaking.
        if (resumeWatch.current) window.clearTimeout(resumeWatch.current);
        resumeWatch.current = window.setTimeout(() => {
          if (handsFreeRef.current && !playingRef.current) sessionRef.current?.resume();
        }, 2500);
      },
      onError: (code) => {
        if (code === "mic-blocked") {
          setVoiceNote(ar ? "المتصفح مش سامح بالميكروفون. اسمح له من إعدادات الموقع." : "The browser blocked the microphone. Allow it in the site settings.");
        } else if (code === "no-mic") {
          setVoiceNote(ar ? "مفيش ميكروفون على الجهاز ده." : "There is no microphone on this device.");
        } else if (code === "quota-out" || code === "session-cap") {
          // Close the session before the sentence lands, so the page never shows a live microphone
          // next to a message saying the microphone is not available. The message and the control
          // have to agree, or the visitor reads it as a mic that listens and refuses to answer.
          endHandsFree();
          setVoiceNote(code === "quota-out"
            ? ar ? "المايك خلص حصته النهاردة. اكتب سؤالك وأنا أجاوبك." : "The mic has used today's allowance. Type your question and I will answer it."
            : ar ? "المايك وصل حده في الزيارة دي. اكتب سؤالك وأنا أجاوبك." : "That is the mic's limit for this visit. Type your question and I will answer it.");
          inputRef.current?.focus();
        } else if (code === "busy") {
          setVoiceNote(ar ? "السيرفر مشغول دلوقتي، بجرّب أسمعك تاني…" : "The transcriber is busy just now, trying again…");
        } else if (code === "no-speech") {
          // Silence is not an error in a conversation: he simply keeps listening.
        }
      },
      onEnd: () => {
        setHandsFree(false);
        handsFreeRef.current = false;
        setListening(false);
        setThinking(false);
      },
    }, { engine: sttEndpoint() ? "recorder" : undefined });
    if (!session) {
      setVoiceNote(ar ? "المتصفح ده مش بيدعم الميكروفون. اكتب سؤالك عادي." : "This browser has no speech input. Type your question instead.");
      return;
    }
    sessionRef.current = session;
    setHandsFree(true);
    handsFreeRef.current = true;
    setListening(true);
    // A navigation reloads the page. Remembering that the visitor left the microphone open is what
    // makes "افتح مشروع كذا" continue the conversation on the project page instead of ending it.
    try { sessionStorage.setItem("hamo-handsfree", "1"); } catch { /* ignore */ }
  };

  const endHandsFree = () => {
    try { sessionStorage.removeItem("hamo-handsfree"); } catch { /* ignore */ }
    if (resumeWatch.current) { window.clearTimeout(resumeWatch.current); resumeWatch.current = null; }
    sessionRef.current?.stop();
    sessionRef.current = null;
    setHandsFree(false);
    handsFreeRef.current = false;
    setListening(false);
    setThinking(false);
    setInput("");
  };

  const startListening = () => {
    const ar = onArabicPage();
    setVoiceNote(null);
    const stt = sttEndpoint();
    if (stt) {
      setListening(true);
      // The route is the only listener here. A spent allowance, or a visit that has used its share of
      // it, comes back as a named error and the page says so in one line instead of handing the clip to
      // the browser's recogniser, which mishears Arabic badly enough that a wrong answer looks broken.
      transcribeWithFallback(stt, ar ? "ar" : "en", (recording) => setListening(recording))
        .then((text) => {
          setListening(false);
          const said = (text || "").trim();
          if (!said) {
            setHandsFree(false);
            setVoiceNote(ar ? "مسمعتش حاجة. دوس على الميك واتكلم تاني." : "I did not hear anything. Press the mic and say it again.");
            return;
          }
          setInput("");
          fromVoiceRef.current = true;
          void sendRef.current(said);
        })
        .catch((err: unknown) => {
          // The module names every failure, so a visitor who said nothing is told that instead of
          // being told the recording broke. Each message ends with the typed box, which always works.
          setListening(false);
          setHandsFree(false);
          const code = err instanceof Error ? err.message : "";
          const note =
            code === "mic-blocked"
              ? ar ? "المتصفح مش سامح بالميكروفون. اسمح له من إعدادات الموقع، أو اكتب سؤالك." : "The browser blocked the microphone. Allow it in the site settings, or type instead."
              : code === "no-mic" || code === "no-recorder"
                ? ar ? "مفيش ميكروفون على الجهاز ده. اكتب سؤالك عادي." : "There is no microphone on this device. Type your question instead."
                : code === "no-speech" || code === "empty-clip" || code === "empty-text"
                  ? ar ? "مسمعتش حاجة. دوس على الميك واتكلم تاني." : "I did not hear anything. Press the mic and say it again."
                  : code === "quota-out"
                    ? ar ? "المايك خلص حصته النهاردة. اكتب سؤالك وأنا أجاوبك." : "The mic has used today's allowance. Type your question and I will answer it."
                    : code === "session-cap"
                      ? ar ? "المايك وصل حده في الزيارة دي. اكتب سؤالك وأنا أجاوبك." : "That is the mic's limit for this visit. Type your question and I will answer it."
                  : code === "busy"
                    ? ar ? "مش قادر أسمعك من السيرفر دلوقتي. اكتب سؤالك، أو جرّب تاني بعد شوية." : "I could not hear you through the server just now. Type your question, or try again in a moment."
                    // This browser has no speech recognition at all (Firefox). Saying the recording failed
                    // would blame their microphone for something the browser cannot do, so they are told
                    // the truth in one line and the typed box is right there.
                    : code === "type-instead"
                      ? ar ? "المتصفح ده مش بيسجل كلام. اكتب سؤالك وأنا أجاوبك." : "This browser cannot record speech. Type your question and I will answer it."
                      : ar ? "مش قادر أسجل صوتك دلوقتي. اكتب سؤالك عادي." : "I could not record that. Type your question instead.";
          setVoiceNote(note);
          if (code === "quota-out" || code === "session-cap") inputRef.current?.focus();
        });
      return;
    }
    if (!speechInputSupported()) {
      setHandsFree(false);
      setVoiceNote(ar ? "المتصفح ده مش بيدعم الميكروفون. اكتب سؤالك عادي." : "This browser has no speech input. Type your question instead.");
      return;
    }
    micRef.current?.abort();
    const l = startVoiceInput(ar ? "ar" : "en", {
      onPartial: (t) => setInput(t),
      onState: (on) => setListening(on),
      onError: (code) => {
        // Any failure leaves the button green again: a red button with nothing listening is the one
        // state a visitor must never be left in.
        setListening(false);
        setHandsFree(false);
        if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") {
          setVoiceNote(ar ? "المتصفح مش سامح بالميكروفون. اسمح له من إعدادات الموقع، أو اكتب سؤالك." : "The browser blocked the microphone. Allow it in the site settings, or type instead.");
        }
      },
      onEmpty: () => {
        setListening(false);
        setHandsFree(false);
        setVoiceNote(ar ? "مسمعتش حاجة. دوس على الميك واتكلم تاني." : "I did not hear anything. Press the mic and say it again.");
      },
      onFinal: (t) => {
        if (ar && !/[\u0600-\u06FF]/.test(t) && /[a-zA-Z]/.test(t)) {
          setInput("");
          setHandsFree(false);
          setVoiceNote(ar ? "المتصفح ده مش سامع العربي صح. اكتب سؤالك، أو استخدم كروم على الكمبيوتر." : "This browser could not hear the Arabic. Type your question instead.");
          return;
        }
        setInput("");
        fromVoiceRef.current = true;
        void sendRef.current(t);
      },
    });
    if (!l) {
      setHandsFree(false);
      setVoiceNote(ar ? "المتصفح مش بيدعم الميكروفون. اكتب سؤالك عادي." : "This browser has no speech input. Type your question instead.");
      return;
    }
    micRef.current = l;
  };
  // After every answer - spoken, played from a clip, or text-only because the device has no voice for
  // it - the microphone opens again by itself. This is the whole difference between a conversation and
  // pressing a button each time.
  useEffect(() => {
    afterSpeak.current = () => {
      if (!handsFreeRef.current) return;
      if (sessionRef.current) sessionRef.current.resume();
      else startListening();
    };
  });
  useEffect(() => () => { micRef.current?.abort(); sessionRef.current?.stop(); }, []);

  // Came back to a page the visitor had left with the microphone open: open it again by itself.
  useEffect(() => {
    let wasOn = false;
    try { wasOn = sessionStorage.getItem("hamo-handsfree") === "1"; } catch { /* ignore */ }
    if (!wasOn) return;
    const t = window.setTimeout(() => { beginHandsFree(); }, 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => () => {
    if (typeTimer.current) clearInterval(typeTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  // Hamo drifts through the free space of the page and a visitor can grab him and drop him anywhere.
  const rootRef = useRef<HTMLDivElement>(null);
  const solvedRef = useRef<{ stale: boolean; place: { left: number; top: number; tail: string } | null }>({ stale: true, place: null });
  const posRef = useRef({ x: 24, y: 0 });
  const [pos, setPos] = useState({ x: 24, y: 0 });
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean; id: number } | null>(null);
  const draggingRef = useRef(false);
  const dragRaf = useRef(0);
  const dragPending = useRef<{ x: number; y: number } | null>(null);
  const justDragged = useRef(false);
  const [ready, setReady] = useState(false);
  const [pinned, setPinned] = useState(false);

  // Where he starts on a page he has not been moved on: a clear gap near the bottom of the screen,
  // never on a sentence, a control or a project card.
  const initialSpot = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const xs = [8, vw - DROP - 8, Math.round((vw - DROP) / 2), Math.round(vw * 0.25), Math.round(vw * 0.75)];
    // Start from the bottom of the hero band when there is one: that strip is the calmest place on a
    // first screen, and it keeps him off the heading that now sits just under the fold.
    const hero = document.querySelector("#hero");
    const heroBottom = hero ? Math.round(hero.getBoundingClientRect().bottom) : vh;
    const startY = Math.max(8, Math.min(vh - DROP - 16, heroBottom - DROP - 16));
    const ys: number[] = [];
    for (let y = startY; y >= 8; y -= 24) ys.push(y);
    for (const y of ys) for (const x of xs) if (isFree(x, y)) return { x, y };
    for (const y of ys) for (let x = 8; x <= vw - DROP - 8; x += 24) if (isFree(x, y)) return { x, y };
    // Nothing is fully clear: take the spot that covers the fewest controls, low on the page first,
    // rather than dropping him blindly into a corner that may hold a play button or a menu.
    let best = { x: 8, y: Math.max(8, vh - DROP - 16) };
    let bestScore = Infinity;
    for (const y of ys) for (let x = 8; x <= vw - DROP - 8; x += 24) {
      let s = 0;
      for (const o of avoidRef.current) if (x + DROP > o.l && x < o.r && y + DROP > o.t && y < o.b) s += 10;
      for (const o of textRef.current) if (x + DROP > o.l && x < o.r && y + DROP > o.t && y < o.b) s += 1;
      if (s < bestScore) { bestScore = s; best = { x, y }; if (s === 0) return best; }
    }
    return best;
  };

  const clampTo = (x: number, y: number) => ({
    x: Math.max(8, Math.min(x, window.innerWidth - DROP - 8)),
    y: Math.max(8, Math.min(y, window.innerHeight - DROP - 8)),
  });
  // Interactive controls he must never park on: buttons, links, nav items, form fields.
  const avoidRef = useRef<{ l: number; t: number; r: number; b: number }[]>([]);
  // Body copy on a phone: he never comes to rest on a sentence, so the drift keeps to the gaps.
  const textRef = useRef<{ l: number; t: number; r: number; b: number }[]>([]);
  const dialogRef = useRef<{ l: number; t: number; r: number; b: number }[]>([]);
  const dialogOpenRef = useRef(false);
  const refreshAvoid = () => {
    const root = rootRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Any dialog the site opens (a project card, the mobile menu) owns the screen: he never captions over it.
    const dialogs: { l: number; t: number; r: number; b: number }[] = [];
    document.querySelectorAll<HTMLElement>('[role="dialog"], [aria-modal="true"]').forEach((el) => {
      if (root && root.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || st.opacity === "0") return;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      dialogs.push({ l: r.left - 10, t: r.top - 10, r: r.right + 10, b: r.bottom + 10 });
    });
    dialogRef.current = dialogs;
    dialogOpenRef.current = dialogs.length > 0;
    const out: { l: number; t: number; r: number; b: number }[] = [];
    document.querySelectorAll<HTMLElement>('a[href], button, [role="button"], input, select, textarea, summary, video, iframe, [role="slider"], [role="tab"]').forEach((el) => {
      if (root && root.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || st.opacity === "0") return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      out.push({ l: r.left - 6, t: r.top - 6, r: r.right + 6, b: r.bottom + 6 });
    });
    // Anything the page marks as a badge cluster or a headline block is off limits too: he may sit in
    // the gaps, never on the words a visitor reads first.
    document.querySelectorAll<HTMLElement>("[data-hamo-avoid]").forEach((el) => {
      if (root && root.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || st.opacity === "0") return;
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 10) return;
      out.push({ l: r.left - 10, t: r.top - 10, r: r.right + 10, b: r.bottom + 10 });
    });
    avoidRef.current = out;
    // A fixed bar at the top of the page is off limits everywhere, the gentle drift included, not only
    // where he is first placed.
    document.querySelectorAll<HTMLElement>("header, header > *, nav").forEach((el) => {
      if (root && root.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.position !== "sticky" && st.position !== "fixed") return;
      const r = el.getBoundingClientRect();
      if (r.height > 10 && r.top < vh * 0.25) out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    });
    try { textRef.current = textRects(); } catch { textRef.current = []; }
    Reflect.set(window, "__hamoDbg", { texts: textRef.current.length, controls: avoidRef.current.length, textsInView: textRef.current.filter((r) => r.b < window.innerHeight && r.t > 0).length });
    solvedRef.current.stale = true;
  };
  // Text only: a launcher over a decorative image is fine, over a sentence it is not.
  const isTextFree = (x: number, y: number) => {
    const r = x + DROP;
    const b = y + DROP;
    for (const o of textRef.current) if (r > o.l && x < o.r && b > o.t && y < o.b) return false;
    return true;
  };
  const nearestTextFree = (x: number, y: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (let ty = 8; ty <= vh - DROP - 8; ty += 16) {
      for (let tx = 8; tx <= vw - DROP - 8; tx += 16) {
        if (!isTextFree(tx, ty)) continue;
        const dd = Math.abs(tx - x) + Math.abs(ty - y);
        if (dd < bestD) { bestD = dd; best = { x: tx, y: ty }; }
      }
    }
    return best;
  };
  const isFree = (x: number, y: number) => {
    const l = x;
    const t = y;
    const r = x + DROP;
    const b = y + DROP;
    for (const o of avoidRef.current) {
      if (r > o.l && l < o.r && b > o.t && t < o.b) return false;
    }
    for (const o of textRef.current) {
      if (r > o.l && l < o.r && b > o.t && t < o.b) return false;
    }
    for (const o of dialogRef.current) {
      if (r > o.l && l < o.r && b > o.t && t < o.b) return false;
    }
    return true;
  };

  // The closest spot to (x, y) that is clear of words, controls and media. Used on phones, where
  // every pixel is content and he has to move rather than overlap.
  const nearestFree = (x: number, y: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (let ty = vh - DROP - 8; ty >= 8; ty -= 24) {
      for (let tx = 8; tx <= vw - DROP - 8; tx += 24) {
        if (!isFree(tx, ty)) continue;
        const dd = Math.abs(tx - x) + Math.abs(ty - y);
        if (dd < bestD) { bestD = dd; best = { x: tx, y: ty }; }
      }
    }
    return best;
  };

  // Text blocks the speech bubble should not sit on top of (headings, copy, list lines).
  const textRects = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const out: { l: number; t: number; r: number; b: number }[] = [];
    const mark = (el: HTMLElement) => {
      if (rootRef.current && rootRef.current.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || st.opacity === "0") return;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 12) return;
      if (r.right < 0 || r.left > vw || r.bottom < 0 || r.top > vh) return;
      // A small margin so he clears a heading edge instead of grazing it.
      const pad = 6;
      out.push({ l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad });
    };
    document.querySelectorAll<HTMLElement>("main p, main h1, main h2, main h3, main li, main figcaption, main small, main label, main [class*='caption']").forEach((el) => {
      if (rootRef.current && rootRef.current.contains(el)) return;
      const st = window.getComputedStyle(el);
      mark(el);
    });
    // Media blocks: a poster, a video or a figure is content he must not sit on either.
    document.querySelectorAll<HTMLElement>("main img, main video, main figure").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 80 || r.height < 60) return;
      mark(el);
    });
    // Buttons and links are page controls (Code on GitHub, Book a call, CV download): never cover them.
    document.querySelectorAll<HTMLElement>("a[href], button, [role='button']").forEach((el) => {
      mark(el);
    });
    // Copy set in a plain div rather than a paragraph: the hero role line is one, and he must not sit on it.
    document.querySelectorAll<HTMLElement>("main div").forEach((el) => {
      if (el.children.length > 0) return;
      const txt = (el.textContent || "").trim();
      if (txt.length < 4) return;
      mark(el);
    });
    // Small print that is not a paragraph: tag chips, labels, timestamps, captions made of spans.
    document.querySelectorAll<HTMLElement>("main span").forEach((el) => {
      // A badge is an icon plus a word: children that are only icons still make it small print.
      if (Array.from(el.children).some((c) => c.tagName.toLowerCase() !== "svg")) return;
      const txt = (el.textContent || "").trim();
      if (txt.length < 2) return;
      mark(el);
    });
    // The floating icon chips around the hero portrait are decoration, but he must not sit on them either.
    document.querySelectorAll<HTMLElement>("main .fx-fa, main .fx-fb, main .fx-fc").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      if (r.right < 0 || r.left > vw || r.bottom < 0 || r.top > vh) return;
      out.push({ l: r.left - 12, t: r.top - 12, r: r.right + 12, b: r.bottom + 12 });
    });
    return out;
  };

  // The bubble is part of the pair. It always sits GAP px from his head (the brief caps this at
  // 24px), and when nothing clean fits where he stands, the two of them move together to a spot
  // that does, instead of the bubble flying off to a corner on its own.
  const GAP = 12;
  const COMPACT = 46;
  type Rect = { l: number; t: number; r: number; b: number };
  const bubbleSizeRef = useRef({ w: 288, h: 96 });
  const compactRef = useRef(false);
  const [compact, setCompact] = useState(false);
  const userPlacedRef = useRef(false);
  const placedRef = useRef(false);

  const hitRect = (a: Rect, b: Rect) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0;
  const overlapArea = (a: Rect, b: Rect) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

  // Every placement keeps the bubble inside the 24px anchoring cap, above him or beside him.
  const placementsFor = (p: { x: number; y: number }, bw: number, bh: number, d: number) => [
    { left: p.x, top: p.y - GAP - bh, tail: "bottom-left" },
    { left: p.x + d - bw, top: p.y - GAP - bh, tail: "bottom-right" },
    { left: p.x + d + GAP, top: p.y, tail: "left-top" },
    { left: p.x + d + GAP, top: p.y + d - bh, tail: "left-bottom" },
    { left: p.x - GAP - bw, top: p.y, tail: "right-top" },
    { left: p.x - GAP - bw, top: p.y + d - bh, tail: "right-bottom" },
    { left: p.x, top: p.y + d + GAP, tail: "top-left" },
    { left: p.x + d - bw, top: p.y + d + GAP, tail: "top-right" },
  ];

  useEffect(() => {
    const onSize = () => { phoneRef.current = window.innerWidth < 640 || window.innerHeight < 520; setPhone(phoneRef.current); setVp({ w: window.innerWidth, h: window.innerHeight }); };
    const id = requestAnimationFrame(onSize);
    window.addEventListener("resize", onSize);
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", onSize); };
  }, []);

  const viewport = () => {
    const vv = window.visualViewport;
    if (vv) return { vw: Math.round(vv.width), vh: Math.round(vv.height + vv.offsetTop), top: Math.round(vv.offsetTop), left: Math.round(vv.offsetLeft) };
    return { vw: document.documentElement.clientWidth, vh: window.innerHeight, top: 0, left: 0 };
  };

  const solvePair = (desired: { x: number; y: number }) => {
    const { vw, vh, top: vTop } = viewport();
    const root = rootRef.current;
    const bubble = root?.querySelector<HTMLElement>(".buddy-bubble") ?? null;
    const d = compactRef.current ? COMPACT : DROP;
    const clampPos = (x: number, y: number) => ({
      x: Math.max(8, Math.min(vw - d - 8, x)),
      y: Math.max(vTop + 8, Math.min(vh - d - 8, y)),
    });
    const start = clampPos(desired.x, desired.y);
    if (!bubble) return { pos: start, place: null, compact: false, hide: false };
    bubble.style.maxWidth = vw <= 480 ? `${Math.round(vw * 0.72)}px` : vw <= 1024 ? "17rem" : "18rem";
    const measured = bubble.getBoundingClientRect();
    if (measured.width > 20) bubbleSizeRef.current = { w: Math.round(measured.width), h: Math.round(measured.height) };
    const { w: bw, h: bh } = bubbleSizeRef.current;
    const dialogs = dialogRef.current;
    const controls = [...avoidRef.current];
    const headers: Rect[] = [];
    // What a visitor reads first: the opening heading and paragraph, and the first row of cards.
    // A bubble on any of them reads as a bug even when the bar is clear, so they are off limits too.
    const content: Rect[] = [];
    {
      const main = document.querySelector("main") || document.body;
      const ok = (el: HTMLElement) => {
        if (root?.contains(el)) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 60 || r.height < 20) return false;
        if (r.bottom <= 0 || r.top >= vh) return false;
        if (r.width * r.height > vw * vh * 0.4) return false;
        const st = window.getComputedStyle(el);
        return st.visibility !== "hidden" && st.display !== "none";
      };
      const push = (el?: HTMLElement) => {
        if (!el) return;
        const box = el.closest<HTMLElement>("li, article, figure") ?? el;
        const r = box.getBoundingClientRect();
        content.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
      };
      // A row of cards first; if every one of them is below the fold, the first heading or paragraph.
      const heads = Array.from(main.querySelectorAll<HTMLElement>("h1, h2, p")).filter(ok);
      const blocks = Array.from(main.querySelectorAll<HTMLElement>("li, article, figure")).filter(ok);
      push(heads[0]);
      push(heads[1]);
      push(blocks[0]);
    }
    const texts = textRects();
    document.querySelectorAll<HTMLElement>("h1, .hero-mask, .hero-badge, [class*='available']").forEach((el) => {
      if (root?.contains(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width > 20 && r.height > 10) texts.push({ l: r.left, t: r.top, r: r.right, b: r.bottom }, { l: r.left, t: r.top, r: r.right, b: r.bottom });
    });
    // The site header is a fixed bar inside a plain <header>, so check the header and its children:
    // the whole bar is off limits (on /ar the menu button sits at the left edge, under his usual spot).
    document.querySelectorAll<HTMLElement>("header, header > *, nav").forEach((el) => {
      if (root?.contains(el)) return;
      const st = window.getComputedStyle(el);
      if (st.position !== "sticky" && st.position !== "fixed") return;
      const r = el.getBoundingClientRect();
      if (r.height > 10 && r.top < vh * 0.25) {
        controls.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
        // The header is not just a penalty: a bubble that sits on it is unusable, so it is off limits.
        headers.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
      }
    });
    const headerBottom = headers.reduce((m, r) => Math.max(m, r.b), 0);
    const evaluate = (p: { x: number; y: number }, ignoreDialogs: boolean) => {
      const hamo: Rect = { l: p.x, t: p.y, r: p.x + d, b: p.y + d };
      if (!ignoreDialogs) for (const r of dialogs) if (hitRect(hamo, r)) return null;
      let base = 0;
      for (const r of controls) if (hitRect(hamo, r)) base += 400;
      for (const r of texts) if (hitRect(hamo, r)) base += overlapArea(hamo, r) * 30;
      let best: { score: number; rect: Rect; tail: string } | null = null;
      for (const pl of placementsFor(p, bw, bh, d)) {
        const rect: Rect = { l: pl.left, t: pl.top, r: pl.left + bw, b: pl.top + bh };
        if (rect.l < 8 || rect.t < vTop + 8 || rect.r > vw - 8 || rect.b > vh - 8) continue;
        let blocked = false;
        if (!ignoreDialogs) for (const r of dialogs) if (hitRect(rect, r)) { blocked = true; break; }
        if (blocked) continue;
        // A sticky or fixed header is a hard no: no candidate that touches it may be chosen.
        if (!ignoreDialogs) for (const r of headers) if (hitRect(rect, r)) { blocked = true; break; }
        if (blocked) continue;
        // So is the page's first content block.
        if (!ignoreDialogs) for (const r of content) if (hitRect(rect, r)) { blocked = true; break; }
        if (blocked) continue;
        let s = base;
        for (const r of controls) if (hitRect(rect, r)) s += 120;
        for (const r of texts) s += overlapArea(rect, r) * 60;
        if (!best || s < best.score) best = { score: s, rect, tail: pl.tail };
      }
      return best;
    };
    const costOf = (score: number, p: { x: number; y: number }) => score + Math.hypot(p.x - start.x, p.y - start.y) * 0.8;
    const search = (ignoreDialogs: boolean) => {
      let chosen = evaluate(start, ignoreDialogs);
      let chosenPos = start;
      if (!chosen || chosen.score > 0) {
        const stepX = Math.max(28, Math.round(vw / 12));
        const stepY = Math.max(28, Math.round(vh / 8));
        for (let y = vTop + 8; y <= vh - d - 8; y += stepY) {
          for (let x = 8; x <= vw - d - 8; x += stepX) {
            const p = { x, y };
            const e = evaluate(p, ignoreDialogs);
            if (!e) continue;
            if (!chosen || costOf(e.score, p) < costOf(chosen.score, chosenPos)) { chosen = e; chosenPos = p; }
          }
        }
      }
      return chosen ? { pos: chosenPos, place: { left: chosen.rect.l - chosenPos.x, top: chosen.rect.t - chosenPos.y, tail: chosen.tail } } : null;
    };
    let clean = search(false);
    if (!clean && openRef.current) {
      // A narrower panel often fits the strip a dialog leaves, so try that before accepting overlap.
      bubble.style.maxWidth = "14rem";
      const again = bubble.getBoundingClientRect();
      if (again.width > 20) bubbleSizeRef.current = { w: Math.round(again.width), h: Math.round(again.height) };
      clean = search(false);
      if (!clean) bubble.style.maxWidth = vw <= 480 ? `${Math.round(vw * 0.72)}px` : "18rem";
    }
    // Whatever was chosen, the bubble's own top is pushed clear of the header, then back inside the
    // viewport if that push would have taken it off the bottom.
    const clearOfHeader = (pos: { x: number; y: number }, place: { left: number; top: number; tail: string } | null) => {
      if (!place || headerBottom <= 0) return place;
      const limit = headerBottom + 8;
      const topInView = pos.y + place.top;
      if (topInView >= limit) return place;
      const roomToMove = Math.max(0, vh - 8 - bh - pos.y - place.top);
      const shift = Math.min(limit - topInView, roomToMove);
      return shift > 0 ? { ...place, top: place.top + shift } : place;
    };
    if (clean) return { pos: clean.pos, place: clearOfHeader(clean.pos, clean.place), compact: false };
    // Nothing clean anywhere: stack the bubble under the orb, and lift the pair so the bubble fits on
    // screen. Below him the page has room by construction, and the bar stays clear either way.
    if (!openRef.current) {
      const stacked = { left: 0, top: d + 12, tail: "top-left" };
      const orbX = Math.max(8, Math.min(vw - d - 8, start.x));
      let orbY = start.y;
      if (orbY + stacked.top + bh > vh - 8) orbY = Math.max(headerBottom + 8, vh - 8 - bh - stacked.top);
      orbY = Math.max(headerBottom + 8, Math.min(vh - d - 8, orbY));
      return { pos: { x: orbX, y: orbY }, place: clearOfHeader({ x: orbX, y: orbY }, stacked), compact: compactRef.current };
    }
    // A dialog fills the screen: he becomes a small edge handle, but if he has been opened he still
    // answers, so the panel goes to the least-bad spot rather than not appearing at all.
    const fallback = openRef.current ? search(true) : null;
    return { pos: fallback ? fallback.pos : start, place: fallback ? clearOfHeader(fallback.pos, fallback.place) : null, compact: true };
  };

  const applyPair = (x: number, y: number, force = false) => {
    // While a pointer drags him, the pointer owns the position: no page code re-places him.
    if (draggingRef.current) return;
    // Until the first placement has run, nothing else may place him.
    if (!placedRef.current) return;
    const root = rootRef.current;
    if (!root) return;
    if (phoneRef.current) {
      // A project dialog is up: he stays visible (the visitor can still ask about that project) but
      // parks in the strip the dialog leaves at the bottom edge, never on its words.
      if (dialogOpenRef.current && !openRef.current) {
        const vw2 = window.innerWidth;
        const vh2 = window.innerHeight;
        const dd = COMPACT;
        const low = dialogRef.current.reduce((m, r) => Math.max(m, r.b), 0);
        const py = low > 0 && low + 2 <= vh2 - dd - 6 ? low + 2 : vh2 - dd - 6;
        const px = 8;
        posRef.current = { x: px, y: py };
        setElPos(root, px, py);
        if (!compactRef.current) { compactRef.current = true; setCompact(true); }
        return;
      }
      // On a phone he stays wherever he is - where the gentle motion took him, or where the visitor
      // dragged him - clamped inside the viewport.
      const d = DROP;
      let hx = Math.max(8, Math.min(window.innerWidth - d - 8, x));
      let hy = Math.max(8, Math.min(window.innerHeight - d - 8, y));
      // A phone has no room to spare, and content moves under him as it loads and scrolls. When the
      // spot he is on holds words, controls or media, move him to the nearest clear spot instead.
      if (!userPlacedRef.current && !isFree(hx, hy)) {
        const alt = nearestFree(hx, hy);
        if (alt) { hx = alt.x; hy = alt.y; }
      }
      posRef.current = { x: hx, y: hy };
      setElPos(root, hx, hy);
      if (!compactRef.current) { compactRef.current = true; setCompact(true); }
      return;
    }
    const probe = root.querySelector<HTMLElement>(".buddy-bubble");
    if (probe) {
      const r = probe.getBoundingClientRect();
      if (r.width > 20 && r.height > 20) bubbleSizeRef.current = { w: Math.round(r.width), h: Math.round(r.height) };
    }
    let c = clampTo(x, y);
    // If what is on screen has moved onto him (a heading that revealed in, a video that loaded),
    // re-solve instead of leaving him sitting on it. A spot the visitor chose is his and is kept.
    if (!force && !userPlacedRef.current && !isFree(c.x, c.y)) force = true;
    if (force || solvedRef.current.stale || !solvedRef.current.place) {
      const res = solvePair(c);
      solvedRef.current = { stale: false, place: res.place };
      const bb = root.querySelector<HTMLElement>(".buddy-bubble");
      if (bb) bb.style.visibility = res.hide ? "hidden" : "visible";
      if (res.compact !== compactRef.current) { compactRef.current = res.compact; setCompact(res.compact); }
      c = clampTo(res.pos.x, res.pos.y);
    }
    if (c.x !== posRef.current.x || c.y !== posRef.current.y) setPos(c);
    posRef.current = c;
    placedRef.current = true;
    setElPos(root, c.x, c.y);
    const bubble = root.querySelector<HTMLElement>(".buddy-bubble");
    const pl = solvedRef.current.place;
    if (bubble && pl) {
      bubble.style.right = "auto";
      bubble.style.bottom = "auto";
      bubble.style.margin = "0";
      bubble.style.left = `${Math.round(pl.left)}px`;
      bubble.style.top = `${Math.round(pl.top)}px`;
      bubble.dataset.tail = pl.tail;
      // If he has moved since the pair was solved, the cached offsets can push the bubble off
      // screen. Re-solve instead of leaving it clipped.
      const live = bubble.getBoundingClientRect();
      const lim = viewport();
      if (live.left < -1 || live.top < lim.top - 1 || live.right > lim.vw + 1 || live.bottom > lim.vh + 1) {
        const res = solvePair(c);
        solvedRef.current = { stale: false, place: res.place };
        if (res.place) {
          bubble.style.left = `${Math.round(res.place.left)}px`;
          bubble.style.top = `${Math.round(res.place.top)}px`;
          bubble.dataset.tail = res.place.tail;
        }
      }
      const vp = viewport();
      bubble.style.maxHeight = `${Math.max(160, vp.vh - 24)}px`;
      bubble.style.overflowY = "visible";
    }
  };

  // A new bubble, a new answer, or a dialog opening all mean the pair has to be solved again.
  useEffect(() => {
    // Never place before the first real placement has happened, or the default corner wins.
    if (!placedRef.current) return;
    applyPair(posRef.current.x, posRef.current.y, true);
  }, [open, phone]);

  useEffect(() => {
    solvedRef.current.stale = true;
    applyPair(posRef.current.x, posRef.current.y);
  }, [open, caption, welcome]);

  const place = (x: number, y: number) => applyPair(x, y);
  // Drag path: clamp and write the position directly, no bubble solving, no React state.
  const placeFast = (x: number, y: number) => {
    const root = rootRef.current;
    if (!root) return;
    const c = clampTo(x, y);
    posRef.current = c;
    setElPos(root, c.x, c.y);
  };

  useEffect(() => {
    let lastY = -1;
    let views = 0;
    const onView = () => {
      // Cached rectangles are viewport-relative: once the page moves they are wrong, so re-measure
      // before anything is placed or the glide picks a target from them. Content also reveals and
      // loads after the page settles, so re-measure every third tick even without a scroll.
      views += 1;
      if (window.scrollY !== lastY || views % 3 === 0) { lastY = window.scrollY; refreshAvoid(); }
      if (openRef.current) return;
      solvedRef.current.stale = true;
      applyPair(posRef.current.x, posRef.current.y);
    };
    const tick = window.setInterval(onView, 900);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", onView);
    vv?.addEventListener("scroll", onView);
    window.addEventListener("scroll", onView, { passive: true });
    window.addEventListener("resize", onView);
    return () => {
      window.clearInterval(tick);
      vv?.removeEventListener("resize", onView);
      vv?.removeEventListener("scroll", onView);
      window.removeEventListener("scroll", onView);
      window.removeEventListener("resize", onView);
    };
  }, []);

  useEffect(() => {
    // He has no element to place until the droplet has booted: placing before that writes nothing and
    // leaves the default corner to win later. Wait for the element, then place once.
    if (!booted || !rootRef.current) return;
    let saved: { x: number; y: number } | null = null;
    try { saved = JSON.parse(localStorage.getItem("hamo-pos") || sessionStorage.getItem("hamo-pos") || "null"); } catch { /* ignore */ }
    let started = false;
    let fallback = 0;
    const start = () => {
      if (started || !rootRef.current) return;
      started = true;
      window.clearTimeout(fallback);
      // Know where the words, controls and the sticky header are before choosing a spot.
      refreshAvoid();
      placedRef.current = true;
      if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
        place(saved.x, saved.y);
        if ((saved as { pinned?: boolean }).pinned !== false) setPinned(true);
      } else {
        const spot = initialSpot();
        place(spot.x, spot.y);
      }
      setReady(true);
    };
    // The Arabic webfonts land after the first paint, and until they do the hero copy is still
    // reflowing: measuring then puts him on a paragraph that has not taken its final height, and a
    // second later the pair jumps away from it. Wait for the fonts, with a fallback so he is never
    // left unplaced.
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts && fonts.status !== "loaded") {
      void fonts.ready.then(start, start);
      fallback = window.setTimeout(start, 1200);
    } else {
      start();
    }
    // While the panel is open his position is frozen: the panel is anchored to him, and a viewport
    // change (the phone keyboard coming up) must not slide the box under the visitor's finger.
    const onResize = () => { if (placedRef.current && !openRef.current) place(posRef.current.x, posRef.current.y); };
    window.addEventListener("resize", onResize);
    return () => { window.clearTimeout(fallback); window.removeEventListener("resize", onResize); };
  }, [booted]);

  useEffect(() => {
    if (!ready) return;
    place(posRef.current.x, posRef.current.y);
  }, [ready]);

  // Gentle motion: one slow glide every 12 to 20 seconds, 40 to 120 pixels, to a nearby spot that is
  // clear of words, controls, project cards and his own panel. No bob, no jitter, no wandering, and
  // nothing at all once the visitor has put him somewhere.
  useEffect(() => {
    if (!ready || pinned || open) return;
    let raf = 0;
    let timer = 0;
    let stopped = false;
    const clear = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (timer) { clearTimeout(timer); timer = 0; }
    };
    const nearbyFree = (from: { x: number; y: number }) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (let i = 0; i < 64; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = 90 + Math.random() * 110;
        const x = Math.round(Math.max(8, Math.min(vw - DROP - 8, from.x + Math.cos(a) * d)));
        const y = Math.round(Math.max(8, Math.min(vh - DROP - 8, from.y + Math.sin(a) * d)));
        if (Math.abs(x - from.x) + Math.abs(y - from.y) < 40) continue;
        if (isFree(x, y)) return { x, y };
      }
      return null;
    };
    const schedule = () => {
      if (stopped) return;
      if (timer) clearTimeout(timer);
      // Uneven gaps so the drift never reads as a loop.
      timer = window.setTimeout(step, 8000 + Math.random() * 10000);
    };
    const step = () => {
      timer = 0;
      if (stopped) return;
      if (dragRef.current || openRef.current) { schedule(); return; }
      // Measure the page as it is now, not as it was when the page loaded.
      refreshAvoid();
      const from = { ...posRef.current };
      const to = nearbyFree(from);
      if (!to) { schedule(); return; }
      const t0 = performance.now();
      const dur = 900 + Math.random() * 700;
      const run = (now: number) => {
        if (stopped || dragRef.current) { raf = 0; schedule(); return; }
        const p = Math.min(1, (now - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        placeFast(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
        if (p < 1) {
          raf = requestAnimationFrame(run);
        } else {
          raf = 0;
          try { localStorage.setItem("hamo-pos", JSON.stringify({ ...posRef.current, pinned: false })); } catch { /* ignore */ }
          schedule();
        }
      };
      raf = requestAnimationFrame(run);
    };
    // The first placement can run before the hero has laid out, which leaves him resting on a line of
    // text on a narrow screen. Settle once the page is there, and again a beat later.
    const settle = () => {
      if (stopped || dragRef.current || openRef.current) return;
      refreshAvoid();
      const p = posRef.current;
      if (isFree(p.x, p.y)) return;
      const alt = nearestFree(p.x, p.y) ?? (isTextFree(p.x, p.y) ? null : nearestTextFree(p.x, p.y));
      if (alt) { posRef.current = { ...alt }; placeFast(alt.x, alt.y); }
    };
    const s1 = window.setTimeout(settle, 600);
    const s2 = window.setTimeout(settle, 1800);
    schedule();
    return () => { stopped = true; clear(); window.clearTimeout(s1); window.clearTimeout(s2); };
  }, [ready, pinned, open, caption]);

  // A continuous, slow drift on top of wherever he is resting, so he reads as alive rather than parked.
  // It never changes the stored position, it eases to nothing while a drag is in progress or his panel
  // is open, and it eases back afterwards instead of snapping. The pointer slows it rather than fighting it.
  useEffect(() => {
    if (!ready || reduce) return;
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    let stopped = false;
    let gain = 0;
    let hoverAt = 0;
    const t0 = performance.now();
    let last = t0;
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) < 150) hoverAt = Date.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = (now: number) => {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const busy = !!dragRef.current || openRef.current;
      const narrow = window.innerWidth < 480;
      const target = busy || narrow ? 0 : Date.now() - hoverAt < 1600 ? 0.25 : 1;
      gain += (target - gain) * Math.min(1, dt * 1.7);
      if (!openRef.current) {
        const t = (now - t0) / 1000;
        const x = Math.sin(t * 0.42) * 7 + Math.sin(t * 0.17 + 1.3) * 3;
        const y = Math.cos(t * 0.31) * 5 + Math.sin(t * 0.13 + 0.7) * 3;
        const p = posRef.current;
        root.style.left = `${(p.x + x * gain).toFixed(2)}px`;
        root.style.top = `${(p.y + y * gain).toFixed(2)}px`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      const p = posRef.current;
      root.style.left = `${p.x}px`;
      root.style.top = `${p.y}px`;
    };
  }, [ready, reduce]);

  // Drag: the whole droplet is the handle. The position follows the pointer on the next frame, stays
  // inside the viewport at any size, and always ends cleanly - including when the pointer is released
  // outside the window or the window is resized or scrolled mid-drag.
  // A click that is not a drag opens or closes the panel. It sits on the droplet shell, not the inner
  // button, so a click still lands after the shell captures the pointer for a drag.
  const toggleOpen = () => {
    if (justDragged.current) return;
    setOpen((o) => {
      const n = !o;
      if (n) {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        setAsked(null);
        say(onAr ? "أهلاً! أنا حمو. اسألني عن شغل محمد أو مشاريعه، أو قولي إيه اللي محتاج تعرفه." : "Hi, I'm Hamo. Ask me about Mohamed's work or his projects, or tell me what you need to know.");
      } else {
        setCaption(null);
      }
      return n;
    });
  };

  const onDragStart = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    const prevSelect = document.body.style.userSelect;
    const prevTouch = el.style.touchAction;
    document.body.style.userSelect = "none";
    el.style.touchAction = "none";
    el.style.cursor = "grabbing";
    draggingRef.current = true;
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: posRef.current.x, oy: posRef.current.y, moved: false, id: e.pointerId };

    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d || ev.pointerId !== d.id) return;
      const dx = ev.clientX - d.sx;
      const dy = ev.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true;
      if (!d.moved) return;
      dragPending.current = { x: d.ox + dx, y: d.oy + dy };
      if (!dragRaf.current) {
        dragRaf.current = requestAnimationFrame(() => {
          dragRaf.current = 0;
          const p = dragPending.current;
          if (p) placeFast(p.x, p.y);
        });
      }
    };

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", finish);
      window.removeEventListener("resize", onResize);
      try { el.releasePointerCapture(dragRef.current?.id ?? e.pointerId); } catch { /* ignore */ }
      if (dragRaf.current) { cancelAnimationFrame(dragRaf.current); dragRaf.current = 0; }
      const p = dragPending.current;
      dragPending.current = null;
      const d = dragRef.current;
      dragRef.current = null;
      draggingRef.current = false;
      document.body.style.userSelect = prevSelect;
      el.style.touchAction = prevTouch;
      el.style.cursor = "grab";
      if (p) placeFast(p.x, p.y);
      if (!d || !d.moved) { applyPair(posRef.current.x, posRef.current.y, true); return; }
      justDragged.current = true;
      userPlacedRef.current = true;
      window.setTimeout(() => { justDragged.current = false; }, 400);
      setPinned(true);
      applyPair(posRef.current.x, posRef.current.y, true);
      try { localStorage.setItem("hamo-pos", JSON.stringify({ ...posRef.current, pinned: true })); } catch { /* ignore */ }
    };
    // A resize mid-drag must not leave him outside the new viewport.
    const onResize = () => { placeFast(posRef.current.x, posRef.current.y); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("blur", finish);
    window.addEventListener("resize", onResize);
  };

  if (!booted) return null;

  return (
    <div ref={rootRef} onPointerEnter={maybeWelcome} data-phone={String(phone)} className={`buddy-root fixed z-[60] transition-opacity duration-300${compact ? " buddy-compact" : ""}${phone && open ? " buddy-open" : ""}`} style={{
        left: phone && open ? 0 : pos.x,
        top: phone && open ? 0 : pos.y,
        width: phone && open ? "100vw" : undefined,
        height: phone && open ? "100dvh" : undefined,
        zIndex: phone && open ? 80 : undefined,
        opacity: ready ? 1 : 0, pointerEvents: "none", userSelect: "none", WebkitUserSelect: "none",
      }}>
      {/* The state, spoken. It lives on the root, not inside the launcher, because the launcher is
          display:none while the phone panel is open - which is exactly when hands-free is running. */}
      <span className="sr-only" role="status" aria-live="polite">
        {(onAr ? "حمو: " : "Hamo: ") + stateWord(orbState)}
      </span>
      {welcome && !open && !caption && !phone && (
        <div className={`buddy-bubble absolute left-0 w-[min(18rem,calc(100vw-2rem))] rounded-2xl p-3.5 text-[13px] leading-relaxed ${pos.y < 200 ? "top-full mt-3" : "bottom-full mb-3"}`} style={{ pointerEvents: "auto" }} role="region" aria-label="Meet Hamo">
          <div className="mb-1.5 flex items-start justify-between gap-2">
            <p className="font-semibold text-slate-100">Meet Hamo | حمو</p>
            <button type="button" onClick={closeWelcome} className="rounded px-1.5 text-slate-300 hover:text-white" aria-label="Dismiss">×</button>
          </div>
          <p className="text-slate-200">Tap to hear Hamo introduce himself. It is a short clip, and it only plays if you tap.</p>
          <div className="mt-2.5 flex gap-2">
            <button type="button" onClick={introPlaying ? closeWelcome : playIntro} style={{ color: "#0f172a" }} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[12px] font-semibold text-slate-900 hover:bg-emerald-400">{introPlaying ? "■ Stop" : "▶ Hear intro"}</button>
            <button type="button" onClick={closeWelcome} className="rounded-lg border border-slate-600 px-3 py-1.5 text-[12px] text-slate-200 hover:bg-slate-700/50">No thanks</button>
          </div>
        </div>
      )}
      {phone && open && (
        <div className="fixed inset-0 bg-slate-950/60" style={{ zIndex: 80, pointerEvents: "auto" }} onClick={() => { stopAudio(); setOpen(false); }} aria-hidden="true" />
      )}
      {/* Speech bubble / Q&A panel */}
      <AnimatePresence>
        {(open || (ready && caption && !phone)) && (
          <motion.div
            key={open ? "panel" : "bubble"}
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className={`${phone ? "buddy-sheet" : "buddy-bubble"} absolute bottom-full mb-3 w-[min(18rem,calc(100vw-2rem))] rounded-2xl p-3.5 text-[13px] leading-relaxed`}
            style={phone
              ? { pointerEvents: "auto", position: "fixed", left: 8, right: 8, bottom: 8, top: "auto", width: "auto", maxWidth: "none", maxHeight: "72vh", overflowY: "auto", zIndex: 81, background: "#0b1220", border: "1px solid #1e293b", borderRadius: 18, boxShadow: "0 -10px 40px rgba(0,0,0,0.55)" }
              : panelAnchor
                ? { pointerEvents: "auto", position: "absolute", left: panelAnchor.left, right: "auto", top: panelAnchor.side === "below" ? "calc(100% + 12px)" : "auto", bottom: panelAnchor.side === "above" ? "calc(100% + 12px)" : "auto", width: panelAnchor.width, maxWidth: "calc(100vw - 24px)", maxHeight: panelAnchor.maxHeight, overflowY: "auto", marginBottom: 0, transformOrigin: panelAnchor.side === "above" ? "bottom left" : "top left" }
                : { pointerEvents: "auto", transformOrigin: "bottom left", left: 0, maxWidth: "calc(100vw - 24px)" }}
            role={open ? "dialog" : undefined}
            aria-label={open ? "Ask Hamo about Mohamed" : undefined}
          >
            {open && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">{onAr ? "اسأل حمو" : "Ask Hamo | حمو"}</span>
                <div className="flex items-center gap-1">
                  {((spokenKey && FAMILY[spokenKey]) || spokenText) && (
                    <button type="button" onClick={listen} className="rounded-full border border-emerald-400/40 px-2 py-0.5 text-[11px] text-emerald-200 hover:bg-emerald-400/15" aria-label={playing ? (onAr ? "وقف الصوت" : "Stop voice") : (onAr ? "اسمع الإجابة" : "Listen to this answer")}>
                      {playing ? (onAr ? "■" : "■ Stop") : (onAr ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
                      ) : "▶ Listen")}
                    </button>
                  )}
                  <button type="button" onClick={() => { stopAudio(); setOpen(false); }} className="rounded px-1.5 text-slate-300 hover:text-white" aria-label="Close">×</button>
                </div>
              </div>
            )}
            {asked && open && <p className="mb-1.5 text-[12px] text-slate-400">{onAr ? "أنت: " : "You: "}{asked}</p>}
            <div className="buddy-answer" style={{ maxHeight: "min(38vh, 300px)", overflowY: "auto", overscrollBehavior: "contain" }}>
              <p className="whitespace-pre-line text-slate-100" aria-live="polite">{isoRuns(typed || caption || "")}</p>
            </div>
            {open && (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CHIPS.map((c) => (
                    <button
                      key={c.q}
                      type="button"
                      onClick={() => ask(onAr ? c.ar : c.label, c.q, onAr ? c.arq : undefined)}
                      className="rounded-full border border-emerald-400/40 px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/15"
                    >
                      {onAr ? c.ar : c.label}
                    </button>
                  ))}
                </div>
                <form onSubmit={submit} className="mt-3 flex gap-2">
                  <input ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={onAr ? "اتكلم أو اكتب" : "Talk or type"}
                    aria-label="Ask a question"
                    className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900/80 px-2.5 py-1.5 text-[12px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                  {voiceOk && (
                    <button
                      type="button"
                      onClick={() => {
                        if (handsFree || sessionRef.current) { endHandsFree(); stopAudio(); return; }
                        beginHandsFree();
                      }}
                      aria-pressed={handsFree}
                      aria-label={listening ? (onAr ? "اقفل الميكروفون" : "Stop the microphone") : (onAr ? "اتكلم مع حمو" : "Talk to Hamo")}
                      title={onAr ? "اتكلم مع حمو" : "Talk to Hamo"}
                      className={`rounded-lg px-2.5 py-1.5 text-[13px] leading-none ${listening ? "animate-pulse bg-rose-500 text-white" : handsFree ? "bg-emerald-500/80 text-slate-900" : "border border-emerald-400/40 text-emerald-200 hover:bg-emerald-400/15"}`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></svg>
                    </button>
                  )}
                  <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[12px] font-semibold text-slate-900 hover:bg-emerald-400">{onAr ? "اسأل" : "Ask"}</button>
                </form>
                {voiceNote && <p className="mt-1.5 text-[10px] text-rose-300">{voiceNote}</p>}
                {!voiceNote && handsFree && (
                  <p className="mt-1.5 text-[10px] text-emerald-300">
                    {onAr ? (listening ? "سامعك… اتكلم" : "الميكروفون شغال") : (listening ? "Listening… go ahead" : "Microphone on")}
                  </p>
                )}
                <p className="mt-2 text-[10px] text-slate-500">{onAr ? isoRuns("حمو بيجاوب بس من الـCV والـGitHub والـLinkedIn والـportfolio. ولو ميعرفش، بيقول ميعرفش.") : "Hamo answers only from Mohamed's CV, GitHub, LinkedIn and portfolio. If it does not know, it says so."}</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chrome droplet */}
      <div ref={launcherRef} className={reduce ? "buddy-fall-wrap" : "buddy-fall-wrap buddy-fall"} style={phone && open
        // On a phone the panel is a sheet over the page. The orb used to disappear with it, which hid
        // the one thing that shows whether he is listening or talking on the device he actually uses.
        // He now sits just above the sheet, still showing his state.
        // Measured from the top of the same fixed layer the sheet uses, so no viewport-height arithmetic
        // is involved and the two cannot disagree about where the sheet begins.
        // Fixed, in the viewport's own coordinates, exactly like the sheet: the mascot's root can sit
        // anywhere on the page, and absolute positioning inside it put the orb under the sheet.
        ? { position: "fixed", left: "50vw", top: sheetTop == null ? 0 : `${Math.max(8, sheetTop - DROP - 12)}px`, transform: "translateX(-50%)", transformOrigin: "bottom center", zIndex: 82 }
        : { position: "relative", width: DROP, height: DROP, transform: compact ? "scale(0.64)" : undefined, transformOrigin: "bottom left" }}>
      {/* One word, in the page's own language, naming the state the face is showing. It repeats what
          the shape already says, for anyone who wants it in words - the shape never depends on it. */}
      {orbState !== "idle" && !(phone && open) && (
        <span
          className={`buddy-state-badge ${orbState === "listening" ? "is-listen" : orbState === "thinking" ? "is-think" : orbState === "talking" ? "is-talk" : "is-fail"}`}
          aria-hidden="true"
        >
          {stateWord(orbState)}
        </span>
      )}
      <span className="buddy-ripple" aria-hidden="true" />
      <span className="buddy-ripple buddy-ripple2" aria-hidden="true" />
      <motion.div
        ref={drop}
        className="buddy-shell relative overflow-hidden"
        style={{ pointerEvents: "auto", transformOrigin: "bottom left", touchAction: "none", cursor: "grab", userSelect: "none" }}
        onPointerDown={onDragStart}
        onClick={toggleOpen}
        initial={false}
        animate={{ width: DROP, height: DROP, borderRadius: 999 }}
        transition={{ duration: 0 }}
      >
        {/* chrome droplet layer */}
        <motion.button
          type="button"
          aria-label={onAr ? "حمو: اسأل عن محمد" : "Hamo: ask about Mohamed"}
          aria-expanded={open}
          className={`buddy-chrome absolute inset-0 ${talking ? "buddy-talk" : ""} ${thinking ? "buddy-thinking" : ""} ${listening ? "buddy-listening" : ""} ${orbState === "failed" ? "buddy-failed" : ""} ${gl ? "buddy-gl-on" : ""}`}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.4 }}
        >
          <canvas ref={glRef} className="buddy-gl" aria-hidden="true" />
          <span className="buddy-gloss" />
          <span ref={eyes} className="buddy-eyes">
            <i className="buddy-eye"><b /></i>
            <i className="buddy-eye"><b /></i>
          </span>
          <span className="buddy-mouth" />
        </motion.button>
      </motion.div>
      {/* The mic sits on the mascot itself: press the circle, talk, he answers. A visitor on a phone
          should not have to find a small button inside the box first. */}
      {voiceOk && (
        <>
          {listening && (
            <span
              className="absolute -top-1 right-0 animate-pulse rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow"
              style={{ pointerEvents: "none", zIndex: 4 }}
            >
              {onAr ? "بسمعك…" : "Listening…"}
            </span>
          )}
          <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (!open) setOpen(true);
                if (handsFree || sessionRef.current) { endHandsFree(); stopAudio(); return; }
                beginHandsFree();
              }}
              aria-label={listening ? (onAr ? "اقفل الميكروفون" : "Stop the microphone") : (onAr ? "اتكلم مع حمو" : "Talk to Hamo")}
              aria-pressed={handsFree}
              data-state={orbState}
              title={onAr ? "اتكلم مع حمو" : "Talk to Hamo"}
              className={`buddy-mic absolute bottom-0 right-0 grid place-items-center shadow-md transition-all ${orbState === "listening" ? "is-listen bg-rose-500 text-white" : orbState === "thinking" ? "is-think bg-amber-400 text-slate-900" : orbState === "talking" ? "is-talk bg-emerald-300 text-slate-900" : orbState === "failed" ? "is-fail bg-rose-400 text-white" : "bg-emerald-500 text-slate-900 hover:bg-emerald-400"}`}
              style={{ pointerEvents: "auto", zIndex: 3, width: 34, height: 34 }}
            >
              {orbState === "listening" ? (
                /* listening: the button is a stop square, so the thing he pressed says what pressing it again does */
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
              ) : orbState === "thinking" ? (
                /* thinking: three dots, the shape of waiting */
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="19" cy="12" r="2.2" /></svg>
              ) : orbState === "talking" ? (
                /* talking: sound coming out */
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 9v6" /><path d="M9 6v12" /><path d="M14 8v8" /><path d="M19 10v4" /></svg>
              ) : orbState === "failed" ? (
                /* failed: the mic with a line through it */
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M4 4l16 16" /></svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></svg>
              )}
          </button>
        </>
      )}
      </div>
    </div>
  );
      }
