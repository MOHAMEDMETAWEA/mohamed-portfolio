// Intent ids for the recorded Egyptian Arabic clips.
//
// Why this exists: the clip map is keyed by the exact recorded sentence, and the answers the page
// shows are different sentences ("أهم مهاراته: Python وTensorFlow..." against a recording that says
// "دي مهاراته."). Keying by text meant a chip never found its clip and the page stayed silent. An
// intent is stable: the answer text can change freely, the recording still plays.
//
// The file names are the deployed ones and were checked against the bytes on the server:
// ar-01 is 29,901 bytes and matches manifest entry 1, ar-02 is 39,405 and matches entry 2, and so on.

export const AR_CLIP_FILE: Record<string, string> = {
  skills: "ar-21",          // "دي مهاراته."
  projects: "ar-20",        // "دي مشاريعه."
  experience: "ar-19",      // "دي خبرته."
  certifications: "ar-18",  // "دي الشهادات."
  contact: "ar-14",         // "تحت، قسم التواصل."
  intro: "ar-04",           // "أهلًا! أنا حمو، هوريك الموقع."
  cv: "ar-10",              // "بتحمل السيرة الذاتية."
  "cv-network": "ar-09",    // "بتحمل السيرة الذاتية للشبكة."
  email: "ar-11",           // "بفتحلك الإيميل."
  book: "ar-12",            // "بفتحلك حجز مكالمة الربع ساعة."
  phone: "ar-24",           // "رقمه تحت في قسم التواصل، معلّم عليه."
  whatsapp: "ar-08",        // "الواتساب تحت في قسم التواصل، معلّم عليه."
  linkedin: "ar-07",        // "اللينكد إن تحت في قسم التواصل، معلّم عليه."
  github: "ar-06",          // "الجيت هاب تحت في قسم التواصل، معلّم عليه."
  education: "ar-28",       // the degree line, recorded after the first 27
  medagent: "ar-29",        // the clinical-triage line, recorded after the first 27
};

/** The URL a clip intent plays, or undefined when there is no recording for it. */
export const clipUrlFor = (intent?: string | null): string | undefined =>
  intent && AR_CLIP_FILE[intent] ? `/media/clips-ar/${AR_CLIP_FILE[intent]}.mp3` : undefined;
