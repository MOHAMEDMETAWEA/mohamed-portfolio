"use client";

// Hamo's voice layer: talk to him instead of typing, and have him answer out loud and then keep
// listening, the way the assistant in the clip Mohamed sent works (he speaks Egyptian Arabic into
// the page and it answers in its own voice, in about a second, and moves the page for him).
//
// Nothing here needs a server, a key or a model: speech in is the browser's own SpeechRecognition
// and speech out is the browser's own speechSynthesis, so the widget stays a static export and
// costs nothing per visitor. Where a browser has no microphone support the typed box is untouched.

import { PROJECTS } from "./projects";

export type Lang = "en" | "ar";

/* -------------------------------------------------------------------- speech in */

type RecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
};
type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onresult: ((e: RecognitionResultEvent) => void) | null;
};
type RecognitionCtor = new () => RecognitionLike;

const recognitionCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** True in Chrome, Edge and Safari 16+. False in Firefox, where the mic is not offered at all. */
export const speechInputSupported = () => recognitionCtor() !== null;

export type ListenHandlers = {
  /** Words the browser is still guessing at, shown in the box while the visitor talks. */
  onPartial?: (text: string) => void;
  /** The visitor stopped talking: this is what they said. */
  onFinal: (text: string) => void;
  /** Fires true when the mic opens and false when it closes, so the button can show it. */
  onState?: (listening: boolean) => void;
  onError?: (code: string) => void;
};

export type Listener = { stop: () => void; abort: () => void };

export function listen(lang: Lang, handlers: ListenHandlers): Listener | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  // ar-EG, not plain ar: the recogniser is much better on Egyptian speech when it is told which
  // Arabic it is hearing, and it still understands Gulf and MSA well enough to answer.
  rec.lang = lang === "ar" ? "ar-EG" : "en-US";
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  let finalText = "";
  rec.onstart = () => handlers.onState?.(true);
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      const t = r[0]?.transcript ?? "";
      if (r.isFinal) finalText += t;
      else interim += t;
    }
    if (interim) handlers.onPartial?.(interim);
  };
  rec.onerror = (e) => {
    handlers.onState?.(false);
    handlers.onError?.(e?.error ?? "error");
  };
  rec.onend = () => {
    handlers.onState?.(false);
    const said = finalText.trim();
    if (said) handlers.onFinal(said);
  };
  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        /* already closed */
      }
    },
    abort: () => {
      try {
        rec.abort();
      } catch {
        /* already closed */
      }
    },
  };
}

/* --------------------------------------------------------------- what he can do */

// A short command is an instruction, not a question: "وريني المشاريع" should move the page at once,
// not wait on the model. Anything with a question mark, or longer than a command, goes to the model
// exactly as it does today.
export type VoiceAction = {
  kind: "section" | "project" | "intro";
  /** Section id, project slug, or "intro". */
  id: string;
  sayEn: string;
  sayAr: string;
};

const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const ASK_MARK = /[?؟]/;

type Section = { id: string; re: RegExp; sayEn: string; sayAr: string };

// Order matters: the most specific phrase wins, so "كلمه" (talk to him) is not read as "شغل".
const SECTIONS: Section[] = [
  { id: "contact", re: /\b(contact|email|reach him|get in touch)\b|كلمه|اتواصل|تواصل|ايميل|اميل|رقمه|اميله/, sayEn: "Opening his contact section.", sayAr: "تحت، قسم التواصل." },
  { id: "certifications", re: /\b(certs?|certificates?|certifications?)\b|شهادات|شهاده|كورسات|كورس/, sayEn: "Here are his certificates.", sayAr: "دي الشهادات." },
  { id: "experience", re: /\b(experience|cv|resume|work history)\b|خبره|الخبرات|سيره/, sayEn: "Here is where he has worked.", sayAr: "دي خبرته." },
  { id: "skills", re: /\b(skills?|stack|technologies)\b|مهارات|مهاره|تقنيات|سكلز/, sayEn: "Here is what he works with.", sayAr: "دي مهاراته." },
  { id: "about", re: /\b(about|who is he|who is mohamed)\b|مين محمد|مين هو|نبذه|عنه/, sayEn: "Here is the short version of him.", sayAr: "دي نبذه عنه." },
  { id: "projects", re: /\b(projects?|portfolio|work)\b|مشاريع|مشروعات|اعماله|اعمال/, sayEn: "These are his projects.", sayAr: "دي مشاريعه." },
  { id: "hero", re: /\b(top|start|beginning)\b|الاول|فوق|البدايه/, sayEn: "Back to the top.", sayAr: "رجعت لفوق." },
];

const OPEN_VERB = /\b(open|show|go|jump|take me|scroll)\b|افتح|وريني|ورين|روح|وديني|خدني|انزل|طلع/;

// The names people actually say out loud, in Arabic, for the projects that have them. The slug and
// the English title are matched automatically; these are the spoken forms a recogniser returns.
const SPOKEN_ALIASES: Record<string, string[]> = {
  "ai-office": ["اي اي اوفيس", "اي اوفيس", "ai office", "اوفيس"],
  medagent: ["ميد اجنت", "ميداجنت", "ميد اجينت", "ميدجنت", "med agent"],
  "tryon-studio": ["تراي اون", "ترايون", "try on"],
  "netauto-lab": ["نت اوتو", "نتاوتو", "netauto"],
  "ai-personal-assistant": ["المساعد الشخصي", "personal assistant"],
  "deep-learning-book-rag": ["ديب ليرنينج", "deep learning"],
};

/** A named project on the site, so "افتح ميد اجنت" opens its page instead of describing it. */
const namedProject = (text: string) => {
  const t = ` ${fold(text)} `;
  for (const p of PROJECTS) {
    const names = [p.slug, p.shortTitle, p.title, p.titleAr, ...(SPOKEN_ALIASES[p.slug] ?? [])]
      .filter((v): v is string => typeof v === "string" && v.length > 2)
      .map((v) => fold(v).replace(/ /g, " "));
    if (names.some((n) => n.length > 2 && t.includes(` ${n} `))) return p;
  }
  return null;
};

export function routeAction(question: string, ar: boolean): VoiceAction | null {
  const raw = question.trim();
  if (!raw || ASK_MARK.test(raw)) return null;
  if (raw.length > 64) return null;
  const t = ` ${fold(raw)} `;

  const project = namedProject(raw);
  if (project && OPEN_VERB.test(t)) {
    return {
      kind: "project",
      id: project.slug,
      sayEn: `Opening ${project.shortTitle || project.title}.`,
      sayAr: `بفتحلك صفحة ${project.titleAr || project.shortTitle || project.title}.`,
    };
  }

  // A bare section name ("projects", "المشاريع") is also a command, but only when nothing else is
  // asked: "projects or skills first?" is a question and stays with the model.
  const isCommand = OPEN_VERB.test(t) || t.trim().split(" ").length <= 3;
  if (!isCommand) return null;

  for (const s of SECTIONS) {
    if (s.re.test(t)) return { kind: "section", id: s.id, sayEn: s.sayEn, sayAr: s.sayAr };
  }

  if (/\b(introduce yourself|intro|say hi|who are you)\b|عرف بنفسك|عرفني بنفسك|مين انت|مين حضرتك/.test(t)) {
    return { kind: "intro", id: "intro", sayEn: "One moment.", sayAr: "ثانية واحدة." };
  }
  return null;
}
