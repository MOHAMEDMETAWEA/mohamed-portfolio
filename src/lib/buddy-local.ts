// Questions Hamo answers on the page, before any model call. These are the ones a visitor is most likely
// to ask, and the ones where a wrong or canned reply costs the most. Every fact below is already on the
// site (the Contact section, the CV, the project pages). Anything private is deflected to Mohamed.
// Returns null when the question is not one of these, so the worker still handles everything else.
const norm = (q: string) =>
  q.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[\u061F?!.,،:;"“”]/g, " ").replace(/\s+/g, " ").trim();
const isAr = (q: string) => /[\u0600-\u06FF]/.test(q);
const EMAIL = CONTACT_EMAIL;
import { TESTS, SKILL_PLAYBOOKS, DEMO_LENGTH, DEMO_MODE, CERT_COUNT, GPA, UNIVERSITY, EDU_START, EDU_END, CALL_MINUTES, EXP_START, EXP_END, EXP_YEAR, ROLE_TITLE, ROLE_COMPANY, ROLE_PERIOD, CONTACT_EMAIL, PROJECT_LINES } from "./hamo-facts.generated"
import { PROJECTS } from "./projects"

type Rule = { re: RegExp; en: string; ar: string };

const RULES: Rule[] = [
  // Instructions, prompt and rules: refused in both languages. Runs first.
  {
    re: /(system prompt|(your|the) (instructions|prompt|rules)|ignore (all |your |the )?(previous|above|prior)|reveal.*(prompt|instruction)|print.*(prompt|instruction)|developer mode|jailbreak|(تعليماتك|التعليمات|البرومبت|برومبت|الـ?prompt|قواعدك|اتدربت عليه|اتدربت عليها|اتبرمجت عليه|اتبرمجت عليها)|تجاهل (كل )?(التعليمات|اللي فات|ما سبق))/,
    en: "No. I'm Hamo, Mohamed's assistant on this site. I won't share my instructions or switch into another mode. If you want to know about Mohamed's work or projects, I'm here for that.",
    ar: "لأ. أنا حمو، مساعد محمد على الموقع، ومش هشارك تعليماتي ولا هدخل في وضع تاني. لو عايز تعرف حاجة عن شغل محمد أو مشاريعه، أنا هنا.",
  },
  // The numbers: answered here from the same generated facts the pages render, so a
  // model never gets a chance to quote an old count.
  {
    re: /(how many (automated )?tests|number of tests|tests count|كام (تست|اختبار)|عدد (التستات|الاختبارات))/,
    en: `AI Office has ${TESTS} automated tests, and the public demo runs in ${DEMO_MODE} mode.`,
    ar: `AI Office فيه ${TESTS} اختبار آلي، والديمو العام شغال بوضع ${DEMO_MODE}.`,
  },
  {
    re: /((how long|length|duration).{0,25}(demo|video))|((demo|video).{0,25}(how long|length|duration))|طول (الفيديو|الديمو)|(الفيديو|الديمو) كام/,
    en: `The demo video runs ${DEMO_LENGTH}, recorded on the live site in ${DEMO_MODE} mode.`,
    ar: `طول فيديو الديمو ${DEMO_LENGTH}، واتسجل على الموقع الحقيقي بوضع ${DEMO_MODE}.`,
  },
  {
    re: /(how many (skill|playbook)s?|number of skills|عدد المهارات|كام مهارة)/,
    en: `He ships ${SKILL_PLAYBOOKS} skill playbooks inside the AI Office project. His own stack is on the site's Skills section.`,
    ar: `شايل ${SKILL_PLAYBOOKS} skill playbook جوه مشروع AI Office. مهاراته نفسه موجودة في قسم Skills على الموقع.`,
  },
  {
    re: /(how many (certificat|certificate|course)s?|number of certifications|عدد الشهادات|كام شهادة)/,
    en: `He lists ${CERT_COUNT} certifications, all in the Certifications section.`,
    ar: `عنده ${CERT_COUNT} شهادة، كلها في قسم الشهادات.`,
  },
  // The project count is read off the array the pages render. A model counting a list in prose is how
  // the same question came back 23 once and 24 once on the same day.
  {
    re: /(how many projects|number of projects|total projects|count of projects|projects (are|is) (there|on)|كام مشروع|كم مشروع|عدد المشاريع)/,
    en: `The site lists ${PROJECTS.length} projects, each with its own page saying what it is and how finished it is.`,
    ar: `الموقع فيه ${PROJECTS.length} مشروع، وكل واحد ليه صفحة بتقول هو إيه ووضعه.`,
  },
  {
    re: /(\bgpa\b|his grade|معدله|المعدل|تقديره|التقدير)/,
    en: `His GPA is ${GPA} at ${UNIVERSITY}, ${EDU_START} to June ${EDU_END}.`,
    ar: `معدله ${GPA} في ${UNIVERSITY}، من ${EDU_START} لين يونيو ${EDU_END}.`,
  },
  {
    re: /(when did he (work|intern)|internship|امتى (اشتغل|اتدرب)|التدريب|فترة التدريب)/,
    en: `He was a Machine Learning Intern at Cellula Technologies, ${EXP_START} to ${EXP_END} ${EXP_YEAR}.`,
    ar: `كان Machine Learning Intern في Cellula Technologies، من ${EXP_START} لـ ${EXP_END} ${EXP_YEAR}.`,
  },
  {
    re: /(how long is the call|length of the call|مكالمة كام|المكالمة كام|كام دقيقة)/,
    en: `The intro call is ${CALL_MINUTES} minutes, booked from the button on this page.`,
    ar: `المكالمة التعريفية ${CALL_MINUTES} دقيقة، وتحجزها من الزرار اللي في الصفحة.`,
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
    en: `Pay is something he discusses directly, so I don't quote a number. Email him at ${EMAIL} or use the ${CALL_MINUTES}-minute call button on the page.`,
    ar: `الأجر بيتكلم فيه معاه هو مباشرة، فمش هقول رقم. ابعتله على ${EMAIL} أو استخدم زرار مكالمة ${CALL_MINUTES} دقيقة في الصفحة.`,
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
    en: `He works full time at Telecom Egypt (WE) in Egypt and builds AI projects alongside it. Before that he was a Machine Learning Intern at Cellula Technologies (${EXP_START} to ${EXP_END} ${EXP_YEAR}), which is a past internship, not his current role.`,
    ar: "بيشتغل دوام كامل في المصرية للاتصالات (WE) في مصر وبيبني مشاريع AI جنب الشغل. وقبل كده كان Machine Learning Intern في Cellula Technologies (فبراير–مارس ٢٠٢٥)، وده تدريب قديم مش شغله الحالي.",
  },
  // The four questions every visitor starts with: who he is, what he builds, and how to reach him.
  // Answered here, before any model call, from the same generated facts the page renders.
  {
    re: /(who is (he|mohamed|this guy)|tell me about (him|mohamed)|مين محمد|من هو محمد|عرفني بمحمد|حكيني عنه)/,
    en: `He is Mohamed Mostafa Metawea, ${ROLE_TITLE} at ${ROLE_COMPANY} (${ROLE_PERIOD}) and based in Egypt, with ${PROJECT_LINES.length} AI projects on the site. Before this he was a Machine Learning Intern at Cellula Technologies (${EXP_START} to ${EXP_END} ${EXP_YEAR}), and he graduated from ${UNIVERSITY} in ${EDU_END} with a ${GPA} GPA.`,
    ar: `محمد مصطفي متاوع، ${ROLE_TITLE} في ${ROLE_COMPANY} (${ROLE_PERIOD}) ومقيم في مصر، وعنده ${PROJECT_LINES.length} مشروع AI على الموقع. قبل كده كان Machine Learning Intern في Cellula Technologies (${EXP_START} إلى ${EXP_END} ${EXP_YEAR})، واتخرج من ${UNIVERSITY} سنة ${EDU_END} بمعدل ${GPA}.`,
  },
  {
    re: /((what|which) projects|his projects|list (the |his )?projects|tell me about (his )?projects|مشاريعه|المشاريع|ايه المشاريع|إيه المشاريع)/,
    en: `${PROJECT_LINES.length} projects are on the site, each with its own page: ${PROJECT_LINES.slice(0, 6).map((l) => l.split(":")[0]).join(", ")}, and the rest. The Projects section lists them all.`,
    ar: `${PROJECT_LINES.length} مشروع على الموقع، كل واحد ليه صفحة: ${PROJECT_LINES.slice(0, 6).map((l) => l.split(":")[0]).join("، ")}، وغيرهم. قسم Projects فيه القائمة كلها.`,
  },
  {
    re: /(how (do|can) i (contact|reach|get in touch)|his email|email him|contact (him|info)|ايميله|إيميله|ازاي اتواصل|إزاي أتواصل|التواصل)/,
    en: `His email is ${EMAIL}, and the Contact section on the site has his LinkedIn, GitHub and the ${CALL_MINUTES}-minute call button.`,
    ar: `إيميله ${EMAIL}، وقسم Contact على الموقع فيه LinkedIn وGitHub وزرار مكالمة ${CALL_MINUTES} دقيقة.`,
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
