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
  /** The mic closed with nothing usable in it (silence, or a recogniser that gave up). */
  onEmpty?: () => void;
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
    else handlers.onEmpty?.();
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
export type ContactFocus = "phone" | "email" | "whatsapp" | "linkedin" | "github";

export type VoiceAction = {
  kind: "section" | "project" | "intro" | "cv" | "contact" | "lang" | "book" | "stop" | "repeat";
  /** Section id, project slug, "intro" / "cv" / "contact", or the language code for "lang". */
  id: string;
  /** For kind "contact": which button in the contact section the visitor asked for. */
  focus?: ContactFocus;
  /** For kind "contact": the visitor asked to open it, not to be shown where it is. */
  open?: boolean;
  sayEn: string;
  sayAr: string;
};

const fold = (s: string) =>
  s
    // A shadda or any other vowel mark sits inside the word, and stripping it as punctuation splits
    // the word in two ("حمّل" became "حم ل", which no verb pattern could match).
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .toLowerCase()
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const ASK_MARK = /[?؟]/;

// A recogniser does not return the same letters twice: the same sentence comes back as "وديني" or
// "ودني", "خدني" or "خذني", "الميد اجنت" or "الميدى اجنتي". Every pattern is therefore tested against
// two spellings of what was heard: the plain fold, and a reduced form where weak letters drop out and
// the letters Egyptians say alike are written alike (ذ and ض as د, ث as ت, ق as ك). One of the two
// catches a word however the recogniser spelled it, and the tables below carry both spellings.
const loose = (s: string) =>
  fold(s)
    .replace(/[ذض]/g, "د")
    .replace(/ث/g, "ت")
    .replace(/ق/g, "ك")
    .replace(/[يى]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// "الميد اجنت" and "ميد اجنت" are the same name to a listener, so both sides drop the article before
// matching: otherwise a spoken "ال" in front of a project name loses the project.
const stripAl = (s: string) => s.replace(/(^|\s)ال/g, " ").replace(/\s+/g, " ").trim();

// A question is never a command, whatever punctuation the recogniser dropped: "خبرته ايه" and
// "مين محمد" have no question mark when they come out of a microphone.
const QUESTION = /(^|\s)(ايه|إيه|إيا|ايه\?|كام|فين|ليه|ليش|امتى|ازاي|إزاي|هل|مين|هو|هي|عنده|عندها|بتاعه|بتاع|قد\s?ايه|what|who|whom|whose|how|where|when|why|which|does|do|did|is|are|can|could|would|should|tell)(\s|$)/i;

// How a person asks to be taken somewhere, rather than the terse form a developer would type:
// "وديني لصفحة المشاريع", "خدني على الشهادات", "take me to the projects", "go to the project page".
const MOTION =
  /\b(take me|bring me|go to|get me to|open|show me|show|jump to|scroll to|navigate to|navigate|i want to see|i wanna see|i want to go|let me see|can you show|where can i see)\b|وديني|ودني|خدني|خذني|روحني|روحنا|افتح|افتحلي|اعرض|اعرضلي|وريني|ورين|عايز\s?(?:اشوف|أشوف|اروح|أروح)|عاوز\s?(?:اشوف|أشوف|اروح|أروح)|يلا\s?بينا|هاتلي|جيبلي|طلعني|وصلني|انزل\s?لي|ودن|خدن|روحن|ورن|عاز|خدن|ودن|وذن|افثح/;

// Asking for the CV is asking for the file, so it opens the file. It is not a scroll and not a question.
const CV_WORD = /\bcv\b|\bresume\b|السيره|سيره|السره|سره|السيفي|سيفي|السفي|سفي|ذاتيه|ذاته|السي في|سي في|الس ف|س ف/;
// "السيرة الذاتية" heard with ذ as د: the word has to stand alone, or "الشهادات" (which contains the
// same three letters) would be read as a CV request.
const CV_DAMAGED = /(^|\s)ال?دات(يه|ه|ي)?(\s|$)/;
// The assistant doing things rather than describing them: book the call, stop, say that again. Each is
// a short utterance with one job, so they are matched tightly and checked before the destinations.
const STOP_WORD = /(^|\s)(اسكت|اسكتي|اسكتوا|بس|خلاص|كفايه|كفاية|توقف|قف|بلاش|هدوء|stop|quiet|enough|silence|shut up)(\s|$)/;
const REPEAT_WORD = /قول\s?تاني|تاني\s?مره|تاني\s?مرة|عيد\s?كلامك|اعيد|أعيد|كرر|\bagain\b|\brepeat\b|\bsay that again\b|\bonce more\b/;
const BOOK_WORD = /احجز|احجزلي|احجز\s?لي|حجز|مكالمه|مكالمة|\bbook\s+(?:a\s+|the\s+)?(?:call|meeting)\b|\bbooking\b|\bschedule\s+(?:a\s+)?call\b|\b15\s?-?\s?minute\s+call\b|\bquick\s+call\b/;

// Switching the site's language by voice: "غير اللغة", "حول للعربي", "اتكلم انجليزي", "switch to English".
// With no language named it flips to the other one, because that is what "change the language" means to
// someone standing on a page that is already in one of them.
const LANG_SWITCH =
  /غير\s?اللغ|غيّر\s?اللغ|بدل\s?اللغ|حول\s?اللغ|حول\s?لل|اتكلم\s?(?:عربي|بالعربي|انجليزي|بالانجليزي|إنجليزي)|\bswitch\s+(?:to\s+)?(?:english|arabic)\b|\bchange\s+(?:the\s+)?language\b|\bspeak\s+(?:in\s+)?(?:english|arabic)\b|\b(?:english|arabic)\s+please\b/i;
const LANG_AR = /عربي|عربية|العربية|بالعربي|\barabic\b/i;
const LANG_EN = /انجليزي|انجليزية|إنجليزي|الإنجليزية|بالانجليزي|\benglish\b/i;

// A person who says "مشروع" has told you they mean a project. That word outranks every other
// vocabulary in the sentence: "وريني مشروع مطابقة السيرة الذاتية" is the Job-Resume Matching page, not
// the CV, even though the project's own name contains the words for the CV.
const PROJECT_WORD = /مشروع|مشاريع|مشروعي|\bprojects?\b/;
const CV_ASK = /\b(send|show|open|get|see|download|view)\b|ابعت|بعتل|ارسل|عايز|عاوز|وريني|ورن|افتح|نزل|حمل/;
// The word on its own is the download: "cv", "resume", "السيرة الذاتية", "سي في", with a please around it.
const BARE_CV = /^(cv|resume|the cv|his cv|السيره|سيره|السره|سره|السيفي|سيفي|السفي|سفي|السف|سف|السيره الذاتيه|سيره ذاتيه|السره الذاته|الس ف|سي في|السي في)$/;

// The things the page can actually hand a visitor: the number, the email, WhatsApp, LinkedIn, GitHub.
// A spoken request takes them there and marks the button; it never sends anything on its own.
const CONTACT_TARGETS: { focus: ContactFocus; re: RegExp; sayEn: string; sayAr: string; openEn: string; openAr: string }[] = [
  { focus: "whatsapp", re: /واتس|واتساب|\bwhatsapp\b/, sayEn: "His WhatsApp is in the contact section, marked for you.", sayAr: "الواتساب تحت في قسم التواصل، معلّم عليه.", openEn: "Opening WhatsApp.", openAr: "بفتحلك واتساب." },
  { focus: "email", re: /ايميل|اميل|ايمل|امل|ميل|\bemail\b|\bmail\b|\bmeal\b/, sayEn: "His email is in the contact section, marked for you.", sayAr: "الإيميل تحت في قسم التواصل، معلّم عليه.", openEn: "Opening his email.", openAr: "بفتحلك الإيميل." },
  { focus: "phone", re: /رقم|ركم|نمرته|نمرت|تليفونه|تلفون|موبايله|موبايل|\bphone\b|\bnumber\b|\bcall him\b/, sayEn: "His number is in the contact section, marked for you.", sayAr: "رقمه تحت في قسم التواصل، معلّم عليه.", openEn: "Calling his number.", openAr: "بتصل برقمه." },
  { focus: "linkedin", re: /لينكد|لينكدان|لنكد|\blinkedin\b/, sayEn: "His LinkedIn is in the contact section, marked for you.", sayAr: "اللينكد إن تحت في قسم التواصل، معلّم عليه.", openEn: "Opening his LinkedIn.", openAr: "بفتحلك لينكد إن." },
  { focus: "github", re: /جيت\s?هاب|جيثب|جثب|جتب|جت\s?هاب|جيتهاب|بيت\s?هام|جت\s?هام|\bgithub\b/, sayEn: "His GitHub is in the contact section, marked for you.", sayAr: "الجيت هاب تحت في قسم التواصل، معلّم عليه.", openEn: "Opening his GitHub.", openAr: "بفتحلك جيت هاب." },
];
const CONTACT_VERB = /ابعت|نبعت|بعتل|بعت|ارسل|راسل|اتصل|كلم|اتواصل|\b(send|open|show|get|call|text|message|write|find|give)\b/;

// Politeness is not part of the command: "السي في من فضلك" is the same instruction as "السي في".
const FILLER = /(^|\s)(please|pls|thanks|thank you|for me|now|يا حمو|حمو|من فضلك|لو سمحت|بليز|الله يكرمك|بعد اذنك)(\s|$)/g;

type Section = { id: string; re: RegExp; sayEn: string; sayAr: string };

const SECTIONS: Section[] = [
  // Only commands live here. A word a visitor would use in a question - cv, email, "مين محمد",
  // "خبرته ايه" - must not appear in any pattern, or a question gets answered with a scroll instead of
  // an answer. The question-word guard catches the same shape again from the other side.
  { id: "projects", re: /مشاريع|مشاريع|مشروع|مشروعات|اعماله|اعمال|مشارع|مشرع|projects?|portfolio|بورتفوليو/, sayEn: "These are his projects.", sayAr: "دي مشاريعه." },
  { id: "certifications", re: /شهادات|شهاده|شهادة|كورسات|كورس|شهدات|certificates?|certifications?|certs?/, sayEn: "Here are his certificates.", sayAr: "دي الشهادات." },
  { id: "skills", re: /مهارات|مهاره|مهارة|تقنيات|سكلز|skills?|stack|technologies/, sayEn: "Here is what he works with.", sayAr: "دي مهاراته." },
  { id: "experience", re: /خبره|خبرة|خبرات|خبر|experience|work history/, sayEn: "Here is where he has worked.", sayAr: "دي خبرته." },
  { id: "contact", re: /التواصل|تواصل|الكونتاكت|كونتاكت|كلمه|اتواصل|تاصل|contact|get in touch/, sayEn: "Opening his contact section.", sayAr: "تحت، قسم التواصل." },
  // The page has no education section of its own and his education is written in About, so a visitor
  // who asks to be taken to it lands there instead of being told the page cannot do it.
  { id: "about", re: /اباوت|الاباوت|التعليم|تعليم|education|عن\s?محمد|نبذه|نبذة|نبذ|\babout\b/, sayEn: "Here is the short version of him.", sayAr: "دي نبذه عنه." },
  { id: "hero", re: /فوق|البدايه|البداية|البداه|البداة|البذايه|البذاية|\btop\b|\bstart\b|\bbeginning\b/, sayEn: "Back to the top.", sayAr: "رجعت لفوق." },
];

// The names people actually say out loud, in Arabic, for the projects that have them. The slug and
// the English title are matched automatically; these are the spoken forms a recogniser returns.
const SPOKEN_ALIASES: Record<string, string[]> = {
  "ai-office": ["اي اي اوفيس", "اي اوفيس", "ai office", "اوفيس"],
  medagent: ["ميد اجنت", "ميداجنت", "ميد اجينت", "ميدجنت", "med agent"],
  "tryon-studio": ["تراي اون", "ترايون", "try on"],
  "netauto-lab": ["نت اوتو", "نتاوتو", "netauto"],
  qaseer: ["قصير", "قيسر", "كيسر", "qaseer"],
  "ai-personal-assistant": ["المساعد الشخصي", "personal assistant"],
  "deep-learning-book-rag": ["ديب ليرنينج", "deep learning"],
};

// Two-word fragments of a project's name, built once, kept only when they belong to exactly one
// project: "مطابقة السيرة" and "أمراض القلب" are names, "نظام" and "على" are not. This is what lets a
// visitor name a project by a piece of it - "مشروع مطابقة السيرة" - instead of the whole title.
const FRAGMENTS: { slug: string; text: string; words: number }[] = (() => {
  const seen = new Map<string, Set<string>>();
  for (const p of PROJECTS) {
    for (const raw of [p.title, p.shortTitle, p.titleAr, ...(SPOKEN_ALIASES[p.slug] ?? [])]) {
      if (typeof raw !== "string" || raw.length < 6) continue;
      const words = stripAl(fold(raw)).split(" ").filter(Boolean);
      for (let i = 0; i + 1 < words.length; i++) {
        const frag = words[i] + " " + words[i + 1];
        if (frag.replace(/ /g, "").length < 8) continue;
        const set = seen.get(frag) ?? new Set<string>();
        set.add(p.slug);
        seen.set(frag, set);
      }
    }
  }
  const out: { slug: string; text: string; words: number }[] = [];
  for (const [text, slugs] of seen) if (slugs.size === 1) out.push({ slug: [...slugs][0], text, words: 2 });
  return out;
})();

/** A named project on the site, so "افتح ميد اجنت" opens its page instead of describing it. */
const namedProject = (text: string) => {
  // Returns the project and how many words the name it matched carries, so a name that is most of
  // what was said can stand on its own without a verb in front of it.
  const tight = (v: string) => stripAl(fold(v)).replace(/\s+/g, "");
  const forms = [` ${stripAl(fold(text))} `, ` ${stripAl(loose(text))} `];
  const tightForm = tight(text);
  // The same comparison again in the reduced spelling, so a name heard with a dropped weak letter or
  // a ق said as ك ("قصير" as "قصر" or "كصير") still lands on the project.
  const tightLoose = stripAl(loose(text)).replace(/\s+/g, "");
  for (const p of PROJECTS) {
    const raw = [p.slug, p.shortTitle, p.title, p.titleAr, ...(SPOKEN_ALIASES[p.slug] ?? [])]
      .filter((v): v is string => typeof v === "string" && v.length > 2);
    for (const v of raw) {
      const spaced = [` ${stripAl(fold(v))} `, ` ${stripAl(loose(v))} `];
      const t = tight(v);
      // The spaced forms catch a name said normally; the tight form catches the one space a
      // recogniser drops between two words of a name ("جيتهاب", "استوديوالقياس").
      const hitSpaced = spaced.some((n) => n.trim().length > 4 && forms.some((f) => f.includes(n)));
      const tl = stripAl(loose(v)).replace(/\s+/g, "");
      // A dropped space can also swallow the article that followed it ("استوديو القياس" heard as
      // "استوديوالقياس"), so the comparison runs a third time with every "ال" taken out.
      const bare = (v: string) => stripAl(loose(v)).replace(/\s+/g, "").replace(/ال/g, "");
      const hitTight =
        (t.length >= 4 && tightForm.includes(t)) ||
        (tl.length >= 3 && tightLoose.includes(tl)) ||
        (bare(v).length >= 3 && bare(text).includes(bare(v)));
      if (hitSpaced || hitTight) {
        return { project: p, nameWords: stripAl(fold(v)).split(" ").filter(Boolean).length };
      }
    }
  }
  return null;
};

/** The project a two-word fragment of its name belongs to, when the visitor said "project". */
const fragmentProject = (text: string) => {
  const forms = [` ${stripAl(fold(text))} `, ` ${stripAl(loose(text))} `];
  const tight = stripAl(loose(text)).replace(/\s+/g, "");
  for (const f of FRAGMENTS) {
    if (forms.some((x) => x.includes(` ${f.text} `)) || tight.includes(f.text.replace(/ /g, ""))) {
      const p = PROJECTS.find((x) => x.slug === f.slug);
      if (p) return { project: p, nameWords: f.words };
    }
  }
  return null;
};

const coreWordsEarly = (folded: string) => {
  const core = folded.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  return core ? core.split(" ").length : 0;
};

const projectAction = (match: { project: (typeof PROJECTS)[number]; nameWords: number }): VoiceAction => {
  const project = match.project;
  return {
    kind: "project",
    id: project.slug,
    sayEn: `Opening ${project.shortTitle || project.title}.`,
    sayAr: `بفتحلك صفحة ${project.titleAr || project.shortTitle || project.title}.`,
  };
};

export function routeAction(question: string, ar: boolean): VoiceAction | null {
  const raw = question.trim();
  if (!raw || ASK_MARK.test(raw)) return null;
  if (raw.length > 80) return null;
  const folded = fold(raw);
  // A language switch is never a fact question, so it is checked before the question guard: "غير اللغة
  // بتاع البورتفوليو" carries the word "بتاع" and would otherwise be treated as a question.
  if (LANG_SWITCH.test(folded)) {
    const wantAr = LANG_AR.test(folded) && !LANG_EN.test(folded);
    const wantEn = LANG_EN.test(folded) && !LANG_AR.test(folded);
    const target: Lang = wantAr ? "ar" : wantEn ? "en" : ar ? "en" : "ar";
    return {
      kind: "lang",
      id: target,
      sayEn: target === "ar" ? "Switching to Arabic." : "Switching to English.",
      sayAr: target === "ar" ? "بحول للعربي." : "بحول للإنجليزي.",
    };
  }

  if (QUESTION.test(` ${folded} `)) return null;
  // Both spellings of what was heard, so one pattern table covers "وديني" and "ودني" alike.
  const t = ` ${folded} || ${loose(raw)} `;
  // "اسكت" and "قول تاني" are about the conversation, not the site, and they are short by nature.
  if (STOP_WORD.test(t) && coreWordsEarly(folded) <= 4) {
    return { kind: "stop", id: "stop", sayEn: "Okay.", sayAr: "تمام." };
  }
  if (REPEAT_WORD.test(t) && coreWordsEarly(folded) <= 5) {
    return { kind: "repeat", id: "repeat", sayEn: "Again.", sayAr: "تاني." };
  }


  const motion = MOTION.test(t);
  const coreF = folded.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  const coreL = loose(raw).replace(FILLER, " ").replace(/\s+/g, " ").trim();
  const coreWords = coreF ? coreF.split(" ").filter(Boolean).length : 0;
  const bareCv = BARE_CV.test(coreF) || BARE_CV.test(coreL);

  const match = namedProject(raw) ?? (PROJECT_WORD.test(t) ? fragmentProject(raw) : null);

  // The visitor said "project" and named one: that is the answer, whatever else the sentence carries.
  // No CV word, no contact word and no verb can outrank it.
  if (match && PROJECT_WORD.test(t)) return projectAction(match);

  // Booking the call is the one action that leaves the site on purpose. It is checked after the
  // projects, because a project name can contain the word "book" (Deep Learning Book RAG).
  if (!match && BOOK_WORD.test(t) && coreWordsEarly(folded) <= 7) {
    return { kind: "book", id: "call", sayEn: "Opening the booking for his 15-minute call.", sayAr: "بفتحلك حجز مكالمة الربع ساعة." };
  }

  // The CV is a file, not a section: asking for it opens it, and the word on its own is already a
  // request. A question about the CV ("ايه السيرة الذاتية") was stopped by the guard above. A project
  // whose own name contains the words (the job-resume matching system) is checked first, or asking
  // for it would download the CV instead of opening the project.
  if (!match && !PROJECT_WORD.test(t) && (CV_WORD.test(t) || CV_DAMAGED.test(t) || bareCv) && (motion || CV_ASK.test(t) || bareCv || coreWords <= 3)) {
    // There are two CVs on the page; "the network CV" is the second one and it is asked for by name.
    const network = /network|شبك|الشبكه|الشبكة|نتورك/.test(t);
    return network
      ? { kind: "cv", id: "cv-network", sayEn: "Downloading his network CV.", sayAr: "بتحمل السيرة الذاتية للشبكة." }
      : { kind: "cv", id: "cv", sayEn: "Downloading his CV.", sayAr: "بتحمل السيرة الذاتية." };
  }

  // A contact detail: the page has the number, the email, WhatsApp, LinkedIn and GitHub. The visitor
  // is taken to the contact section with that button marked - nothing is sent from a spoken sentence.
  if (CONTACT_VERB.test(t) || motion || coreWords <= 4) {
    for (const c of CONTACT_TARGETS) {
      if (c.re.test(t)) {
        // "افتح واتساب" means open it; "وريني رقمه" means show me where it is. The handler uses this to
        // decide whether to follow the link or to mark the button and wait for a tap.
        const open = /افتح|افتحلي|open|كلمه|call him|ابعت|نبعت|بعت|ارسل|راسل|send|write|email him|whatsapp him/i.test(folded);
        return { kind: "contact", id: "contact", focus: c.focus, open, sayEn: open ? c.openEn : c.sayEn, sayAr: open ? c.openAr : c.sayAr };
      }
    }
    // "ابعت لمحمد" with the word after it eaten by the recogniser is still a request to write to him,
    // and the site's way of doing that is the email button.
    if (/ابعت|نبعت|بعتل|ارسل|\bsend\b/.test(t) && /محمد|mohamed/.test(t)) {
      return { kind: "contact", id: "contact", focus: "email", open: true, sayEn: "Opening his email.", sayAr: "بفتحلك الإيميل." };
    }
  }

  // A named project opens when there is a verb, or when the name is most of what was said: the
  // visitor who says only "نظام مطابقة السيرة الذاتية بالوظائف" wants that page, not a description.
  if (match && (motion || coreWords <= 3 || match.nameWords * 2 >= coreWords)) return projectAction(match);

  // A bare section name is enough when it is the whole sentence: "المشاريع" on its own is an
  // instruction; "المشاريع اللي عملها في الشركة" is not, and goes to the model.
  if (motion || coreWords <= 2) {
    for (const s of SECTIONS) {
      if (s.re.test(t)) return { kind: "section", id: s.id, sayEn: s.sayEn, sayAr: s.sayAr };
    }
  }

  if (/\b(introduce yourself|intro|say hi|who are you)\b|عرف بنفسك|عرفني بنفسك|مين انت/.test(t)) {
    return { kind: "intro", id: "intro", sayEn: "One moment.", sayAr: "ثانية واحدة." };
  }
  return null;
}

/* ------------------------------------------------------- record and send (flagged off) */

// The browser recogniser is English-only on iOS and mangles Arabic, so the real fix is to record the
// clip and let a server transcribe it. That server is not there yet: this half stays dark until
// NEXT_PUBLIC_HAMO_STT points at a route that takes a multipart "audio" field plus a "lang" field and
// answers {"text": "..."}. Until then sttEndpoint() returns null and nothing below is used.
// The transcription route lives on the worker the widget already talks to, so it is the default and
// nothing has to be configured for it to work. NEXT_PUBLIC_HAMO_STT overrides it (a preview build can
// point at a preview worker); set it to "off" to turn the record-and-send path off entirely.
const STT_DEFAULT = "https://hamo-api.mohamedmostafametawea.workers.dev/stt";

export const sttEndpoint = (): string | null => {
  const v = typeof process !== "undefined" ? process.env.NEXT_PUBLIC_HAMO_STT : undefined;
  if (v === "off") return null;
  if (v && /^https?:\/\//.test(v)) return v;
  return STT_DEFAULT;
};

const MAX_CLIP_MS = 15000;
// How long a silence ends the turn. Two seconds, not one and a half: a person thinking in the middle
// of a sentence pauses for about that long, and in a hands-free conversation a pause that ends the
// turn makes the visitor start again. The cost of the extra half second is half a second of waiting.
const SILENCE_MS = 2000;
const SPEECH_LEVEL = 0.015;

/**
 * Records one question and sends it to the transcription route.
 * Stops by itself a moment after the visitor stops talking, or at fifteen seconds.
 */
export async function recordAndTranscribe(
  endpoint: string,
  lang: Lang,
  onState?: (recording: boolean) => void,
): Promise<string> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw new Error("no-recorder");
  }
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    const name = e && typeof e === "object" && "name" in e ? String((e as { name?: string }).name) : "";
    // A refused permission and a device with no microphone are different things to the visitor.
    throw new Error(name === "NotAllowedError" || name === "SecurityError" ? "mic-blocked" : "no-mic");
  }
  const stop = () => {
    try {
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      /* already stopped */
    }
  };
  try {
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(stream);
    const done = new Promise<Blob>((resolve) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
    });
    rec.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    rec.start();
    onState?.(true);

    // Watch the level so the clip ends when he stops talking, not when he presses stop.
    let quietSince = Date.now();
    let heard = false;
    const started = Date.now();
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const ctx = Ctx ? new Ctx() : null;
    const analyser = ctx ? ctx.createAnalyser() : null;
    if (ctx && analyser) {
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
    }
    const buf = analyser ? new Uint8Array(analyser.fftSize) : null;
    const tick = window.setInterval(() => {
      if (analyser && buf) {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        if (rms > SPEECH_LEVEL) {
          heard = true;
          quietSince = Date.now();
        }
      }
      const quiet = Date.now() - quietSince;
      const spent = Date.now() - started;
      if (spent > MAX_CLIP_MS || (heard && quiet > SILENCE_MS) || (!heard && spent > 6000)) {
        window.clearInterval(tick);
        try {
          rec.stop();
        } catch {
          /* already stopped */
        }
      }
    }, 120);

    const blob = await done;
    window.clearInterval(tick);
    if (ctx) { try { await ctx.close(); } catch { /* ignore */ } }
    if (!blob.size) throw new Error("empty-clip");
    // A clip nobody spoke into is not sent: transcription on silence comes back as an invented
    // sentence (Whisper's best-known failure), and an invented sentence becomes a question the
    // visitor never asked. The visitor is told it heard nothing instead.
    if (!heard) throw new Error("no-speech");

    // Safari records audio/mp4, Chrome and Android record audio/webm, and the transcription service
    // reads the extension before it reads the bytes - so the name has to follow the type, or an
    // iPhone clip is handed over as a file the server thinks it cannot decode.
    const type = (blob.type || "").toLowerCase();
    const ext = type.includes("mp4") || type.includes("m4a") || type.includes("aac") ? "mp4" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
    const form = new FormData();
    form.append("audio", blob, `question.${ext}`);
    // How long the clip is, and which page it was spoken on. Neither decides the language of the
    // transcript: the route transcribes first with no language at all, and only when a very short clip
    // comes back as something impossible ("ايميل" as "meal", "جيت هاب" as Korean) does it try again
    // with the page's language, keeping whichever transcript is real. A one-word clip gives the model
    // almost nothing to work from, which is the whole reason it needs the second try.
    form.append("durationMs", String(Math.max(0, Date.now() - started)));
    form.append("pageLang", lang);
    // No language hint is sent on purpose. The page's locale is not the visitor's language: an
    // Arabic speaker who lands on the English page (which is what the bare URL serves) would have his
    // Arabic handed to the model as English, and "so many" is what that sounds like in a transcript.
    // The model detects the language from the clip, and the answer follows the language of the
    // question it produced, so an Arabic question gets an Arabic answer on either page.
    void lang;
    const res = await fetch(endpoint, { method: "POST", body: form });
    if (!res.ok) {
      // 422 is the route saying it heard nothing usable; 429 is the worker's own rate limit. The
      // visitor gets a different sentence for each, because the fix is different.
      if (res.status === 422) throw new Error("no-speech");
      if (res.status === 429 || res.status === 503) throw new Error("busy");
      throw new Error(`stt-${res.status}`);
    }
    const data: unknown = await res.json();
    const text = typeof data === "object" && data !== null && typeof (data as { text?: unknown }).text === "string" ? (data as { text: string }).text : "";
    const clean = text.trim();
    if (!clean) throw new Error("empty-text");
    return clean;
  } finally {
    onState?.(false);
    stop();
  }
}

/**
 * Speak once and get the text, whatever happens to the transcription route.
 *
 * The route is the good listener - it hears Arabic on a phone, which the browser's own recogniser
 * cannot - but it runs on a small daily quota, and when that quota is spent the microphone would
 * otherwise go dead on a live page. So the recorded path is tried first, and only if it reports
 * "busy" (the route is out of quota or down) does the browser's recogniser get a turn. Its Arabic is
 * poor on iOS, which is why it is the fallback and not the first choice.
 */
export async function transcribeWithFallback(
  endpoint: string | null,
  lang: Lang,
  onState?: (recording: boolean) => void,
): Promise<string> {
  if (!endpoint) return recordAndTranscribe("", lang, onState);
  try {
    return await recordAndTranscribe(endpoint, lang, onState);
  } catch (e) {
    const code = e instanceof Error ? e.message : "";
    if (!/^(busy|stt-5\d\d)$/.test(code)) throw e;
    // A browser with no recogniser at all (Firefox) cannot take this turn, and telling that visitor the
    // server is busy is both untrue and useless: they are told to type, in the same words a browser
    // with no microphone gets, and the typed path is untouched.
    if (!speechInputSupported()) throw new Error("type-instead");
    // The recogniser half has to look like the recorded half from the outside: the same listening
    // state, raised when it starts and cleared when it ends, including when it ends in nothing.
    const spoken = await new Promise<string | null>((resolve) => {
      let settled = false;
      const finish = (value: string | null) => {
        if (settled) return;
        settled = true;
        onState?.(false);
        resolve(value);
      };
      const l = listen(lang, {
        onState: (on) => onState?.(on),
        onFinal: (t) => finish(t),
        onEmpty: () => finish(null),
        onError: () => finish(null),
      });
      if (!l) {
        settled = true;
        resolve(null);
      }
    });
    if (!spoken) throw e;
    return spoken;
  }
}
