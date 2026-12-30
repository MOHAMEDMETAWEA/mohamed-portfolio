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
  // Only commands live here. A word a visitor would use in a question - cv, email, "مين محمد",
  // "خبرته ايه" - must not appear in any pattern, or the question is answered with a scroll instead of
  // an answer. The question-word guard below catches the same shape again from the other side.
  { id: "contact", re: /\b(contact|get in touch)\b|كلمه|اتواصل|تواصل/, sayEn: "Opening his contact section.", sayAr: "تحت، قسم التواصل." },
  { id: "certifications", re: /\b(certs|show the certificates|show certificates)\b|شهادات|شهاده|كورسات|كورس/, sayEn: "Here are his certificates.", sayAr: "دي الشهادات." },
  { id: "experience", re: /\b(experience|work history)\b|خبره|الخبرات/, sayEn: "Here is where he has worked.", sayAr: "دي خبرته." },
  { id: "skills", re: /\b(skills|stack|technologies)\b|مهارات|مهاره|تقنيات|سكلز/, sayEn: "Here is what he works with.", sayAr: "دي مهاراته." },
  { id: "about", re: /\b(about)\b|نبذه|عنه/, sayEn: "Here is the short version of him.", sayAr: "دي نبذه عنه." },
  { id: "projects", re: /\b(projects|portfolio|show your work)\b|مشاريع|مشروعات|اعماله|اعمال/, sayEn: "These are his projects.", sayAr: "دي مشاريعه." },
  { id: "hero", re: /\b(top|start|beginning)\b|البدايه/, sayEn: "Back to the top.", sayAr: "رجعت لفوق." },
];

// A question is never a command, whatever punctuation the recogniser dropped: "خبرته ايه" and
// "مين محمد" have no question mark when they come out of a microphone.
const QUESTION = /(^|\s)(ايه|إيه|ايه\?|كام|فين|ليه|ليش|امتى|ازاي|إزاي|هل|مين|قد\s?ايه|what|who|whom|whose|how|where|when|why|which|does|do|did|is|are|can|could|would|should|tell)(\s|$)/i;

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
  if (QUESTION.test(t)) return null;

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
const SILENCE_MS = 1400;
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
      if (res.status === 429) throw new Error("busy");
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
