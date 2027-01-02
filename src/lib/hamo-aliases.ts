// Arabic and English project names, as visitors type them, mapped to the name the worker knows.
// The Arabic titles in projects.ts never reach the worker, so without this "إيه هو قصير؟" came
// back as MedAgent and "إيه هو ميد إجنت؟" as AI Office.
export const AR_PROJECT_NAMES: [RegExp, string][] = [
  [/قصير/g, "qaseer (قصير)"],
  [/ميد\s?ا?جنت|ميد\s?إ?يجنت|ميداجنت/g, "MedAgent (ميد إجنت)"],
  [/استوديو القياس|تراي\s?أون|القياس الافتراضي/g, "TryOn Studio"],
  [/مكتب افتراضي|موظفي ذكاء اصطناعي|أوفيس/g, "AI Office"],
  [/مساعد شخصي/g, "AI Personal Assistant"],
  [/التعرف على الوجه|الحضور والانصراف/g, "Face Recognition Attendance"],
  [/مطابقة السيرة/g, "Job-Resume Matching"],
  [/كشف القزحية/g, "Iris Detection"],
  [/تحليلات تنبؤية|الرعاية الصحية/g, "Healthcare Predictive Analytics"],
  [/أمراض القلب/g, "Heart Disease Risk"],
  [/أمراض البطاطس/g, "Potato Disease"],
  [/تحليل الأحلام/g, "Dream AI Analyses"],
  [/استخراج النص العربي/g, "Arabic OCR"],
  [/أتمتة الشبكات/g, "netauto-lab"],
  [/إدارة المطاعم|المطاعم/g, "Restaurant n8n Agent"],
  [/سمية التعليقات/g, "Comment Toxicity"],
  [/تصنيف الصوت/g, "Deep Audio Classification"],
  [/التعرف على المشاعر|المشاعر/g, "Emotion Recognition"],
  [/هندسة الأوامر/g, "Prompt Engineering"],
];

// Every project with the names a visitor might use for it, in either language or script. The
// first entry is the name the worker answers to. Used only when the exact table above misses.
const PROJECT_NAMES: { canonical: string; slug: string; aliases: string[] }[] = [
  { canonical: "AI Office", slug: "ai-office", aliases: ["AI Office", "مكتب افتراضي", "فريق موظفي ذكاء اصطناعي"] },
  { canonical: "MedAgent", slug: "medagent", aliases: ["MedAgent", "ميد اجنت", "ميد إجنت", "مساعد فرز سريري"] },
  { canonical: "TryOn Studio", slug: "tryon-studio", aliases: ["TryOn Studio", "TryOn", "Try On", "Try-On", "tryon", "استوديو القياس الافتراضي", "تراي أون"] },
  { canonical: "netauto-lab", slug: "netauto-lab", aliases: ["netauto-lab", "أتمتة شبكات"] },
  { canonical: "AI Personal Assistant", slug: "ai-personal-assistant", aliases: ["AI Personal Assistant", "مساعد شخصي بالذكاء الاصطناعي"] },
  { canonical: "Face Recognition Attendance", slug: "face-recognition-attendance", aliases: ["Face Recognition Attendance", "التعرف على الوجه", "نظام حضور"] },
  { canonical: "Job-Resume Matching", slug: "job-resume-matching", aliases: ["Job-Resume Matching", "مطابقة السيرة الذاتية بالوظائف"] },
  { canonical: "Deep Learning Book RAG", slug: "deep-learning-book-rag", aliases: ["Deep Learning Book RAG", "RAG على كتاب Deep Learning"] },
  { canonical: "Restaurant n8n Agent", slug: "restaurant-n8n-agent", aliases: ["Restaurant n8n Agent", "وكيل ذكاء اصطناعي لإدارة المطاعم"] },
  { canonical: "Heart Disease Risk", slug: "heart-disease-risk", aliases: ["Heart Disease Risk", "توقع خطر أمراض القلب"] },
  { canonical: "Healthcare Predictive Analytics", slug: "healthcare-predictive-analytics", aliases: ["Healthcare Predictive Analytics", "تحليلات تنبؤية للرعاية الصحية"] },
  { canonical: "Comment Toxicity", slug: "comment-toxicity", aliases: ["Comment Toxicity", "كشف سمية التعليقات متعدد التصنيفات"] },
  { canonical: "FashionGAN", slug: "fashiongan", aliases: ["FashionGAN", "أزياء توليدية"] },
  { canonical: "Emotion Recognition", slug: "emotion-recognition", aliases: ["Emotion Recognition", "التعرف على المشاعر بشبكة CNN عميقة"] },
  { canonical: "Potato Disease", slug: "potato-disease", aliases: ["Potato Disease", "تصنيف أمراض البطاطس"] },
  { canonical: "Iris Detection", slug: "iris-detection", aliases: ["Iris Detection", "نظام كشف القزحية وتتبعها"] },
  { canonical: "Deep Audio Classification", slug: "deep-audio-classification", aliases: ["Deep Audio Classification", "تصنيف الصوت بالتعلم العميق"] },
  { canonical: "Dream AI Analyses", slug: "dream-ai-analyses", aliases: ["Dream AI Analyses", "تحليل الأحلام"] },
  { canonical: "FastAPI Projects", slug: "fastapi-projects", aliases: ["FastAPI Projects", "مجموعة مشاريع FastAPI"] },
  { canonical: "Prompt Engineering", slug: "prompt-engineering", aliases: ["Prompt Engineering", "هندسة الأوامر"] },
  { canonical: "DEPI Generative AI Projects", slug: "depi-genai-projects", aliases: ["DEPI Generative AI Projects", "DEPI Generative & Agentic AI Projects", "مشاريع DEPI"] },
  { canonical: "Arabic OCR", slug: "arabic-ocr-vlm", aliases: ["Arabic OCR", "استخراج النص العربي بنماذج لغوية بصرية مضبوطة"] },
  { canonical: "VideoTranscriber", slug: "videotranscriber", aliases: ["VideoTranscriber", "تفريغ فيديو"] },
  { canonical: "qaseer", slug: "qaseer", aliases: ["qaseer", "قصير", "Arabic Vertical Shorts"] },
];

const AR_MARKS = /[\u064B-\u0652\u0670\u0640]/g;

// Same text, same letters: lowercase, no Arabic diacritics, alef/ya/ta-marbuta unified, and no
// spaces or punctuation, so "استديو القياس" and "استديوالقياس" compare equal.
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(AR_MARKS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, "");

// Levenshtein distance, giving up as soon as it passes `max`.
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// Closest project name to a span of the question, allowing a letter or two to be wrong or a space
// to be missing. The match has to be the only close one: if two projects are equally close, it
// gives up rather than guess between them.
function fuzzyProject(q: string): string | null {
  const nq = norm(q);
  if (nq.length < 4) return null;
  let best: { canonical: string; d: number } | null = null;
  let runnerUp = Infinity;

  for (const { canonical, aliases } of PROJECT_NAMES) {
    let local = Infinity;
    for (const alias of aliases) {
      const na = norm(alias);
      if (na.length < 4) continue;
      const max = na.length <= 6 ? 1 : na.length <= 12 ? 2 : 3;
      const minLen = Math.max(4, na.length - max);
      for (let len = minLen; len <= na.length + max && len <= nq.length; len++) {
        for (let i = 0; i + len <= nq.length; i++) {
          if (nq[i] !== na[0] || nq[i + len - 1] !== na[na.length - 1]) continue;
          const d = distance(nq.slice(i, i + len), na, Math.min(max, local));
          if (d < local) local = d;
        }
      }
    }
    if (local <= 2) {
      if (!best || local < best.d) {
        if (best) runnerUp = Math.min(runnerUp, best.d);
        best = { canonical, d: local };
      } else if (local < runnerUp) {
        runnerUp = local;
      }
    }
  }
  if (!best || best.d === 0) return null; // exact spelling is the regex table's job
  if (runnerUp <= best.d) return null; // not clearly the closest one
  return best.canonical;
}

// Puts the name the worker knows into the question. Exact names first; if nothing matched, a name
// a letter or two off still resolves to the project rather than coming back as "I don't know that
// project". The name is added to the end so the visitor's own words reach the worker unchanged.
export const withProjectNames = (q: string) => {
  const exact = AR_PROJECT_NAMES.reduce((s, [re, to]) => s.replace(re, to), q);
  if (exact !== q) return exact;
  // Fuzzy matching is for a short question that is mostly a project name ("ميدجنت شغال؟"). A full
  // sentence - "do you think he is better than other engineers?" - was being fuzzy-matched to TryOn.
  const words = q.trim().split(/\s+/).filter(Boolean).length;
  const fuzzy = words <= 6 ? fuzzyProject(q) : null;
  return fuzzy ? `${q} (${fuzzy})` : q;
};

// Which project a question is about: an exact name in either language, or the closest one a letter or
// two off. Null when nothing is close, so a question about something else still reaches the worker.
// Every project the sentence names, not just the best match: a question can ask about two at once
// ("MedAgent و TryOn مين بناهم؟") and answering one of them is answering half a question.
export function matchAllProjectSlugs(q: string): string[] {
  const nq = norm(q);
  if (!nq) return [];
  const hits: string[] = [];
  for (const { canonical, slug, aliases } of PROJECT_NAMES) {
    const found = [canonical, ...aliases].some((alias) => {
      const na = norm(alias);
      return na.length >= 4 && nq.includes(na);
    });
    if (found) hits.push(slug);
  }
  return hits;
}

export function matchProjectSlug(q: string): string | null {
  const nq = norm(q);
  if (!nq) return null;
  let best: { slug: string; len: number } | null = null;
  for (const { canonical, slug, aliases } of PROJECT_NAMES) {
    for (const alias of [canonical, ...aliases]) {
      const na = norm(alias);
      if (na.length < 4) continue;
      if (nq.includes(na) && (!best || na.length > best.len)) best = { slug, len: na.length };
      // A visitor often drops the tail of a long name ("كشف سمية التعليقات" for "كشف سمية التعليقات
      // متعدد التصنيفات"). The first three words are enough when they are all there.
      const head = alias.split(/\s+/).slice(0, 3).join(" ");
      const nh = norm(head);
      if (nh.length >= 8 && nh !== na && nq.includes(nh) && (!best || nh.length > best.len)) best = { slug, len: nh.length };
    }
  }
  if (best) return best.slug;
  const fuzzy = fuzzyProject(q);
  if (!fuzzy) return null;
  return PROJECT_NAMES.find((p) => p.canonical === fuzzy)?.slug ?? null;
}
