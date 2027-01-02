"use client";

// Hamo's voice layer: talk to him instead of typing, and have him answer out loud and then keep
// listening, the way the assistant in the clip Mohamed sent works (he speaks Egyptian Arabic into
// the page and it answers in its own voice, in about a second, and moves the page for him).
//
// Nothing here needs a server, a key or a model: speech in is the browser's own SpeechRecognition
// and speech out is the browser's own speechSynthesis, so the widget stays a static export and
// costs nothing per visitor. Where a browser has no microphone support the typed box is untouched.

import { PROJECTS } from "./projects";
import { CONTACT_EMAIL, CONTACT_PHONE, whatsappUrl } from "./contact";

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
  /** For kind "contact" on WhatsApp: the visitor asked to send a message, not just to open the chat. */
  compose?: boolean;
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
  { focus: "whatsapp", re: /واتس|واتساب|\bwhatsapp\b/, sayEn: `His WhatsApp is ${CONTACT_PHONE.display}, in the contact section.`, sayAr: `الواتساب ${CONTACT_PHONE.display}، وتحت في قسم التواصل.`, openEn: "Opening WhatsApp.", openAr: "بفتحلك واتساب." },
  { focus: "email", re: /ايميل|اميل|ايمل|امل|ميل|\bemail\b|\bmail\b|\bmeal\b/, sayEn: `His email is ${CONTACT_EMAIL}.`, sayAr: `الإيميل ${CONTACT_EMAIL}.`, openEn: "Opening his email.", openAr: "بفتحلك الإيميل." },
  { focus: "phone", re: /رقم|ركم|نمرته|نمرت|تليفونه|تلفون|موبايله|موبايل|أكلمه|اكلمه|أكلم|اكلم|\bphone\b|\bnumber\b|\bcall (him|mohamed)\b/, sayEn: `His number is ${CONTACT_PHONE.display}.`, sayAr: `رقمه ${CONTACT_PHONE.display}.`, openEn: "Calling his number.", openAr: "بتصل برقمه." },
  { focus: "linkedin", re: /لينكد|لينكدان|لنكد|\blinkedin\b/, sayEn: "His LinkedIn is in the contact section.", sayAr: "اللينكد إن تحت في قسم التواصل.", openEn: "Opening his LinkedIn.", openAr: "بفتحلك لينكد إن." },
  { focus: "github", re: /جيت\s?هاب|جيثب|جثب|جتب|جت\s?هاب|جيتهاب|بيت\s?هام|جت\s?هام|\bgithub\b/, sayEn: "His GitHub is in the contact section.", sayAr: "الجيت هاب تحت في قسم التواصل.", openEn: "Opening his GitHub.", openAr: "بفتحلك جيت هاب." },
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
  { id: "about", re: /اباوت|الاباوت|التعليم|تعليم|education|عن\s?محمد|نبذه|نبذة|نبذ|\babout\b/, sayEn: "Mohamed is an AI engineer. B.Sc. in Communication & Electronics Engineering, October 6 University, GPA 3.44/4.0.", sayAr: "\u0645\u062d\u0645\u062f \u0645\u0647\u0646\u062f\u0633 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a\u060c \u0628\u0643\u0627\u0644\u0648\u0631\u064a\u0648\u0633 \u0647\u0646\u062f\u0633\u0629 \u0627\u062a\u0635\u0627\u0644\u0627\u062a \u0648\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u0627\u062a \u0645\u0646 \u062c\u0627\u0645\u0639\u0629 \u0623\u0643\u062a\u0648\u0628\u0631 6 \u0628\u062a\u0642\u062f\u064a\u0631 3.44 \u0645\u0646 4." },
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
        const open = /افتح|افتحلي|open|كلمه|call him|ابعت|نبعت|بعت|ارسل|راسل|send|write|email (him|mohamed)|mail (him|mohamed)|whatsapp him/i.test(folded);
        // "ابعت له رسالة على الواتساب" wants the chat with the words in it, not just the chat.
        const compose = c.focus === "whatsapp" && /رسال|رساله|رسالة|ميسدج|مسج|\bmessage\b|\btext him\b|ابعت|بعتل|قول له|كلّمه|كلمه/i.test(folded);
        return { kind: "contact", id: "contact", focus: c.focus, open, compose, sayEn: open ? c.openEn : c.sayEn, sayAr: open ? c.openAr : c.sayAr };
      }
    }
    // "ابعت لمحمد" with the word after it eaten by the recogniser is still a request to write to him,
    // and the site's way of doing that is the email button.
    if (/ابعت|نبعت|بعتل|بعت|ارسل|راسل|اتواصل|\bsend\b|\bwrite to\b/.test(t) && /محمد|mohamed/.test(t)) {
      return { kind: "contact", id: "contact", focus: "email", open: true, sayEn: "Opening his email.", sayAr: "بفتحلك الإيميل." };
    }
  }

  // A project name followed by a state word is a question about the project, not a request to open it:
  // "MedAgent شغال؟" was opened as a page load, and when the page answered it came back as the project's
  // description. The answer layer owns that question, so the router steps out of the way.
  if (match && /(شغال|شغاله|شغالة|لايف|منشور|متاح|أجربه|اجربه|أجرب|ديمو|تجربة|\blive\b|deployed|shipped|online|working|\btry\b|demo|trial|who (built|made)|\bbuilt\b)/i.test(t)) return null;

  // A named project opens when there is a verb, or when the name is most of what was said: the
  // visitor who says only "نظام مطابقة السيرة الذاتية بالوظائف" wants that page, not a description.
  // Navigation needs an explicit open or show verb. A project name on its own, or a name with a state
  // word - "medagent live", "medagent status", "MedAgent شغال" - is a question and is answered, not
  // turned into a page load.
  if (match && motion) return projectAction(match);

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

/* ------------------------------------------------------------- record and send */

// The browser recogniser is English-only on iOS and mangles Arabic, so the real listener records the
// clip and lets a server transcribe it: a multipart "audio" field plus a "lang" field, answered with
// {"text": "..."}. That route is the default (sttEndpoint), because it lives on the worker the widget
// already talks to. NEXT_PUBLIC_HAMO_STT overrides it - a preview build can point at a preview worker -
// and setting it to "off" turns the record-and-send path off entirely, leaving the browser recogniser.

/* ------------------------------------------------------------------------- doing it */

// The actions live here, next to the routing that produces them, not scattered through the widget.
// Everything below is what the page itself does when a visitor presses its buttons: the same anchors,
// the same paths, the same sections. Nothing is simulated and nothing is described.

const CONTACT_SEL: Record<ContactFocus, string> = {
  phone: 'a[href^="tel:"]',
  email: 'a[href^="mailto:"]',
  whatsapp: 'a[href*="wa.me"]',
  linkedin: 'a[href*="linkedin.com"]',
  github: 'a[href*="github.com"]',
};

export type ActionEffect = {
  kind: VoiceAction["kind"];
  /** True when the page actually changed: scrolled, navigated, or a link was followed. */
  moved: boolean;
  /** The URL or path the page went to, when there is one. */
  href?: string;
  /** Something the visitor should be told, when the action could not happen. */
  note?: "no-target" | "compose";
};

const firstMatch = (selector: string, scope?: Element | null): HTMLElement | null => {
  const el = (scope?.querySelector(selector) ?? document.querySelector(selector)) as HTMLElement | null;
  return el;
};

/**
 * Follows a real link the way a tap does. `el.click()` is the first choice because it is the browser's
 * own activation, which is what iOS accepts for launching an app; if something swallows it, the
 * navigation is set directly, which is the same destination.
 */
const follow = (el: HTMLElement | null, fallback: string): ActionEffect => {
  if (!el) {
    window.location.href = fallback;
    return { kind: "contact", moved: true, href: fallback };
  }
  const href = el.getAttribute("href") ?? fallback;
  try {
    el.click();
  } catch {
    window.location.href = href;
  }
  return { kind: "contact", moved: true, href };
};

/* --------------------------------------------------------------- the compose sheet */

// A spoken turn carries no user gesture, and Chrome refuses to launch an external protocol (mailto:,
// tel:) without one - silently. So an email is composed on the page instead of handed to the operating
// system: the sheet's own button is a real tap, which is the gesture the mail app needs, and if even
// that is refused the message is still on screen to copy. The address comes from the contact section's
// own link, so the two can never drift apart.
//
// The sheet carries role="dialog", and the site styles dialogs itself: globals.css forces a white panel
// with dark text on every [role="dialog"] in the light theme. That rule is right for the site's own
// dialogs, so it is left alone and the sheet follows the theme instead of fighting it - a light palette
// on the light panel, a dark one when the theme is dark. Every colour below is measured against the
// background it actually lands on; the ratios are in the comment beside each one.
const COMPOSE_ID = "hamo-compose";

function showComposeSheet(mailtoHref: string) {
  const address = mailtoHref.replace(/^mailto:/i, "").split("?")[0];
  const ar = /^\/ar(\/|$)/.test(window.location.pathname);
  const light = document.documentElement.getAttribute("data-theme") === "light";
  // light: white panel (the dialog rule's own background) -> dark text. dark: the panel below.
  const c = light
    ? {
        panel: "#ffffff", border: "#cbd5e1", title: "#0f172a",
        soft: "#334155",   // 12.8:1 on white
        faint: "#475569",  // 8.9:1 on white
        field: "#f8fafc", fieldText: "#0f172a", fieldBorder: "#94a3b8",
        copyBg: "#e2e8f0", copyBorder: "#475569", copyText: "#0f172a",
      }
    : {
        panel: "#0b1220", border: "#334155", title: "#f1f5f9",
        soft: "#cbd5e1",   // 13.2:1 on #0b1220
        faint: "#94a3b8",  // 7.1:1 on #0b1220
        field: "#0f172a", fieldText: "#f1f5f9", fieldBorder: "#64748b",
        copyBg: "#1e293b", copyBorder: "#94a3b8", copyText: "#f1f5f9",
      };
  const old = document.getElementById(COMPOSE_ID);
  if (old) old.remove();

  const wrap = document.createElement("div");
  wrap.id = COMPOSE_ID;
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-label", ar ? "إيميل لمحمد" : "Email Mohamed");
  // max-height against the viewport: the sheet scrolls inside itself rather than pushing its own
  // buttons off the bottom of a phone screen.
  wrap.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:420px;max-height:calc(100dvh - 24px);overflow:auto;z-index:2147483000;background:" + c.panel + ";border:1px solid " + c.border + ";border-radius:16px;padding:12px;box-shadow:0 -10px 40px rgba(0,0,0,.35);font:13px/1.45 system-ui,-apple-system,sans-serif;color:" + c.title + ";text-align:left";

  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px";
  const title = document.createElement("strong");
  title.textContent = ar ? "رسالة لمحمد" : "Message Mohamed";
  title.style.cssText = "color:" + c.title;
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close");
  close.style.cssText = "background:none;border:0;color:" + c.soft + ";font-size:18px;line-height:1;cursor:pointer";
  close.addEventListener("click", () => wrap.remove());
  head.append(title, close);

  const to = document.createElement("p");
  to.textContent = address;
  to.style.cssText = "margin:0 0 8px;color:" + c.soft + ";font-size:12px";

  const label = (text: string) => {
    const l = document.createElement("label");
    l.textContent = text;
    l.style.cssText = "display:block;margin:0 0 4px;color:" + c.soft + ";font-size:12px";
    return l;
  };
  const subject = document.createElement("input");
  subject.value = ar ? "مرحبا محمد" : "Hi Mohamed";
  subject.style.cssText = "display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:6px 8px;border:1px solid " + c.fieldBorder + ";border-radius:8px;background:" + c.field + ";color:" + c.fieldText + ";font:inherit";
  const body = document.createElement("textarea");
  // Three lines for a two-line prefilled message: the visitor is here to edit and send, not to write.
  body.rows = 3;
  body.value = ar ? "مرحبا محمد، شفت البورتفوليو وحبيت أتواصل.\n\n" : "Hi Mohamed, I saw your portfolio and wanted to reach out.\n\n";
  body.style.cssText = "display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:6px 8px;border:1px solid " + c.fieldBorder + ";border-radius:8px;background:" + c.field + ";color:" + c.fieldText + ";font:inherit;resize:vertical";

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:12px;flex-wrap:wrap;align-items:center";

  const open = document.createElement("a");
  const refresh = () => {
    open.href = "mailto:" + address + "?subject=" + encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(body.value);
  };
  refresh();
  subject.addEventListener("input", refresh);
  body.addEventListener("input", refresh);
  open.textContent = ar ? "افتح تطبيق الإيميل" : "Open your mail app";
  // Dark label on the emerald: 7.45:1, measured.
  open.style.cssText = "background:#10b981;color:#04140d;font-weight:700;text-decoration:none;padding:8px 12px;border-radius:8px;border:1px solid #10b981";

  const copy = document.createElement("button");
  copy.type = "button";
  const copyLabel = ar ? "انسخ الرسالة" : "Copy message";
  copy.textContent = copyLabel;
  // A second action, not the weaker half of a pair: filled, bordered, same weight as the green one.
  copy.style.cssText = "background:" + c.copyBg + ";border:1px solid " + c.copyBorder + ";color:" + c.copyText + ";font-weight:600;padding:8px 12px;border-radius:8px;cursor:pointer;font:inherit;font-size:13px";
  copy.addEventListener("click", () => {
    const text = subject.value + "\n\n" + body.value;
    const done = () => {
      copy.textContent = ar ? "اتنسخت" : "Copied";
      window.setTimeout(() => { copy.textContent = copyLabel; }, 2500);
    };
    // The clipboard needs a gesture too, so this is a convenience: the fields stay selectable either way.
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try { if (document.execCommand("copy")) done(); } catch { /* the visitor can select the text */ }
      ta.remove();
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(fallback);
    else fallback();
  });

  row.append(open, copy);

  const note = document.createElement("p");
  note.textContent = ar ? "لو تطبيق الإيميل مفتحش، انسخ الرسالة وابعتلها من أي بريد." : "If your mail app does not open, copy the message and send it from any mail service.";
  note.style.cssText = "margin:8px 0 0;color:" + c.faint + ";font-size:12px";

  wrap.append(head, to, label(ar ? "الموضوع" : "Subject"), subject, label(ar ? "الرسالة" : "Message"), body, row, note);
  document.body.appendChild(wrap);
}

export function performAction(act: VoiceAction): ActionEffect {
  if (typeof document === "undefined" || typeof window === "undefined") return { kind: act.kind, moved: false };
  switch (act.kind) {
    case "section": {
      const el = document.getElementById(act.id);
      if (!el) return { kind: act.kind, moved: false, note: "no-target" };
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return { kind: act.kind, moved: true, href: `#${act.id}` };
    }
    case "project": {
      const path = `${/^\/ar(\/|$)/.test(window.location.pathname) ? "/ar" : ""}/projects/${act.id}`;
      window.location.href = path;
      return { kind: act.kind, moved: true, href: path };
    }
    case "cv": {
      const path = act.id === "cv-network" ? "/api/cv-network" : "/api/cv";
      const el = document.querySelector<HTMLAnchorElement>(`a[href="${path}"]`);
      if (el) {
        el.click();
        return { kind: act.kind, moved: true, href: path };
      }
      window.location.href = path;
      return { kind: act.kind, moved: true, href: path };
    }
    case "book": {
      const text = "Hi Mohamed, I saw your portfolio and I'd like to book a 15-minute call.";
      const el = document.querySelector<HTMLAnchorElement>('a[href*="wa.me"][href*="text="]');
      const href = el?.getAttribute("href") ?? whatsappUrl(text);
      if (el) {
        el.click();
        return { kind: act.kind, moved: true, href };
      }
      window.location.href = href;
      return { kind: act.kind, moved: true, href };
    }
    case "contact": {
      const section = document.getElementById("contact");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
      const selector = CONTACT_SEL[act.focus ?? "email"];
      const target = firstMatch(selector, section);
      // The detail is marked in every case, including when the link is followed: if the device refuses
      // to launch the mail app or the dialler, the visitor is still looking at the address he asked for
      // instead of at nothing.
      const mark = (el: HTMLElement | null) => {
        if (!el) return;
        const prev = el.style.outline;
        el.style.outline = "3px solid #10b981";
        el.style.outlineOffset = "4px";
        window.setTimeout(() => { el.style.outline = prev; el.style.outlineOffset = ""; }, 6000);
      };
      if (act.open) {
        // A message on WhatsApp: the chat opens with the words already in it.
        if (act.compose && act.focus === "whatsapp") {
          const text = "Hi Mohamed, I saw your portfolio and I'd like to talk.";
          const href = whatsappUrl(text);
          mark(target);
          window.location.href = href;
          return { kind: act.kind, moved: true, href };
        }
        const href = target?.getAttribute("href") ?? "";
        mark(target);
        if (!href) return { kind: act.kind, moved: !!section, note: "no-target" };
        // An email is composed on the page, not handed to the operating system: a spoken turn carries
        // no user gesture, and Chrome refuses to launch the mail app without one - silently. See
        // showComposeSheet below.
        if (act.focus === "email" && /^mailto:/i.test(href)) {
          showComposeSheet(href);
          return { kind: act.kind, moved: false, note: "compose", href };
        }
        if (/^(mailto|tel):/i.test(href)) {
          window.location.href = href;
          return { kind: act.kind, moved: true, href };
        }
        // http(s) links (WhatsApp, LinkedIn, GitHub) go through the anchor itself: on iOS that is the
        // activation that is allowed to hand off to another app.
        if (target) {
          try {
            target.click();
          } catch {
            window.location.href = href;
          }
        } else {
          window.location.href = href;
        }
        return { kind: act.kind, moved: true, href };
      }
      // Not opening: the detail is marked so the visitor sees what he asked about.
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      mark(target);
      return { kind: act.kind, moved: !!section, href: target?.getAttribute("href") ?? undefined };
    }
    case "lang": {
      const path = window.location.pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
      const target = act.id === "ar" ? (path === "/" ? "/ar" : `/ar${path}`) : path;
      window.location.href = target;
      return { kind: act.kind, moved: true, href: target };
    }
    default:
      return { kind: act.kind, moved: false };
  }
}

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
 * Watches one microphone stream and cuts it into a clip: from the moment there is a voice until
 * SILENCE_MS after it stops, or MAX_CLIP_MS. `heard` is false when nobody spoke, which is the case
 * that must never be sent anywhere - transcription on silence comes back as an invented sentence.
 */
function captureClip(stream: MediaStream): Promise<{ blob: Blob; ms: number; heard: boolean }> {
  return new Promise((resolve, reject) => {
    const chunks: BlobPart[] = [];
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream);
    } catch {
      reject(new Error("no-recorder"));
      return;
    }
    const started = Date.now();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve({ blob: new Blob(chunks, { type: rec.mimeType || "audio/webm" }), ms: Math.max(0, Date.now() - started), heard });
    };
    rec.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    rec.onstop = finish;
    let heard = false;
    try {
      rec.start();
    } catch {
      reject(new Error("no-recorder"));
      return;
    }

    // Watch the level so the clip ends when he stops talking, not when he presses stop.
    let quietSince = Date.now();
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const ctx = Ctx ? new Ctx() : null;
    const analyser = ctx ? ctx.createAnalyser() : null;
    if (ctx && analyser) {
      analyser.fftSize = 1024;
      try {
        ctx.createMediaStreamSource(stream).connect(analyser);
      } catch {
        /* an analyser that cannot attach only costs the silence rule, not the recording */
      }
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
    // If the recorder dies without stopping (track ended, tab suspended), the promise still settles.
    rec.onerror = () => {
      window.clearInterval(tick);
      finish();
    };
    window.setTimeout(() => {
      window.clearInterval(tick);
      try {
        if (rec.state !== "inactive") rec.stop();
        else finish();
      } catch {
        finish();
      }
    }, MAX_CLIP_MS + 500);
    const closeCtx = () => { if (ctx) { try { void ctx.close(); } catch { /* ignore */ } } };
    const stopWatch = window.setInterval(() => {
      if (settled) { window.clearInterval(stopWatch); window.clearInterval(tick); closeCtx(); }
    }, 200);
  });
}

/** Sends one clip to the transcription route and returns what it heard. */
// The transcription route runs on one shared free allowance: 100 clips a day for every visitor.
// Three things keep that allowance from being spent by one person on a bad connection, and keep the
// visitor from being lied to when it is gone.
const STT_CACHE = "hamo-stt-cache";   // hash(audio + lang) -> transcript, this session
const STT_USED = "hamo-stt-used";     // clips sent this session
const STT_LEFT = "hamo-stt-left";     // what the route last said was left in the shared pool
const STT_OUT = "hamo-stt-out";       // the pool is spent until this timestamp (ms)
const SESSION_CAP = 6;

const readNum = (k: string): number | null => {
  try { const v = sessionStorage.getItem(k); return v === null ? null : Number(v); } catch { return null; }
};
const writeNum = (k: string, v: number) => { try { sessionStorage.setItem(k, String(v)); } catch { /* ignore */ } };
const readCache = (): Record<string, string> => {
  try { return JSON.parse(sessionStorage.getItem(STT_CACHE) || "{}") as Record<string, string>; } catch { return {}; }
};
const writeCache = (cache: Record<string, string>) => {
  try { sessionStorage.setItem(STT_CACHE, JSON.stringify(cache)); } catch { /* ignore */ }
};
const clipKey = async (blob: Blob, lang: Lang): Promise<string> => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("") + "-" + lang;
  }
  // No SubtleCrypto (an old browser, or a page served over plain HTTP): a cheap checksum still keeps
  // the repeat from costing a transcription.
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16) + "-" + bytes.length + "-" + lang;
};
const poolIsOut = (): boolean => {
  const until = readNum(STT_OUT);
  return until !== null && Date.now() < until;
};

/** What the page knows about the shared allowance before it tries: null when nothing has been heard. */
export const sttRemaining = (): number | null => (poolIsOut() ? 0 : readNum(STT_LEFT));
/** How many clips this visit has spent, and the cap it is held to. */
export const sttSessionUsed = (): number => readNum(STT_USED) ?? 0;
export const STT_SESSION_CAP = SESSION_CAP;

async function postClip(endpoint: string | null, blob: Blob, ms: number, lang: Lang): Promise<string> {
  const url = endpoint || sttEndpoint();
  if (!url) throw new Error("type-instead");
  // Safari records audio/mp4, Chrome and Android record audio/webm, and the transcription service
  // reads the extension before it reads the bytes - so the name has to follow the type, or an
  // iPhone clip is handed over as a file the server thinks it cannot decode.
  const type = (blob.type || "").toLowerCase();
  const ext = type.includes("mp4") || type.includes("m4a") || type.includes("aac") ? "mp4" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
  const key = await clipKey(blob, lang);
  const cache = readCache();
  if (cache[key]) return cache[key];
  // A clip the page already knows the answer to costs nothing, so it is checked before the cap and
  // before the pool: asking the same thing twice is one transcription, not two.
  if (poolIsOut()) throw new Error("quota-out");
  if ((readNum(STT_USED) ?? 0) >= SESSION_CAP) throw new Error("session-cap");
  const form = new FormData();
  form.append("audio", blob, `question.${ext}`);
  // How long the clip is, and which page it was spoken on. Neither decides the language of the
  // transcript: the route transcribes first with no language at all, and only when a very short clip
  // comes back as something impossible ("ايميل" as "meal", "جيت هاب" as Korean) does it try again
  // with the page's language, keeping whichever transcript is real.
  form.append("durationMs", String(ms));
  form.append("pageLang", lang);
  writeNum(STT_USED, (readNum(STT_USED) ?? 0) + 1);
  const res = await fetch(url, { method: "POST", body: form });
  // Groq reports what is left of the shared daily allowance in its rate-limit headers; the route
  // passes them through. Holding that number here is what lets the page say it is out before it
  // records, rather than after a visitor has spoken into a dead microphone.
  const leftHeader = res.headers.get("x-ratelimit-remaining-requests") ?? res.headers.get("x-ratelimit-remaining");
  if (leftHeader !== null && Number.isFinite(Number(leftHeader))) writeNum(STT_LEFT, Number(leftHeader));
  if (res.status === 429) {
    writeNum(STT_LEFT, 0);
    writeNum(STT_OUT, Date.now() + 60 * 60 * 1000);
    throw new Error("quota-out");
  }
  if (!res.ok) {
    // 422 is the route saying it heard nothing usable; 429 is the worker's own rate limit. The
    // visitor gets a different sentence for each, because the fix is different.
    if (res.status === 422) throw new Error("no-speech");
    if (res.status === 503) throw new Error("busy");
    throw new Error(`stt-${res.status}`);
  }
  const data: unknown = await res.json();
  const text = typeof data === "object" && data !== null && typeof (data as { text?: unknown }).text === "string" ? (data as { text: string }).text : "";
  const clean = text.trim();
  if (!clean) throw new Error("empty-text");
  cache[key] = clean;
  writeCache(cache);
  return clean;
}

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
  try {
    onState?.(true);
    const clip = await captureClip(stream);
    if (!clip.blob.size) throw new Error("empty-clip");
    if (!clip.heard) throw new Error("no-speech");
    return await postClip(endpoint, clip.blob, clip.ms, lang);
  } finally {
    onState?.(false);
    try {
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      /* already stopped */
    }
  }
}

/* ------------------------------------------------------------------ hands-free session */

// A conversation, not a button. One tap opens the microphone and it stays open: every finished
// sentence is handed over, acted on and answered, and the microphone is live again before the answer
// has finished echoing. Two engines, because the two things that make this hard pull in opposite
// directions:
//
// - the browser's own recogniser is continuous and free, which is the only way a session can stay
//   open all day on a site with no budget, but its Egyptian Arabic is uneven;
// - the transcription route hears Arabic properly but every sentence costs one of a hundred daily
//   requests, and a session would spend that in ten minutes.
//
// So the recogniser runs the session when the browser has one, and the recorder engine (a single
// microphone stream held open, one clip per sentence) is the engine for browsers without it. Both
// report the same states, so the widget does not care which one is running.

export type SessionState = "listening" | "thinking" | "speaking" | "off";

export type SessionHandlers = {
  /** A finished sentence. The page routes it, acts on it and answers; then it calls resume(). */
  onUtterance: (text: string) => void;
  onState?: (state: SessionState) => void;
  /** Words still being guessed at, for the box while the visitor talks. */
  onPartial?: (text: string) => void;
  onError?: (code: string) => void;
  /** The session closed on its own, so the button can go back to green. */
  onEnd?: () => void;
};

export type Session = {
  /** Close the microphone and end the conversation. */
  stop: () => void;
  /**
   * The page just handed off to another app or another page. Re-arm the microphone on a timer
   * instead of waiting for the answer to finish, because on a hand-off the answer often never
   * finishes: the utterance is cancelled by the navigation and the mic never comes back.
   */
  handoff: () => void;
  /** Hold the microphone shut while he answers, so he does not hear himself. */
  pause: () => void;
  /** Open it again after the answer. */
  resume: () => void;
  isOn: () => boolean;
};

// How long a silence ends a sentence. A hands-free conversation needs this short: the visitor says
// "وريني المشاريع" and expects the page to move while the last word is still in the air. Long enough
// that a person pausing to think mid-sentence is not cut in half.
const UTTERANCE_GAP_MS = 900;
// A sentence this long is closed whether or not the recogniser called it final.
const MAX_UTTERANCE_MS = 20000;
// Chrome's recogniser closes itself every minute or so, and after a few seconds of silence. Reopening
// this fast is what makes it feel continuous instead of "press the mic again".
const RESTART_MS = 150;

export function startSession(
  lang: Lang,
  handlers: SessionHandlers,
  opts: { engine?: "browser" | "recorder" } = {},
): Session | null {
  const wantRecorder = opts.engine === "recorder" || !speechInputSupported();
  if (wantRecorder) return startRecorderSession(lang, handlers);
  return startBrowserSession(lang, handlers);
}

function startBrowserSession(lang: Lang, handlers: SessionHandlers): Session | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  let rec: RecognitionLike | null = null;
  let on = true;
  let paused = false;
  let running = false;
  let errors = 0;
  let buffer = "";
  let lastEmit = { text: "", at: 0 };
  let gapTimer: number | null = null;
  let restartTimer: number | null = null;
  let maxTimer: number | null = null;

  const clearTimers = () => {
    if (gapTimer) { window.clearTimeout(gapTimer); gapTimer = null; }
    if (maxTimer) { window.clearTimeout(maxTimer); maxTimer = null; }
  };

  const emit = () => {
    clearTimers();
    const text = buffer.trim();
    buffer = "";
    if (!text) return;
    // The recogniser can repeat a finished sentence when it restarts; the same words twice in a row
    // are the same instruction, not two. The window has to be shorter than a person repeating himself:
    // at two seconds, saying "وريني المشاريع" twice was silently ignored the second time.
    const now = Date.now();
    if (text === lastEmit.text && now - lastEmit.at < 700) return;
    lastEmit = { text, at: now };
    paused = true;
    try { rec?.stop(); } catch { /* already closed */ }
    handlers.onState?.("thinking");
    handlers.onUtterance(text);
  };

  const armGap = () => {
    if (gapTimer) window.clearTimeout(gapTimer);
    gapTimer = window.setTimeout(emit, UTTERANCE_GAP_MS);
  };

  const spawn = () => {
    if (!on || paused) return;
    const C = recognitionCtor();
    if (!C) return;
    const r = new C();
    rec = r;
    r.lang = lang === "ar" ? "ar-EG" : "en-US";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onstart = () => {
      running = true;
      errors = 0;
      handlers.onState?.("listening");
    };
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const t = res[0]?.transcript ?? "";
        if (res.isFinal) {
          const piece = t.trim();
          if (piece) {
            buffer = buffer ? `${buffer} ${piece}` : piece;
            armGap();
          }
        } else {
          interim += t;
        }
      }
      if (interim) handlers.onPartial?.(interim);
    };
    r.onerror = (e) => {
      const code = e?.error ?? "error";
      // Silence and our own restarts are not failures.
      if (code === "no-speech" || code === "aborted") return;
      if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") {
        on = false;
        handlers.onState?.("off");
        handlers.onError?.("mic-blocked");
        handlers.onEnd?.();
        return;
      }
      errors += 1;
      if (errors === 3) handlers.onError?.("recogniser");
    };
    r.onend = () => {
      running = false;
      if (!on || paused) return;
      if (restartTimer) window.clearTimeout(restartTimer);
      restartTimer = window.setTimeout(spawn, errors ? Math.min(3000, RESTART_MS * (errors + 1)) : RESTART_MS);
    };
    try {
      r.start();
      if (maxTimer) window.clearTimeout(maxTimer);
      maxTimer = window.setTimeout(() => { if (buffer.trim()) emit(); }, MAX_UTTERANCE_MS);
    } catch {
      restartTimer = window.setTimeout(spawn, 400);
    }
  };

  spawn();

  // Coming back from the mail app or another tab is the same situation as a hand-off: the visitor is
  // looking at the page again and expects the microphone to be open.
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (!on || !paused || document.visibilityState !== "visible") return;
      paused = false;
      handlers.onState?.("listening");
      if (!running) spawn();
    });
  }

  return {
    stop: () => {
      on = false;
      paused = true;
      clearTimers();
      if (restartTimer) window.clearTimeout(restartTimer);
      try { rec?.abort(); } catch { /* already closed */ }
      handlers.onState?.("off");
    },
    handoff: () => {
      if (!on) return;
      window.setTimeout(() => {
        if (!on) return;
        paused = false;
        handlers.onState?.("listening");
        if (!running) spawn();
      }, 1200);
    },
    pause: () => {
      paused = true;
      clearTimers();
      try { rec?.stop(); } catch { /* already closed */ }
    },
    resume: () => {
      if (!on) return;
      paused = false;
      handlers.onState?.("listening");
      if (!running) spawn();
    },
    isOn: () => on,
  };
}

// The engine for browsers with no recogniser: one microphone stream for the whole session, one clip
// per sentence, the same silence rule as the press-to-talk path.
function startRecorderSession(lang: Lang, handlers: SessionHandlers): Session | null {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    return null;
  }
  const endpoint = sttEndpoint();
  let on = true;
  let paused = false;
  let stream: MediaStream | null = null;
  let cancelled = false;

  const run = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      const name = e && typeof e === "object" && "name" in e ? String((e as { name?: string }).name) : "";
      handlers.onError?.(name === "NotAllowedError" || name === "SecurityError" ? "mic-blocked" : "no-mic");
      handlers.onState?.("off");
      handlers.onEnd?.();
      return;
    }
    while (on && !cancelled) {
      if (paused) {
        await new Promise((r) => window.setTimeout(r, 120));
        continue;
      }
      let clip: { blob: Blob; ms: number; heard: boolean } | null = null;
      try {
        clip = await captureClip(stream);
      } catch {
        clip = null;
      }
      if (!on || cancelled) break;
      if (!clip || !clip.heard || !clip.blob.size) continue;
      handlers.onState?.("thinking");
      paused = true;
      let text = "";
      try {
        text = await postClip(endpoint, clip.blob, clip.ms, lang);
      } catch (e) {
        const code = e instanceof Error ? e.message : "";
        // A spent pool or a spent visit is the end of the session, not a stumble in it. Staying open
        // would leave the page saying the mic has hit its limit while the button still shows a live
        // recording, and the visitor reads that as a mic that listens and will not answer.
        if (code === "quota-out" || code === "session-cap") {
          handlers.onError?.(code);
          on = false;
          cancelled = true;
          try { stream?.getTracks().forEach((t) => t.stop()); } catch { /* already stopped */ }
          handlers.onState?.("off");
          handlers.onEnd?.();
          return;
        }
        // Anything else - busy, heard nothing - stays open rather than ending the conversation.
        handlers.onError?.(code === "busy" ? "busy" : code === "no-speech" || code === "empty-text" ? "no-speech" : code || "stt");
        paused = false;
        handlers.onState?.("listening");
        continue;
      }
      if (text.trim()) handlers.onUtterance(text.trim());
    }
  };
  void run();

  return {
    stop: () => {
      on = false;
      cancelled = true;
      try { stream?.getTracks().forEach((t) => t.stop()); } catch { /* already stopped */ }
      handlers.onState?.("off");
    },
    pause: () => { paused = true; },
    resume: () => { if (on) { paused = false; handlers.onState?.("listening"); } },
    handoff: () => {
      if (!on) return;
      window.setTimeout(() => {
        if (!on) return;
        paused = false;
        handlers.onState?.("listening");
      }, 1200);
    },
    isOn: () => on,
  };
}

/**
 * Speak once and get the text.
 *
 * The route is the only listener. It hears Arabic on a phone, which the browser's own recogniser does
 * not, and it runs on one shared free allowance for the whole day. When that allowance is spent the
 * page says so in one line and puts the cursor in the typed box, because the browser recogniser's
 * Egyptian Arabic is bad enough that a wrong answer looks like a broken site. A visitor who is told
 * what happened is fine; a visitor who is quietly misheard is not.
 */
export async function transcribeWithFallback(
  endpoint: string | null,
  lang: Lang,
  onState?: (recording: boolean) => void,
): Promise<string> {
  if (!endpoint) throw new Error("type-instead");
  return recordAndTranscribe(endpoint, lang, onState);
}
