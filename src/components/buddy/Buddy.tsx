"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
};

const SECTION_LINES: Record<string, string> = {
  hero: "Oh! Hi! I'm Hamo. I'll show you around Mohamed's portfolio.",
  about: "Mohamed is an AI engineer. B.Sc. in Communication & Electronics Engineering, October 6 University, GPA 3.44/4.0.",
  skills: "Python, TensorFlow, Keras, LangChain, RAG, FastAPI, Docker. The full list is right here.",
  projects: "Real repos with real code. Team projects are labelled as team projects.",
  experience: "Machine Learning Intern at Cellula Technologies, Feb to Mar 2025.",
  certifications: "IBM AI Engineering, Deep Learning Specialization, AWS AI Practitioner and more.",
  contact: "Want to talk to Mohamed? The links are right here.",
};

const SECTION_ORDER = ["hero", "about", "skills", "projects", "experience", "certifications", "contact"];

const CHIPS: { label: string; q: string }[] = [
  { label: "Skills", q: "skills" },
  { label: "Projects", q: "projects" },
  { label: "Experience", q: "experience" },
  { label: "Education", q: "education" },
  { label: "Certifications", q: "certifications" },
  { label: "MedAgent", q: "medagent" },
  { label: "Contact", q: "contact" },
];

function verifiedOverride(q: string): string | null {
  // Answers for projects where the AI worker still repeats old, unverified figures. These match the audited repos.
  const t = q.toLowerCase();
  const ar = /[\u0600-\u06FF]/.test(q);
  const rules: [RegExp, string, string][] = [
    [/heart|cardio|قلب/, "The Heart Disease project is a student prototype, not a clinical tool. The notebooks use logistic regression and random forest and report about 63% accuracy on a small 43-row test set. It has a simple Streamlit demo.", "مشروع أمراض القلب نموذج تجريبي من مشاريع الدراسة وليس أداة طبية. استخدم الانحدار اللوجستي وRandom Forest وبلغت الدقة حوالي 63% على مجموعة اختبار صغيرة (43 صف). فيه واجهة Streamlit بسيطة للتجربة."],
    [/\bface|attendance|liveness|spoof|وجه|حضور/, "The face recognition attendance system is a graduation project (grade A) built with OpenCV and CNN/DNN models, a Flask admin dashboard and attendance logs. It includes a liveness check based on open-source Silent-Face-Anti-Spoofing models. It is a prototype and its accuracy has not been independently measured.", "نظام الحضور بالتعرف على الوجه مشروع تخرج (تقدير A) باستخدام OpenCV ونماذج CNN/DNN ولوحة تحكم Flask وسجلات حضور، وفيه فحص حيوية مبني على نماذج Silent-Face-Anti-Spoofing المفتوحة. هو نموذج تجريبي ولم تُقَس دقته بشكل مستقل."],
    [/toxic|toxicity|سمية/, "The comment toxicity project is a multi-label classifier (TensorFlow/Keras, Jigsaw dataset). In the notebook it reaches a macro AUC of 0.985 and a macro F1 of 0.42. Rare classes such as threat and identity_hate were not learned.", "مشروع كشف سمية التعليقات مصنف متعدد التصنيفات (TensorFlow/Keras وبيانات Jigsaw). في الـnotebook وصل macro AUC إلى 0.985 وmacro F1 إلى 0.42، والفئات النادرة مثل threat وidentity_hate لم يتعلمها النموذج."],
    [/(assistant|n8n|مساعد).*(cost|saving|save|\$|توفير|تكلفة|دولار)|(cost|saving|save|\$|توفير|تكلفة|دولار).*(assistant|n8n|مساعد)/, "The AI Personal Assistant is an n8n prototype. It moved to free-tier APIs, which removes paid-API costs. The saving is an estimate, not a measured figure.", "المساعد الشخصي نموذج تجريبي على n8n. انتقل لواجهات مجانية فاختفت تكلفة الـAPI المدفوعة، لكن التوفير تقدير وليس رقمًا مقاسًا."],
  ];
  for (const [re, en, arText] of rules) if (re.test(t)) return ar ? arText : en;
  return null;
}

const DROP = 72;
const HAMO_API = "https://hamo-api.mohamedmostafametawea.workers.dev";

export function Buddy({ answer }: Props) {
  const offline = (q: string) => {
    const t = q.toLowerCase();
    const map: [RegExp, string][] = [
      [/medagent|triage/, "medagent"], [/skill|python|tensorflow|langchain|stack|technolog|tools/, "skills"],
      [/project|built|build|portfolio/, "projects"], [/experience|intern|cellula|work|job|employ/, "experience"],
      [/educat|degree|universit|study|gpa|graduat/, "education"], [/certif|course|coursera|ibm|training/, "certifications"],
      [/contact|email|phone|reach|hire|linkedin|github/, "contact"],
    ];
    for (const [re, k] of map) if (re.test(t)) return answer(k);
    return "I can't reach my AI brain right now, and I have no pre-written answer for that. Please contact Mohamed directly using the links in the Contact section.";
  };
  const [thinking, setThinking] = useState(false);
  const [booted, setBooted] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const [input, setInput] = useState("");
  const [spokenKey, setSpokenKey] = useState<string | null>(null);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    const a = audioRef.current;
    if (a) { a.pause(); a.currentTime = 0; }
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setPlaying(false);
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
    a.onended = () => { setPlaying(false); setIntroPlaying(false); };
    a.onerror = () => { setPlaying(false); setIntroPlaying(false); };
    const go = (src: string) => { a.src = src; a.currentTime = 0; a.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); setIntroPlaying(false); }); };
    if (clipCache[key]) go(clipCache[key]);
    else loadClip(key).then((src) => { if (src) go(src); else { setPlaying(false); setIntroPlaying(false); } });
  };
  // Free-typed answers have no recorded clip, so they use the browser's own voice (free, no server). Tap only.
  const speakText = (text: string) => {
    const syn = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!syn) return;
    if (playing) { stopAudio(); return; }
    const ar = /[\u0600-\u06ff]/.test(text);
    const clean = text.replace(/[*_`#]/g, "").slice(0, 700);
    const u = new SpeechSynthesisUtterance(clean);
    const voices = syn.getVoices();
    const lang = ar ? "ar" : "en";
    const pool = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
    const best = (ar ? pool.find((v) => /ar-EG/i.test(v.lang)) : pool.find((v) => /william/i.test(v.name)) || pool.find((v) => /natural|online/i.test(v.name) && /male|guy|andrew|brian|ryan|christopher|eric|davis|william/i.test(v.name)) || pool.find((v) => /en-AU/i.test(v.lang))) || pool[0];
    if (best) u.voice = best;
    u.lang = best?.lang || (ar ? "ar-EG" : "en-US");
    u.rate = 1;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    syn.cancel();
    syn.speak(u);
    setPlaying(true);
  };
  const listen = () => { if (spokenKey) playKey(spokenKey); else if (spokenText) speakText(spokenText); };

  // First-visit welcome card: asks before playing anything.
  const [welcome, setWelcome] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!localStorage.getItem("hamo-intro-seen")) {
        timer = setTimeout(() => { if (window.scrollY < 240 && window.innerWidth >= 640 && window.innerHeight >= 820) setWelcome(true); }, 7000);
      }
    } catch { /* ignore */ }
    return () => { if (timer) clearTimeout(timer); };
  }, []);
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
    playKey("intro");
  };

  // Stop any voice when the tab goes to the background.
  useEffect(() => {
    const h = () => { if (document.hidden) { const a = audioRef.current; if (a) { a.pause(); a.currentTime = 0; } setPlaying(false); setIntroPlaying(false); } };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);

  // Hamo steps aside while the project grid is on screen, so the droplet never sits on a card.
  const [overGrid, setOverGrid] = useState(false);
  useEffect(() => {
    const el = document.getElementById("projects");
    if (!el) return;
    const check = () => {
      const r = el.getBoundingClientRect();
      setOverGrid(r.top < window.innerHeight - 120 && r.bottom > 120);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const glRef = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState(false);
  const talkRef = useRef(false);
  talkRef.current = talking || playing;
  const drop = useRef<HTMLDivElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const lastSection = useRef<string>("");
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Boot: the droplet is always there, and it greets by itself on every load.
  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setBooted(true);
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

  // Droplet landing: caption "I'm Hamo" with the splash, voice on first gesture (autoplay is tried first).
  useEffect(() => {
    if (!booted) return;
    const t = setTimeout(() => { if (!openRef.current) { const h = say("I'm Hamo", 3000); hideLater(h > 3000 ? 3000 : h); } }, reduce ? 300 : 1250);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted, reduce]);

  // Greeting starts on its own shortly after load, no click needed.
  useEffect(() => {
    if (!booted) return;
    const t = setTimeout(() => {
      if (openRef.current) return;
      try { if (!localStorage.getItem("hamo-intro-seen")) return; } catch { /* ignore */ }
      const hold = say(SECTION_LINES.hero);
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
            const hold = say(SECTION_LINES[best]);
            hideLater(hold + 1500);
          }
        }
      },
      { threshold: [0.15, 0.35, 0.6] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [booted, say, hideLater]);

  const openRef = useRef(open);
  openRef.current = open;

  const ask = (label: string, q: string) => {
    stopAudio();
    setSpokenKey(q);
    setSpokenText(null);
    setAsked(label);
    say(answer(q));
    playKey(q, true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim().slice(0, 300);
    if (!q || thinking) return;
    setInput("");
    stopAudio();
    setSpokenKey(null);
    setSpokenText(null);
    setAsked(q);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setThinking(true);
    setTyped("…");
    const ov = verifiedOverride(q);
    let a: string | null = ov;
    try {
      if (ov) throw new Error("local");
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 12000);
      const r = await fetch(HAMO_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: /[\u0600-\u06FF]/.test(q) ? q + " (Reply in Arabic, the same language as the question.)" : q }), signal: ctl.signal });
      clearTimeout(to);
      const d = await r.json();
      if (d && typeof d.answer === "string" && d.answer.trim()) a = d.answer.trim();
    } catch {}
    setThinking(false);
    const fin = a ?? offline(q);
    setSpokenText(fin);
    say(fin);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => () => {
    if (typeTimer.current) clearInterval(typeTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  if (!booted) return null;

  return (
    <div className="buddy-root fixed bottom-4 right-4 z-[60] sm:bottom-6 sm:right-auto sm:left-6" style={{ pointerEvents: "none" }}>
      {overGrid && !open && (
        <button
          type="button"
          onClick={() => { setOpen(true); setAsked(null); say("Hi! Pick a topic or type a question. I answer from Mohamed's CV, GitHub, LinkedIn and portfolio."); }}
          aria-label="Chat with Hamo"
          className="fixed bottom-24 right-0 z-[61] flex h-24 w-7 flex-col items-center justify-center gap-1 rounded-l-xl border border-r-0 border-emerald-400/40 bg-slate-900/95 text-emerald-200 shadow-lg backdrop-blur transition-colors hover:bg-emerald-400/15"
          style={{ pointerEvents: "auto" }}
        >
          <span className="text-[13px] leading-none" aria-hidden="true">💬</span>
          <span className="text-[10px] leading-none [writing-mode:vertical-rl]">حمو</span>
        </button>
      )}

      {welcome && !open && !caption && (
        <div className="buddy-bubble mb-3 w-[min(18rem,calc(100vw-2rem))] rounded-2xl p-3.5 text-[13px] leading-relaxed" style={{ pointerEvents: "auto" }} role="region" aria-label="Meet Hamo">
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
      {/* Speech bubble / Q&A panel */}
      <AnimatePresence>
        {(open || caption) && (
          <motion.div
            key={open ? "panel" : "bubble"}
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="buddy-bubble mb-3 w-[min(18rem,calc(100vw-2rem))] rounded-2xl p-3.5 text-[13px] leading-relaxed"
            style={{ pointerEvents: "auto", transformOrigin: "bottom left" }}
            role={open ? "dialog" : undefined}
            aria-label={open ? "Ask Hamo about Mohamed" : undefined}
          >
            {open && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">Ask Hamo | حمو</span>
                <div className="flex items-center gap-1">
                  {((spokenKey && FAMILY[spokenKey]) || spokenText) && (
                    <button type="button" onClick={listen} className="rounded-full border border-emerald-400/40 px-2 py-0.5 text-[11px] text-emerald-200 hover:bg-emerald-400/15" aria-label={playing ? "Stop voice" : "Listen to this answer"}>{playing ? "■ Stop" : "▶ Listen"}</button>
                  )}
                  <button type="button" onClick={() => { stopAudio(); setOpen(false); }} className="rounded px-1.5 text-slate-300 hover:text-white" aria-label="Close">×</button>
                </div>
              </div>
            )}
            {asked && open && <p className="mb-1.5 text-[12px] text-slate-400">You: {asked}</p>}
            <p className="whitespace-pre-line text-slate-100" aria-live="polite">{typed || caption}</p>
            {open && (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CHIPS.map((c) => (
                    <button
                      key={c.q}
                      type="button"
                      onClick={() => ask(c.label, c.q)}
                      className="rounded-full border border-emerald-400/40 px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/15"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <form onSubmit={submit} className="mt-3 flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask me anything about Mohamed"
                    aria-label="Ask a question"
                    className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900/80 px-2.5 py-1.5 text-[12px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                  <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[12px] font-semibold text-slate-900 hover:bg-emerald-400">Ask</button>
                </form>
                <p className="mt-2 text-[10px] text-slate-500">Hamo answers only from Mohamed&apos;s CV, GitHub, LinkedIn and portfolio. If it does not know, it says so.</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chrome droplet */}
      <div className={`${reduce ? "buddy-fall-wrap" : "buddy-fall-wrap buddy-fall"} transition-all duration-300 ${overGrid && !open ? "invisible opacity-0 translate-x-4" : "opacity-100"}`} style={{ position: "relative", width: DROP, height: DROP }}>
      <span className="buddy-ripple" aria-hidden="true" />
      <span className="buddy-ripple buddy-ripple2" aria-hidden="true" />
      <motion.div
        ref={drop}
        className="buddy-shell relative overflow-hidden"
        style={{ pointerEvents: "auto", transformOrigin: "bottom left" }}
        initial={false}
        animate={{ width: DROP, height: DROP, borderRadius: 999 }}
        transition={{ duration: 0 }}
      >
        {/* chrome droplet layer */}
        <motion.button
          type="button"
          onClick={() => { setOpen((o) => { const n = !o; if (n) { if (hideTimer.current) clearTimeout(hideTimer.current); setAsked(null); say("Hi! Pick a topic or type a question. I answer from Mohamed's CV, GitHub, LinkedIn and portfolio."); } else { setCaption(null); } return n; }); }}
          aria-label="Hamo: ask about Mohamed"
          aria-expanded={open}
          className={`buddy-chrome absolute inset-0 ${talking ? "buddy-talk" : ""} ${gl ? "buddy-gl-on" : ""}`}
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
      </div>
    </div>
  );
}
