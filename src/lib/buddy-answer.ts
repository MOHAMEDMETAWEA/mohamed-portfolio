import { CONTACT_EMAIL } from "./contact"
import { PROJECTS } from "./projects"
import { CERT_COUNT, CERT_TOTAL, GPA, EDU_START, EDU_END, UNIVERSITY, UNIVERSITY_AR, CALL_MINUTES, EXP_START, EXP_END, EXP_YEAR } from "./hamo-facts.generated"

// Hamo's offline answers. Short, accurate, and only what his site and his repos back.
// Anything not covered here gets the unavailable line. Never answer a fact from this file
// unless it is one of the seven below.
// Numbers Hamo says out loud come from the project data the pages render, so a
// changed fact cannot leave a stale number in his answers.
const AI_OFFICE_FACTS = PROJECTS.find((p) => p.slug === "ai-office")?.facts ?? {}
const TESTS = AI_OFFICE_FACTS.tests ?? 0
const DEMO_MODE = AI_OFFICE_FACTS.demoMode ?? ""
const DEMO_LENGTH = AI_OFFICE_FACTS.demoLength ?? ""
const SKILLS = AI_OFFICE_FACTS.skills ?? 0
const PROJECT_COUNT = PROJECTS.length

const OFFLINE = {
  skills: {
    en: `His stack, backed by the projects on this site: Python, scikit-learn, TensorFlow and Keras, PyTorch, OpenCV, FastAPI, Flask, Docker, n8n, PostgreSQL with pgvector, LangChain, OpenAI-compatible APIs, LoRA/PEFT fine-tuning, MLflow, Prometheus, GitHub Actions and Jupyter, plus the networking and FRR automation work. The full list is in the Skills section. He also ships ${SKILLS} skill playbooks inside the AI Office project.`,
    ar: `مهاراته اللي مشاريعه على الموقع بتثبتها: Python وscikit-learn وTensorFlow وKeras وPyTorch وOpenCV وFastAPI وFlask وDocker وn8n وPostgreSQL مع pgvector وLangChain وواجهات متوافقة مع OpenAI وضبط دقيق بـLoRA/PEFT وMLflow وPrometheus وGitHub Actions وJupyter، ومعاها شغل الشبكات وأتمتة FRR. القائمة الكاملة في قسم المهارات. وكمان شايل ${SKILLS} skill playbook جوه مشروع AI Office.`,
  },
  job: {
    en: `He is currently employed and open to new roles in Egypt, on-site, hybrid or remote; for relocation, ask him by email. Before this he was a Machine Learning Intern at Cellula Technologies (${EXP_START} to ${EXP_END} ${EXP_YEAR}), and the AI projects on this site are his own work, end to end.`,
    ar: "هو شغال دلوقتي ومفتوح لأدوار جديدة في مصر، من المكتب أو هايبرد أو ريموت، ولو الموضوع سفر اسأله بالإيميل. وقبل كده كان Machine Learning Intern في Cellula Technologies (فبراير–مارس ٢٠٢٥)، ومشاريع الـAI اللي على الموقع ده شغله هو من الأول للآخر.",
  },
  certifications: {
    en: `${CERT_COUNT} credentials across ${CERT_TOTAL} certificates on his site, including IBM AI Engineering, the Deep Learning Specialization, the AI Engineering Specialization, AWS AI Practitioner, Generative AI Professional from DEPI, and the AI & Machine Learning Bootcamp from Sprints x Microsoft. The full list is in the Certifications section.`,
    ar: `${CERT_COUNT} شهادة رئيسية ضمن ${CERT_TOTAL} شهادة على الموقع، منها IBM AI Engineering وDeep Learning Specialization وAI Engineering Specialization وAWS AI Practitioner وGenerative AI Professional من DEPI وAI & Machine Learning Bootcamp من Sprints × Microsoft. القائمة الكاملة في قسم الشهادات.`,
  },
  tests: {
    en: `AI Office has ${TESTS} automated tests, and the public demo runs in ${DEMO_MODE} mode.`,
    ar: `AI Office فيه ${TESTS} اختبار آلي، والديمو العام شغال بوضع ${DEMO_MODE}.`,
  },
  video: {
    en: `The demo on the live site runs ${DEMO_LENGTH} and was recorded on the real site in ${DEMO_MODE} mode: no real model call happens in the recording, and the video says Mock on screen. It is silent, captioned, and shows the office, a goal split into tasks and a meeting.`,
    ar: `الديمو على الموقع طوله ${DEMO_LENGTH} واتسجل على الموقع الحقيقي بوضع ${DEMO_MODE}: مفيش نداء موديل حقيقي في التسجيل، والفيديو مكتوب عليه Mock. الفيديو صامت ومترجم، وبيلف على المكتب وتقسيم هدف لمهام واجتماع.`,
  },
  projects: {
    en: `All ${PROJECT_COUNT} projects have a page on this site saying what it is and how finished it is. The strongest three: AI Office, a virtual office of AI employees with ${TESTS} automated tests (public demo runs ${DEMO_MODE}, ${DEMO_LENGTH} long); MedAgent, bilingual clinical triage that he built end to end; netauto-lab, network automation on emulated routers. They are all in the Projects section.`,
    ar: `كل المشاريع (${PROJECT_COUNT}) ليها صفحة على الموقع بتقول هو إيه ووصل لفين. أقواهم تلاتة: AI Office، مكتب افتراضي لموظفين AI وفيه ${TESTS} اختبار آلي (الديمو العام شغال بوضع ${DEMO_MODE} وطوله ${DEMO_LENGTH})؛ MedAgent، فرز إكلينيكي عربي وإنجليزي وهو اللي بناه من الأول للآخر؛ netauto-lab، أتمتة شبكات على راوترات محاكاة. كلهم في قسم المشاريع.`,
  },
  education: {
    en: `B.Sc. in Communication and Electronics Engineering, ${UNIVERSITY}, ${EDU_START} to June ${EDU_END}, GPA ${GPA}. His graduation project was a face-recognition attendance system with liveness detection, grade A, and he led the team.`,
    ar: `بكالوريوس هندسة الاتصالات والإلكترونيات، ${UNIVERSITY_AR}، من ${EDU_START} لين يونيو ${EDU_END}، بتقدير GPA ${GPA}. مشروع التخرج كان نظام حضور بالتعرف على الوجه مع فحص حيوية، وتقديره A، وهو اللي قاد الفريق.`,
  },
  contact: {
    en: `Email him at ${CONTACT_EMAIL}, or use the Contact section on this page for WhatsApp and the ${CALL_MINUTES}-minute call button.`,
    ar: `ابعته إيميل على ${CONTACT_EMAIL}، أو استخدم قسم التواصل في الصفحة لو عايز واتساب أو زرار مكالمة ${CALL_MINUTES} دقيقة.`,
  },
  medagent: {
    en: "MedAgent is a bilingual Arabic/English clinical triage assistant: one ReAct agent with a set of clinical tools, retrieval over a curated knowledge base, and red-flag checks. He built it end to end: the agent, the retrieval layer and the safety checks. It is a research preview with no clinical sign-off and no accuracy number.",
    ar: "MedAgent مساعد فرز إكلينيكي بالعربي والإنجليزي: ReAct agent واحد ومجموعة أدوات إكلينيكية، واسترجاع من قاعدة معرفة منسقة، وفحوصات red flags. هو اللي بناه من الأول للآخر: الـagent وطبقة الاسترجاع وفحوصات السلامة. وهو research preview من غير اعتماد إكلينيكي ومن غير رقم دقة.",
  },
};

const UNAVAILABLE = {
  en: `I could not reach the assistant just now - that is a connection problem on my side, not something about Mohamed. Ask again in a moment, or email him at ${CONTACT_EMAIL} and he will reply himself.`,
  ar: `مش عارف أوصل للمساعد دلوقتي، دي مشكلة اتصال عندي مش حاجة عن محمد. اسأل تاني بعد لحظة، أو ابعت لمحمد على ${CONTACT_EMAIL} وهو هيرد عليك بنفسه.`,
};

export function buddyFallbackAnswer(input: string): string {
  const ar = /[\u0600-\u06FF]/.test(input);
  const t = input.toLowerCase();
  const pick = (k: keyof typeof OFFLINE) => (ar ? OFFLINE[k].ar : OFFLINE[k].en);
  if (/medagent|triage|ميد\s?اجنت|فرز/.test(t)) return pick("medagent");
  if (/skill|stack|technolog|tools|framework|python|tensorflow|مهار|تقني/.test(t)) return pick("skills");
  if (/certif|certificate|course|coursera|ibm|شهاد|كورس/.test(t)) return pick("certifications");
  if (/educat|degree|universit|study|gpa|graduat|جامع|كلية|دراس|تخرج|تقدير|اتعلم|تعلم|درس/.test(t)) return pick("education");
  if (/contact|email|e-mail|reach|hire|linkedin|github|book|call|ايميل|إيميل|تواصل|اميل|مكالمة|احجز/.test(t)) return pick("contact");
  if (/\btests?\b|اختبار|تست/.test(t)) return pick("tests");
  if (/video|demo|recording|فيديو|ديمو|تسجيل/.test(t)) return pick("video");
  if (/project|portfolio|built|build|مشروع|مشاريع/.test(t)) return pick("projects");
  if (/job|work|employ|experience|current|company|intern|وظيف|شغل|خبر|بتشتغل/.test(t)) return pick("job");
  return ar ? UNAVAILABLE.ar : UNAVAILABLE.en;
}
