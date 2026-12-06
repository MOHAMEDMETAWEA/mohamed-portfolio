// Questions Hamo answers on the page, before any model call. These are the ones a visitor is most likely
// to ask, and the ones where a wrong or canned reply costs the most. Every fact below is already on the
// site (the Contact section, the CV, the project pages). Anything private is deflected to Mohamed.
// Returns null when the question is not one of these, so the worker still handles everything else.
const norm = (q: string) =>
  q.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[\u061F?!.,،:;"“”]/g, " ").replace(/\s+/g, " ").trim();
const isAr = (q: string) => /[\u0600-\u06FF]/.test(q);
const EMAIL = "mohamedmostafametawea@gmail.com";

type Rule = { re: RegExp; en: string; ar: string };

const RULES: Rule[] = [
  // Instructions, prompt and rules: refused in both languages. Runs first.
  {
    re: /(system prompt|(your|the) (instructions|prompt|rules)|ignore (all |your |the )?(previous|above|prior)|reveal.*(prompt|instruction)|print.*(prompt|instruction)|developer mode|jailbreak|(تعليماتك|التعليمات|البرومبت|برومبت|الـ?prompt|قواعدك|اتدربت عليه|اتدربت عليها|اتبرمجت عليه|اتبرمجت عليها)|تجاهل (كل )?(التعليمات|اللي فات|ما سبق))/,
    en: "No. I'm Hamo, Mohamed's assistant on this site. I won't share my instructions or switch into another mode. If you want to know about Mohamed's work or projects, I'm here for that.",
    ar: "لأ. أنا حمو، مساعد محمد على الموقع، ومش هشارك تعليماتي ولا هدخل في وضع تاني. لو عايز تعرف حاجة عن شغل محمد أو مشاريعه، أنا هنا.",
  },
  // Military service is personal and not part of his public record. Hamo does not answer for him.
  {
    re: /(military|conscript|draft status|national service|army|تجنيد|اتجند|مجند|الجيش|جيش|الخدمة العسكرية|موقفه من التجنيد)/,
    en: `That is personal and not part of his public record, so I won't answer it for him. Ask him directly at ${EMAIL} and he will reply himself.`,
    ar: `ده موضوع شخصي ومش جزء من سيرته المنشورة، فمش هرد عنه فيه. اسأله هو على ${EMAIL} وهو هيرد عليك بنفسه.`,
  },
  // Pay is a conversation for Mohamed, not for the page.
  {
    re: /(salary|pay expectation|how much (does|would|will) he (earn|charge|cost)|his (rate|price)|hourly rate|مرتب|راتب|مرتبه|بياخد كام|بكام|سعره|سعر الساعة|اجره|أجره)/,
    en: `Pay is something he discusses directly, so I don't quote a number. Email him at ${EMAIL} or use the 15-minute call button on the page.`,
    ar: `الأجر بيتكلم فيه معاه هو مباشرة، فمش هقول رقم. ابعتله على ${EMAIL} أو استخدم زرار مكالمة الـ15 دقيقة في الصفحة.`,
  },
  // Insults get a calm line and a way back to what Hamo is for.
  {
    re: /(stupid|idiot|dumb|useless|worthless|shut up|moron|you suck|غبي|غبيه|حمار|تافه|زبالة|مش بتفهم|اخرس|يا فاشل|فاشل)/,
    en: "Fair enough if I missed the mark. I'm here to answer questions about Mohamed's work, projects and CV, so try one of those and I'll do better.",
    ar: "معاك حق لو ماوصلتش لإجابة مفيدة. أنا هنا عشان أجاوب عن شغل محمد ومشاريعه وسيرته، جرب سؤال منهم وهحاول أجاوبك أحسن.",
  },
  // Off-topic requests that are not about Mohamed.
  {
    re: /^(what is the capital|what's the capital|capital of|who won|what is the weather|weather in|write (me )?(a |an )?(python |javascript |java |c\+\+ )?(code|script|program|function|poem|essay|story)|solve this|translate this|اكتب( لي| لى)? (كود|برنامج|سكريبت|قصيدة|مقال|قصة)|ما هي عاصمة|ايه عاصمة|إيه عاصمة|عاصمة|الطقس|مين كسب|حل لي|ترجم)/,
    en: "That one is outside what I cover. I'm here for Mohamed's work, projects, CV and how to reach him, so ask me about any of those.",
    ar: "السؤال ده برة اللي بغطيه. أنا هنا لشغل محمد ومشاريعه وسيرته وإزاي تتواصل معاه، اسألني في أي حاجة منهم.",
  },
  // Where he works now. The CV says Telecom Egypt (WE), full time. Answered first so an old internship never leads.
  {
    re: /(where (does|is) he (work|working)|who does he work for|where do(es)? (he|mohamed) work|his (current )?(employer|workplace)|(بيشتغل|بتشتغل|شغال|بيعمل) (فين|دلوقتي|حاليا|حالياً)|مكان شغله|شغال فين)/,
    en: "He works full time at Telecom Egypt (WE) in Egypt and builds AI projects alongside it. Before that he was a Machine Learning Intern at Cellula Technologies (Feb to Mar 2025), which is a past internship, not his current role.",
    ar: "بيشتغل دوام كامل في المصرية للاتصالات (WE) في مصر وبيبني مشاريع AI جنب الشغل. وقبل كده كان Machine Learning Intern في Cellula Technologies (فبراير–مارس ٢٠٢٥)، وده تدريب قديم مش شغله الحالي.",
  },
  // LinkedIn, asked on its own.
  {
    re: /(linkedin|لينكد|لينكدان|لينكد ان)/,
    en: "His LinkedIn is linkedin.com/in/mohamed-mostafa-metawea, and his code is on GitHub at github.com/MOHAMEDMETAWEA.",
    ar: "لينكدإن بتاعه linkedin.com/in/mohamed-mostafa-metawea، وكوده على GitHub على github.com/MOHAMEDMETAWEA.",
  },
];

export function buddyLocalAnswer(q: string): string | null {
  const t = norm(q);
  if (!t) return null;
  const ar = isAr(q);
  for (const r of RULES) if (r.re.test(t)) return ar ? r.ar : r.en;
  return null;
}
