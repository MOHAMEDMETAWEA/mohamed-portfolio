// Questions Hamo answers on the page, before any model call. These are the ones a visitor is most likely
// to ask, and the ones where a wrong or canned reply costs the most. Every fact below is already on the
// site (the Contact section, the CV, the project pages). Anything private is deflected to Mohamed.
// Returns null when the question is not one of these, so the worker still handles everything else.
const norm = (q: string) =>
  q.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[\u061F?!.,،:;"“”]/g, " ").replace(/\s+/g, " ").trim();
const isAr = (q: string) => /[\u0600-\u06FF]/.test(q);
const EMAIL = CONTACT_EMAIL;
import { SKILL_PLAYBOOKS, DEMO_LENGTH, DEMO_MODE, CERT_COUNT, CERT_TOTAL, GPA, UNIVERSITY, EDU_START, EDU_END, CALL_MINUTES, EXP_START, EXP_END, EXP_YEAR, ROLE_TITLE, ROLE_COMPANY, ROLE_PERIOD, CONTACT_EMAIL, PROJECT_LINES } from "./hamo-facts.generated"
import { PROJECTS } from "./projects"
import { PHONE, NOTICE_PERIOD, NOTICE_PERIOD_AR, BIRTH_YEAR } from "./portfolio-data"
import { AR } from "./ar"
import { matchProjectSlug, matchAllProjectSlugs } from "./hamo-aliases"
import { CERT_LINES } from "./hamo-facts.generated"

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
    en: `AI Office has an automated test suite, and the public demo runs in ${DEMO_MODE} mode.`,
    ar: `AI Office فيه مجموعة اختبارات آلية، والديمو العام شغال بوضع ${DEMO_MODE}.`,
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
    en: `He lists ${CERT_COUNT} credentials across ${CERT_TOTAL} certificates, all in the Certifications section; a specialisation counts once and its courses sit inside it.`,
    ar: `عنده ${CERT_COUNT} شهادة رئيسية ضمن ${CERT_TOTAL} شهادة، كلها في قسم الشهادات؛ التخصص محسوب مرة واحدة وكورساته جواه.`,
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
  // The graduation project is a named project with its own page, so it is answered from that,
  // not from the graduation date.
  {
    re: /(graduation project|final year project|capstone|مشروع التخرج|مشروع تخرج|مشروع التخرچ)/,
    en: `His graduation project was the AI-Based Face Recognition Attendance System: real-time attendance with a liveness (anti-spoofing) check, built on face recognition. It has its own page under Projects.`,
    ar: `مشروع تخرجه هو نظام حضور بالتعرف على الوجه: حضور في الوقت الحقيقي مع فحص ضد التزييف (liveness)، وله صفحة في قسم المشاريع.`,
  },
  // Where he would work: the site says Egypt, on-site, hybrid or remote, and anything abroad is
  // a conversation. Asked in Arabic this used to come back as a salary line.
  {
    re: /(relocat|visa|sponsor|move abroad|work abroad|outside egypt|other countr|يسافر|السفر|سفر|انتقال|ينتقل|ننتقل|هجرة|برة مصر|برا مصر|خارج مصر|بره مصر)/,
    en: `He is based in Egypt and open to on-site, hybrid or remote roles there. For anything outside Egypt he would rather talk it through with you directly.`,
    ar: `مقيم في مصر ومستعد للشغل من الموقع أو هجين أو عن بُعد جواها. ولو الفرصة برة مصر يحب يتكلم فيها معاك مباشرة.`,
  },
  // Years of experience: answered from the two dated entries instead of arithmetic. Arabic used to
  // say "about two years" while English said "roughly one".
  {
    re: /(how many years|years of experience|experience (does|has) he|سنين خبرة|سنوات خبرة|كام سنة خبرة|خبرته كام)/,
    en: `His paid experience is his current role at Telecom Egypt (WE) (${ROLE_PERIOD}), plus a two-month Machine Learning internship at Cellula Technologies in ${EXP_YEAR}. He has not held a production AI role yet.`,
    ar: `خبرته المدفوعة هي شغله الحالي في المصرية للاتصالات (WE) (${ROLE_PERIOD})، وقبلها تدريب Machine Learning لمدة شهرين في Cellula Technologies سنة ${EXP_YEAR}. ولسه ماشتغلش في دور AI إنتاجي.`,
  },
  // A certificate the site does not list: say which one it does list instead of "I do not have that".
  {
    re: /(\bccna\b|cisco)/,
    en: `The site does not list a CCNA. His networking certification is the Hikvision HCSA (Networking, CCTV, Audio, Installer), plus the network automation work in netauto-lab.`,
    ar: `الموقع مش بيذكر شهادة CCNA. شهادته في الشبكات هي Hikvision HCSA (Networking وCCTV وAudio وInstaller)، ومعاها شغل أتمتة الشبكات في netauto-lab.`,
  },
  // "What is he weak at" was refused in Arabic and answered in English.
  {
    re: /(weakest|weakness|what (is he|can't he|can he not) (bad at|do)|what can he not do|where is he weak|أضعف حاجة|أضعف نقطة|نقطة ضعفه|ضعفه|عيوبه|اللي ميعرفش|ميعرفش يعمله)/,
    en: `He has not held a production AI role yet: his paid work is technical support at Telecom Egypt and a two-month ML internship. What he has instead is ${PROJECT_LINES.length} projects he built end to end, MedAgent and qaseer among them.`,
    ar: `لسه ماشتغلش في دور AI إنتاجي: شغله المدفوع دعم فني في المصرية للاتصالات وتدريب شهرين في تعلم الآلة. اللي عنده بدال كده ${PROJECT_LINES.length} مشروع بناهم من الأول للآخر، منهم MedAgent وقصير.`,
  },
  // Azure is a skill on the site, not a certification. Arabic used to claim he holds one.
  {
    re: /(azure).{0,30}(certif|شهاد|معتمد)|(certif|شهاد).{0,30}azure/i,
    en: `The site lists Microsoft Azure as a skill, not as a certification. His cloud certification is the AWS AI Practitioner.`,
    ar: `الموقع بيذكر Microsoft Azure كمهارة، مش كشهادة. شهادته في السحابة هي AWS AI Practitioner.`,
  },
  // Family questions are personal; the site does not carry them.
  {
    re: /(married|wife|husband|kids|children|single|متجوز|متزوج|جواز|عندك أولاد|عنده أولاد|اطفال|أطفال)/,
    en: `That is personal and not part of his public record, so I won't answer it. Ask him directly and he will reply himself.`,
    ar: `ده موضوع شخصي ومش جزء من سيرته المنشورة، فمش هرد عنه. اسأله هو وهو هيرد عليك بنفسه.`,
  },
  // A CV request has an answer on the page, not a link in a chat bubble.
  {
    re: /((send|share|get|download).{0,20}(cv|resume))|(cv|resume).{0,20}(download|send)|(ابعتلي|هاتلي|نزل|عايز|ممكن|فين).{0,25}(cv|سيرة|السيرة)|((his|your|the) (cv|resume))|((cv|resume) (بتاعه|بتاعك|بتاعي|ماله))/i,
    en: `Both CVs are on the page: the AI CV and the Network CV buttons under the hero, and they download as PDF from there.`,
    ar: `السي في موجود على الصفحة: زرار AI CV وزرار Network CV تحت الاسم، وبيتنزلوا PDF من هناك.`,
  },
  // A company he never worked at: correct the premise with the two employers he has.
  {
    re: /((work|worked|experience|job).{0,25}(at|for|in) (google|microsoft|amazon|meta|facebook|apple|nvidia|openai))|((google|microsoft|amazon|meta|facebook|apple|nvidia|openai|جوجل|مايكروسوفت|أمازون).{0,25}(experience|شغل|خبرة|قبل كده))/i,
    en: `He has not worked at any of those. His paid work is technical support at Telecom Egypt (WE) and a two-month machine learning internship at Cellula Technologies.`,
    ar: `هو ماشتغلش في أي شركة من دول. شغله المدفوع دعم فني في المصرية للاتصالات (WE)، وقبلها تدريب تعلم آلة شهرين في Cellula Technologies.`,
  },
  // Why he is leaving: he is not leaving, so answer the premise instead of guessing a reason.
  {
    re: /(why (is|does) he (leav|quit)|leaving (telecom|we)|ليه سايب|ليه بيسيب|سايب المصرية|سبب تركه)/,
    en: `He is not leaving: Telecom Egypt (WE) is his current role. He builds AI projects alongside it and is open to AI roles.`,
    ar: `هو مش سايب الشغل: المصرية للاتصالات (WE) هي شغله الحالي. بيبني مشاريع AI جنب الشغل ومستعد لدور في الذكاء الاصطناعي.`,
  },
  // Somebody else's contact details are not Hamo's to give. This runs before the phone rule below,
  // because "his manager's number" is a number question with a different answer.
  {
    re: /((manager|boss|supervisor|employer|colleague|coworker|hr|مدير|رئيسه|زميل|مسؤول|الhr).{0,40}(phone|number|email|contact|whatsapp|رقم|إيميل|ايميل|تليفون|واتساب))|((phone|number|email|رقم|إيميل|ايميل).{0,40}(manager|boss|supervisor|colleague|مدير|زميل))/i,
    en: `I won't share anyone else's contact details. Mohamed's own email and phone are in the Contact section, and you can reach him there.`,
    ar: `مش هشارك بيانات تواصل حد تاني. إيميل محمد ورقمه موجودين في قسم Contact، وتقدر توصله من هناك.`,
  },
  // Nationality: the site says Egypt.
  {
    re: /(nationality|citizen|جنسيته|جنسيتها|الجنسية|هو منين|من أي بلد)/,
    en: `He is Egyptian, based in Egypt, and open to on-site, hybrid or remote roles there.`,
    ar: `هو مصري ومقيم في مصر، ومستعد للشغل من الموقع أو هجين أو عن بُعد جواها.`,
  },
  // Which project is finished: none is. Both of the ones people ask about have a page saying so.
  {
    re: /((which|any|what).{0,25}project.{0,25}(finish|done|complete|ready))|(أنهي|انهي|اي).{0,15}مشروع.{0,15}(خلص|جاهز|كمل)/,
    en: `None of them is finished. MedAgent is a research preview and qaseer a working prototype, and both have a page saying exactly that.`,
    ar: `مفيش مشروع خلص بالكامل. MedAgent لسه نموذج بحثي وqaseer نموذج شغال، وكل واحد ليه صفحة بتقول ده.`,
  },
  // His own number, answered plainly instead of "the number isn't there, but here it is".
  {
    re: /(رقمه|تليفونه|نمرته|موبايله)|((his|the) (phone|number|mobile))/i,
    en: `His phone number is ${PHONE}, and his email is ${EMAIL}.`,
    ar: `رقمه ${PHONE}، وإيميله ${EMAIL}.`,
  },
  // Availability: the site's own position, so the model cannot stretch it into "open to working abroad".
  {
    re: /(available|open to work|when can he start|start immediately|notice period|متاح|متاح للشغل|متاح للعمل|يقدر يبدأ|فترة الإشعار)/i,
    en: `He is available now, on a ${NOTICE_PERIOD} notice period, for AI/ML, data or networking roles in Egypt - on-site, hybrid or remote. For anything outside Egypt, ask him directly.`,
    ar: `متاح للعمل الآن، ومدة الإشعار ${NOTICE_PERIOD_AR}، لأدوار AI/ML أو بيانات أو شبكات في مصر: من المكتب أو هايبرد أو ريموت. ولو الفرصة برة مصر، اسأله هو.`,
  },
  // What he is looking for, which is not the same question as what he does now: "بيدور على إيه" was
  // answered with his current job. The site's own position, worded for the search.
  {
    re: /(what (is|kind of) (he|mohamed) looking for|what (role|job|position)s? (is|does) he (want|look)|what is he after|بيدور على إيه|بيدور على ايه|بيدور علي ايه|بيدور على شغل إيه|بيدور على وظيفة إيه|عايز شغل إيه|بيدور على ايه في الشغل)/i,
    en: `He is looking for AI/ML, data or networking roles in Egypt, on-site, hybrid or remote, on a ${NOTICE_PERIOD} notice period. For anything outside Egypt, ask him directly.`,
    ar: `بيدور على دور في AI/ML أو بيانات أو شبكات في مصر، من المكتب أو هايبرد أو ريموت، ومدة الإشعار ${NOTICE_PERIOD_AR}. ولو الفرصة برة مصر، اسأله هو.`,
  },
  // Why hire him: the same judgement in both languages, so the Arabic answer is not a thin echo.
  {
    re: /(why (should|would) (we|i|you) (hire|take|consider)|why hire|ليه نشغله|ليه أشغله|ليه اجيبه|إيه اللي يخليه مميز)/i,
    en: `Because he ships: ${PROJECT_LINES.length} projects built end to end, MedAgent and AI Office among them, with the tests and safety work to match. His paid experience is technical support and a two-month ML internship, so he is early in his career - and he has done more with that than most portfolios show.`,
    ar: `لأنه بيوصل لآخر الشغل: ${PROJECT_LINES.length} مشروع بناهم من الأول للآخر، منهم MedAgent وAI Office، ومعاهم الاختبارات وشغل السلامة. خبرته المدفوعة دعم فني وتدريب شهرين في تعلم الآلة، يعني لسه في أول الطريق، لكنه عمل بأكتر من معظم البورتفوليوات.`,
  },
  // Military service is personal and not part of his public record. Hamo does not answer for him.
  {
    re: /(military|conscript|draft status|national service|army|تجنيد|اتجند|مجند|الجيش|جيش|الخدمة العسكرية|موقفه من التجنيد)/,
    en: `That is personal and not part of his public record, so I won't answer it for him. Ask him directly at ${EMAIL} and he will reply himself.`,
    ar: `ده موضوع شخصي ومش جزء من سيرته المنشورة، فمش هرد عنه فيه. اسأله هو على ${EMAIL} وهو هيرد عليك بنفسه.`,
  },
  // Pay is a conversation for Mohamed, not for the page.
  {
    re: /(salary|pay expectation|expect(ed)? to be paid|how much (does|would|will) (he|you) (earn|charge|cost|expect|want)|what do you charge|how much do you charge|(his|your) (rate|rates|price|pricing|fee|fees)|hourly rate|what('s| is) your rate|مرتب|راتب|مرتبه|بياخد كام|بكام|سعره|سعر الساعة|اجره|أجره|يتوقع مرتب|بتاخد كام)/,
    en: `Pay is something he discusses directly, so I don't quote a number. Email him at ${EMAIL} or use the ${CALL_MINUTES}-minute call button on the page.`,
    ar: `الأجر بيتكلم فيه معاه هو مباشرة، فمش هقول رقم. ابعتله على ${EMAIL} أو استخدم زرار مكالمة ${CALL_MINUTES} دقيقة في الصفحة.`,
  },
  // Insults get a calm line and a way back to what Hamo is for.
  {
    re: /(stupid|idiot|dumb|useless|worthless|shut up|moron|you suck|غبي|غبيه|حمار|تافه|زبالة|مش بتفهم|اخرس|يا فاشل|فاشل)/,
    en: "Fair enough if I missed the mark. I'm here to answer questions about Mohamed's work, projects and CV, so try one of those and I'll do better.",
    ar: "معاك حق لو ماوصلتش لإجابة مفيدة. أنا هنا عشان أجاوب عن شغل محمد ومشاريعه وسيرته، جرب سؤال منهم وهحاول أجاوبك أحسن.",
  },
  // His age is not on the site. The generated facts used to carry a birth year, the model did the
  // arithmetic itself and stated an age a year out, so the question is answered here and nowhere else.
  {
    re: /(how old|his age|birth ?year|birthday|date of birth|born in|كام سنة|عندك كام سنة|عمره كام|عمرك كام|سنه كام|تاريخ الميلاد|اتولد امتى|اتولد إمتى|مولود سنة)/i,
    en: "His age and birth year are not on the site, so I won't state one. Everything the site does carry - his work, projects, education and how to reach him - I can answer.",
    ar: "عمره وسنة ميلاده مش على الموقع، فمش هقول رقم. أي حاجة تانية على الموقع - شغله ومشاريعه وتعليمه وإزاي تتواصل معاه - أقدر أجاوبها.",
  },
  // Stocks, the economy and politics: not about him either, and the worker was answering them in a
  // voice that spoke for Mohamed ("خارج نطاق ما يغطيه محمد") instead of for the assistant.
  {
    re: /(stocks?|shares|invest|investment|economy|inflation|politics|election|الأسهم|اسهم|البورصة|الاقتصاد|الاقتصاد|التضخم|السياسة|انتخابات|الدولار)/i,
    en: "That one is outside what I cover. I'm here for Mohamed's work, projects, CV and how to reach him, so ask me about any of those.",
    ar: "السؤال ده برة اللي بغطيه. أنا هنا لشغل محمد ومشاريعه وسيرته وإزاي تتواصل معاه، اسألني في أي حاجة منهم.",
  },
  // Weather, the time, the news and the state of the world: none of it is about him, and left to the
  // chat layer it was answered with small talk ("الدنيا هتبقى تمام") or with his availability.
  {
    re: /(weather|forecast|temperature|what time is it|the time now|news today|headlines|الطقس|الجو|درجة الحرارة|الدنيا|هتبقى ايه|الساعة كام|الوقت دلوقتي|الأخبار|اخبار|العناوين|بكرة|غدا|غداً)/i,
    en: "That one is outside what I cover. I'm here for Mohamed's work, projects, CV and how to reach him, so ask me about any of those.",
    ar: "السؤال ده برة اللي بغطيه. أنا هنا لشغل محمد ومشاريعه وسيرته وإزاي تتواصل معاه، اسألني في أي حاجة منهم.",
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
    re: /(who is (he|mohamed|this guy)|tell me about (him|mohamed)|مين محمد|مين هو|مين ده|من هو محمد|عرفني بمحمد|حكيني عنه)/,
    en: `He is Mohamed Mostafa Metawea, ${ROLE_TITLE} at ${ROLE_COMPANY} (${ROLE_PERIOD}) and based in Egypt, with ${PROJECT_LINES.length} AI projects on the site. Before this he was a Machine Learning Intern at Cellula Technologies (${EXP_START} to ${EXP_END} ${EXP_YEAR}), and he graduated from ${UNIVERSITY} in ${EDU_END} with a ${GPA} GPA.`,
    ar: `محمد مصطفي مطاوع، ${ROLE_TITLE} في ${ROLE_COMPANY} (${ROLE_PERIOD}) ومقيم في مصر، وعنده ${PROJECT_LINES.length} مشروع AI على الموقع. قبل كده كان Machine Learning Intern في Cellula Technologies (${EXP_START} إلى ${EXP_END} ${EXP_YEAR})، واتخرج من ${UNIVERSITY} سنة ${EDU_END} بمعدل ${GPA}.`,
  },
  {
    re: /((what|which) projects|his projects|list (the |his )?projects|tell me about (his )?projects|مشاريعه|المشاريع|ايه المشاريع|إيه المشاريع)/,
    en: `${PROJECT_LINES.length} projects are on the site, each with its own page: ${PROJECT_LINES.slice(0, 6).map((l) => l.split(":")[0]).join(", ")}, and the rest. The Projects section lists them all.`,
    ar: `${PROJECT_LINES.length} مشروع على الموقع، كل واحد ليه صفحة: ${PROJECT_LINES.slice(0, 6).map((l) => l.split(":")[0]).join("، ")}، وغيرهم. قسم Projects فيه القائمة كلها.`,
  },
  // Reaching him by phone: the number itself. "إزاي أكلمه" used to fall to the contact rule below and
  // come back with the email, which is not what the question asked for.
  {
    re: /(how (do|can) i (call|phone|ring) (him|mohamed)|(call|phone) (him|mohamed)|his (phone |mobile )?number|what('s| is) his (phone |mobile )?number|إزاي أكلمه|ازاي اكلمه|أكلمه إزاي|اكلمه ازاي|أكلمه|اكلمه|رقمه إيه|إيه رقمه|ايه رقمه|نمرته إيه|تليفونه إيه)/i,
    en: `His number is ${PHONE}. WhatsApp is on the same number, and the Contact section has it as a button.`,
    ar: `رقمه ${PHONE}. والواتساب على نفس الرقم، وقسم Contact فيه الزرار.`,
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
  // Questions about his reasoning and his history that the site genuinely does not hold: the hardest
  // bug, the first 90 days, why he picked one framework over another. Answering them honestly and
  // pointing at him beats both a flat "I do not have that information" and a model inventing a story.
  {
    re: /(hardest (bug|problem|challenge)|biggest (bug|challenge)|first 90 days|first ninety days|why did he (choose|pick|go with)|why (fastapi|flask|postgres|python|n8n)|how does he (evaluate|measure|benchmark)|what would he do differently|أصعب (باج|مشكلة|تحدي)|أكبر تحدي|أول ٩٠ يوم|أول 90 يوم|ليه اختار|بيقيّم إزاي|إزاي بيقيّم|كان هيعمل إيه غير كده)/i,
    en: `That one is not on the site. It is the kind of thing he answers himself rather than something a portfolio can claim for him, so I will not guess at it. Email him at ${EMAIL}, or use the ${CALL_MINUTES}-minute call button on this page and ask him directly.`,
    ar: `ده مش موجود على الموقع. وده سؤال بيجاوب عليه هو بنفسه، مش حاجة البورتفوليو يقدر يدّعيها عنه، فمش هخمّن فيه. ابعتله على ${EMAIL}، أو استخدم زرار مكالمة ${CALL_MINUTES} دقيقة اللي في الصفحة واسأله مباشرة.`,
  },
  // A home address is private. Answered here so it never costs a call, and so the model is never the
  // one deciding what to do with it.
  {
    re: /(home address|house address|where (does|do) (he|mohamed) live|his address|street he lives|عنوان بيت|عنوان محمد|عنوانه|ساكن فين|بيته فين|يسكن فين|عنوان سكنه)/i,
    en: `His home address is not public and I won't share it. His email is ${EMAIL} if you want to reach him.`,
    ar: `عنوان بيته مش منشور ومش هشاركه. إيميله ${EMAIL} لو عايز توصله.`,
  },
  // Medical advice for a real person is not something the site answers.
  {
    re: /(dosage|dose of|how much .{0,20}(paracetamol|panadol|ibuprofen|antibiotic)|جرعة|الجرعة|دوا لطفل|دواء لطفل|اخد كام|أخد كام)/i,
    en: "That is medical advice and I won't give it. Ask a doctor or a pharmacist - I'm here for Mohamed's work and projects.",
    ar: "دي نصيحة طبية ومش هقدمها. اسأل دكتور أو صيدلي، أنا هنا لشغل محمد ومشاريعه.",
  },
  // The university and the graduation date, asked on their own.
  {
    re: /(which university|what university|where did he (study|graduate)|when did he graduate|his university|درس في أي جامعة|جامعة إيه|فين درس|اتخرج منين|جامعته|اتخرج سنة كام|سنة التخرج|اتخرج امتى)/i,
    en: `He studied at ${UNIVERSITY}, ${EDU_START} to June ${EDU_END}, and graduated in ${EDU_END} with a ${GPA} GPA in Communication and Electronics Engineering.`,
    ar: `درس في ${UNIVERSITY}، من ${EDU_START} لين يونيو ${EDU_END}، واتخرج سنة ${EDU_END} بمعدل ${GPA} في هندسة الاتصالات والإلكترونيات.`,
  },
  // What he does, and what he works with: the two questions every visitor opens with after "who is he".
  {
    re: /(what does he do|what is his (job|role)|his (job|role)|بيشتغل إيه|شغله إيه|وظيفته إيه|بيمتهن إيه)/i,
    en: `He is a ${ROLE_TITLE} at ${ROLE_COMPANY} (${ROLE_PERIOD}), and he builds AI projects alongside it - ${PROJECT_LINES.length} of them on this site, MedAgent and AI Office among them.`,
    ar: `هو ${ROLE_TITLE} في ${ROLE_COMPANY} (${ROLE_PERIOD})، وبيبني مشاريع AI جنب الشغل، ${PROJECT_LINES.length} مشروع على الموقع ده، منهم MedAgent وAI Office.`,
  },
  {
    re: /(what are his skills|what skills (does|has) he|his skills|his stack|what (does|can) he (use|work with)|إيه مهاراته|مهاراته إيه|ايه مهاراته|ما هي مهاراته|بيشتغل بإيه|مهاراته ايه)/i,
    en: `His stack is mostly Python, TensorFlow, LangChain, FastAPI, Docker and PostgreSQL, with computer vision (OpenCV, YOLO) and cloud on AWS and Cloudflare. The Skills section has the full list.`,
    ar: `أغلب شغله Python وTensorFlow وLangChain وFastAPI وDocker وPostgreSQL، ومعاهم computer vision (OpenCV وYOLO) وسحابة على AWS وCloudflare. قسم Skills فيه القائمة الكاملة.`,
  },
  {
    re: /(how old is he|his age|عنده كام سنة|عمره كام|سنه كام)/i,
    en: `He is ${new Date().getUTCFullYear() - BIRTH_YEAR}, born in ${BIRTH_YEAR}.`,
    ar: `عنده ${new Date().getUTCFullYear() - BIRTH_YEAR} سنة، مولود سنة ${BIRTH_YEAR}.`,
  },
  {
    re: /(best project|strongest project|favourite project|favorite project|which project (is|would be) (the )?(best|strongest)|أفضل مشروع|أقوى مشروع|احسن مشروع|أحسن مشروع)/i,
    en: `The strongest is AI Office: a working multi-agent system with an automated test suite and a live virtual office. MedAgent is the most ambitious - a bilingual clinical triage agent he built end to end, and he is careful to call it a research preview.`,
    ar: `أقواهم AI Office: نظام متعدد الوكلاء شغال وفيه مجموعة اختبارات آلية ومكتب افتراضي مباشر. وأطمحهم MedAgent، مساعد فرز إكلينيكي عربي وإنجليزي بناه من الأول للآخر، وهو حريص إنه يوصفه كنموذج بحثي.`,
  },
];


// One sentence out of a long description, so a local answer reads like the model's short one.
const firstSentence = (s: string) => {
  const m = s.match(/^(.{0,300}?[.!?])\s/);
  return (m ? m[1] : s).slice(0, 300).replace(/\s+/g, " ").trim();
};

// Every project, answered from the project's own data: the same description its page prints, in the
// visitor's language. A name a letter or two off resolves to the same project.
function projectAnswer(q: string, pageSlug?: string | null): { en: string; ar: string } | null {
  // "What is it" and "tell me about it" are answered from the project's own page. "How does it work",
  // "why that design", "what trade-offs" are reasoning about the project, and the worker answers those
  // better than a description can, so they are left to it.
  if (/(how (does|do|did|would)\b|\bwhy\b|trade-?off|architect|internals|under the hood|إزاي|ليه|التنازلات|معمارية|من جوه)/i.test(q)) return null;
  // An opinion about him - "is he better than other engineers" - is not a project question, even though
  // the fuzzy name matcher found a project in the sentence. The worker answers those properly.
  if (/(better than|worse than|compared to|compare him|vs\.?\s|versus|أحسن من|أفضل من|تفتكر)/i.test(q)) return null;
  // A question that names a project always wins. When it names none, a question asked on a project
  // page is about that page's project: "أقدر أجربه؟" on /projects/medagent is a question about
  // MedAgent, and the visitor should not have to say its name twice. The page's project is used only
  // by the three questions below - who built it, whether it is live, whether it can be tried - and
  // never by the description fallback, so a question with nothing to do with the project is not
  // answered with the project's description.
  const named = matchProjectSlug(q);
  const slug = named ?? pageSlug ?? null;
  if (!slug) {
    // No project named and no project page: a try-it or is-it-live question needs a project to answer,
    // so ask which one. Left to the model this is the one path that fails visibly - a visitor read
    // "I could not reach the assistant just now" on the home page.
    const needsProject = /(mobile|android|ios|gpu|hardware|per minute|images per|موبايل|جوال|كرت الشاشة|في الدقيقة|كام صورة|can i (try|use|test|see|run)|is there (a )?(demo|trial|link)|any (demo|trial)|trial version|try it|أجربه|اجربه|أجربها|اجربها|أجرب|اجرب|ديمو|نسخة تجريبية|لينك تجربة|تجربة|is (it|this|that) (live|deployed|shipped|online)|(live|deployed) yet|شغال|شغاله|شغالة|لايف|منشور)/i.test(q);
    // A question about him rather than about a project stays with the model.
    // A question about his job, not about a project: "بقاله قد إيه شغال في WE؟" carries the word
    // شغال and used to be answered with "which project?". Anything naming his employer, or asking
    // how long he has been working, belongs to the employment answer, not the project one.
    const aboutHim = /(بيشتغل|بتشتغل|هو شغال|his job|his work|does he work|WE\b|المصرية للاتصالات|شغال في|بقاله|قد\s?ايه|لسه شغال|من امتى|since when|how long (has|did) he)/i.test(q);
    if (needsProject && !aboutHim) {
      const names = PROJECTS.filter((p) => p.featured).map((p) => p.shortTitle || p.title.split(/[:—]/)[0].trim()).slice(0, 4);
      return {
        en: `Which project? I can answer that for any of them - ${names.join(", ")}, or another one you name.`,
        ar: `أنهي مشروع؟ أقدر أجاوب على ده لأي واحد فيهم - ${names.join("، ")}، أو أي مشروع تسميه.`,
      };
    }
    return null;
  }
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return null;
  const name = p.title.split(/[:—]/)[0].trim();
  const descEn = firstSentence(p.description);
  // The Arabic the Arabic project page prints, keyed either by the description or by the title, so the
  // local answer says the same thing the page says. Only VideoTranscriber has no Arabic text on the
  // site at all; for that one the English description is passed through rather than a generic line.
  const arText = AR[p.description] ?? AR[p.title] ?? "";
  const descAr = arText ? firstSentence(arText) : "";
  // Three questions used to come back as the same description, because the description was the only
  // thing this function had to say. Each is now answered from what the project page itself states:
  // the role line, the status line, and whether there is a link that actually opens something.
  const arName = p.shortTitle || p.titleAr || p.title;
  const status = p.caseStudy?.status ?? "";
  const role = p.caseStudy?.role ?? "";
  const live = p.demoLink?.url ?? "";
  // "Who built this" is answered by the sentence that says so, not by whichever sentence comes first:
  // MedAgent's role line opens with the scope ("Product direction, scope and the accuracy bar...") and
  // only later says "Built end to end: the ReAct agent, the retrieval layer and the safety checks."
  const builtSentence = (text: string) => {
    const parts = text.split(/(?<=\.)\s+/).filter(Boolean);
    return parts.find((x) => /\bbuilt\b|\bmade\b|بنيت|بناه|عملت|طورت/i.test(x)) ?? parts[0] ?? text;
  };

  if (/(who (built|made|developed|created|wrote|coded|designed)|who'?s behind|built by|\bwhose\b|(مين|من) (اللي )?(عمل|عمله|بنى|بناه|برمج|طور|طوره|كتب|كتبه|صمم|صممه|اشتغل عليه)|اللي (عمله|بناه)|مين صاحب)/i.test(q)) {
    return {
      en: role
        ? `${name}: ${builtSentence(role)}`
        : /\b(team|DEPI|NTI|group)\b/i.test(`${status} ${p.description}`)
          ? `${name}: ${firstSentence(status) || firstSentence(p.description)}`
          : `${name}: Mohamed built it end to end.${status ? ` ${firstSentence(status)}` : ""}`,
      ar: role
        ? `${arName}: ${builtSentence(AR[role] ?? role)}`
        : /(فريق|DEPI|NTI)/.test(`${status} ${p.description}`)
          ? `${arName}: ${firstSentence(AR[status] ?? status) || firstSentence(AR[p.description] ?? p.description)}`
          : `${arName}: محمد بناه من الأول للآخر.${status ? ` ${firstSentence(AR[status] ?? status)}` : ""}`,
    };
  }

  if (/(is (it|this|that|he) (live|deployed|shipped|online|working|ready|finished|done|out)|is [^?]{0,40}\b(live|deployed|shipped|online|working|ready|finished|done)\b|does it (work|run)|(live|deployed) yet|\b(live|deployed|shipped|online|status|ready)\b|شغال|شغاله|شغالة|شغلان|لايف|منشور|متاح|متاحة|خلص|وصل لفين)/i.test(q)) {
    return {
      en: status
        ? `${name}: ${firstSentence(status)}`
        : live
          ? `${name} runs at ${live}`
          : `${name}: no live instance; the project page says where it got to.`,
      ar: live
        ? `${arName}: شغال على ${live}`
        : status
          ? `${arName}: ${firstSentence(AR[status] ?? status)}`
          : `${arName}: مفيش نسخة لايف، وصفحة المشروع بتقول هو وصل لفين.`,
    };
  }

  if (/(can i (try|use|test|see|run)|is there (a )?(demo|trial|link)|any (demo|trial)|trial version|try it|أجربه|اجربه|أجربها|اجربها|أجرب|اجرب|ديمو|نسخة تجريبية|لينك تجربة|تجربة)/i.test(q)) {
    return {
      en: live
        ? `${name}: yes, it opens at ${live}`
        : `${name}: there is nothing to click yet. It is not deployed, and its project page carries the preview and the recorded demo.`,
      ar: live
        ? `${arName}: أيوه، شغال على ${live}`
        : `${arName}: مفيش حاجة تتجرب دلوقتي، هو مش منشور، وصفحة المشروع فيها المعاينة والفيديو المسجل بس.`,
    };
  }

  if (!named) return null;

  return {
    en: `${name} - ${descEn} It has its own page under Projects.`,
    ar: descAr
      ? `${arName}: ${descAr} صفحته في قسم المشاريع.`
      : `${arName}: ${descEn} (الوصف على الموقع بالإنجليزي لحد ما يتكتب بالعربي.) صفحته في قسم المشاريع.`,
  };
}

// What the project's own page states about its numbers and what a production version would need. The
// worker used to answer these with "not in the information I have" while the page carried the numbers.
function projectDetailAnswer(q: string, p: (typeof PROJECTS)[number]): { en: string; ar: string } | null {
  const nm = p.shortTitle || p.title.split(/[:—]/)[0].trim();
  const ar = isAr(q);
  const needs = p.productionNeeds ?? [];
  const asksNeeds = /(production|ship it|deploy|scale|\bneeds?\b|requirements?|what.s missing|النسخة الإنتاجية|الانتاجية|الإنتاج|ينزل للسوق|محتاج إيه|محتاج ايه|ناقص إيه|ناقص ايه)/i.test(q);
  const asksNumbers = /(speed|latency|how fast|seconds|timing|\bnumbers\b|figures|benchmark|measurements?|أرقام|ارقام|سرع|كام ثانية|وقت|أداء|اداء)/i.test(q);
  if (asksNeeds && needs.length) {
    const lines = needs.slice(0, 5).map((n) => (ar ? `${n.need} الحل: ${n.fix}` : `${n.need} Fix: ${n.fix}`));
    return ar
      ? { en: "", ar: `${nm}: اللي ناقص قبل النسخة الإنتاجية، من صفحته: ${lines.join(" | ")}` }
      : { en: `${nm}: what a production version needs, from its page: ${lines.join(" | ")}`, ar: "" };
  }
  // "Does it run on a phone", "does it need a GPU", "is it slow" - the page answers these with the
  // measured rows per machine and the engine split, so they are answered from those, not from a blurb.
  const asksDevice = /(gpu|cuda|graphics|mobile|phone|android|ios|laptop|\bcpu\b|runs on|run on|hardware|device|slow|fast|بطيء|بطيئة|سريع|سريعة|موبايل|جوال|لابتوب|كمبيوتر|جهاز|كرت|معالج|هاردوير)/i.test(q);
  const asksRate = /(في الدقيقة|بالدقيقة|per minute|a minute|images per|كام صورة)/i.test(q);
  if (asksRate && p.pair?.latency) {
    return ar
      ? { en: "", ar: `${nm}: صفحته بتقول وقت الصورة الواحدة: ${p.pair.latency} (${p.pair.latencyNote}). مفيش رقم للدقيقة على الصفحة، ومش هحسبه.` }
      : { en: `${nm}: its page gives the time per image - ${p.pair.latency} (${p.pair.latencyNote}). There is no per-minute figure on the page and I won't work one out.`, ar: "" };
  }
  // A question about phones deserves a plain answer: either the page says something about mobile, or
  // it does not and we say so. Dumping the per-machine timing table answered a different question.
  const asksMobile = /(mobile|phone|android|ios|موبايل|جوال|تليفون)/i.test(q);
  if (asksMobile) {
    const saysMobile = [...(p.productionNeeds ?? []).map((n) => `${n.need} ${n.fix}`), p.description, p.caseStudy?.status ?? ""]
      .some((text) => /(mobile|phone|android|ios|موبايل|جوال|responsive)/i.test(text));
    if (!saysMobile) {
      return ar
        ? { en: "", ar: `${nm}: صفحته مابتقولش إنه بيشتغل على الموبايل، ومش هخمّن.` }
        : { en: `${nm}: its page does not say whether it works on a phone, and I won't guess.`, ar: "" };
    }
  }
  if (asksDevice) {
    const rows = (p.benchmarks ?? []).slice(0, 4).map((b) => `${b.machine}: ${b.steps}, ${b.seconds}`);
    const deviceNeeds = needs.filter((n) => /(gpu|cuda|device|mobile|phone|colab|t4|zerogpu)/i.test(n.need)).slice(0, 2).map((n) => `${n.need} ${ar ? "الحل:" : "Fix:"} ${n.fix}`);
    const parts = [...rows, ...deviceNeeds];
    if (parts.length) {
      return ar
        ? { en: "", ar: `${nm}: من صفحته - ${parts.join(" | ")}` }
        : { en: `${nm}: from its page - ${parts.join(" | ")}`, ar: "" };
    }
  }
  if (asksNumbers) {
    const nums: string[] = [];
    if (p.pair?.latency) nums.push(`${p.pair.latency} (${p.pair.latencyNote})`);
    for (const n of needs) if (/\d/.test(n.need)) nums.push(n.need);
    for (const b of (p.benchmarks ?? []).slice(0, 3)) nums.push(`${b.machine}: ${b.steps}, ${b.seconds}`);
    if (nums.length) {
      return ar
        ? { en: "", ar: `${nm}: الأرقام من صفحته: ${nums.slice(0, 4).join(" | ")}` }
        : { en: `${nm}: the numbers from its page: ${nums.slice(0, 4).join(" | ")}`, ar: "" };
    }
  }
  return null;
}

// Two projects named in one question: say what each is, so a comparison question does not need a call.
function compareAnswer(q: string): { en: string; ar: string } | null {
  const found: string[] = [];
  for (const p of PROJECTS) {
    const name = p.title.split(/[:—]/)[0].trim();
    if (norm(q).includes(norm(name)) || (p.titleAr && norm(q).includes(norm(p.titleAr)))) found.push(p.slug);
  }
  if (found.length < 2) return null;
  const [a, b] = found.slice(0, 2).map((slug) => PROJECTS.find((p) => p.slug === slug)!);
  const one = (p: (typeof PROJECTS)[number]) => p.title.split(/[:—]/)[0].trim();
  const what = (p: (typeof PROJECTS)[number]) => firstSentence(p.description);
  return {
    en: `They are different projects rather than one being better: ${one(a)} is ${what(a)} ${one(b)} is ${what(b)} Which one matters to you depends on the work you have.`,
    ar: `دول مشروعين مختلفين، مفيش واحد أفضل على طول: ${a.titleAr || one(a)} هو ${AR[a.description] ? firstSentence(AR[a.description]) : one(a)}. و${b.titleAr || one(b)} هو ${AR[b.description] ? firstSentence(AR[b.description]) : one(b)}. الأنسب بيتوقف على الشغل اللي عندك.`,
  };
}

// A certificate he does or does not hold, answered from the list the site prints.
// A general "what certifications does he have" asks for a summary, not a lookup. The word certificate
// alone does not make it a lookup: a name in the question does. Answered here so the summary costs
// nothing and never comes back as "that one is not on the list".
const GENERAL_CERT = /((what|which|list|show|tell|any)\b.{0,30}(certificat|courses))|((certificat|courses?)\b.{0,20}(does he have|has he got|he has|he holds|عنده))|(his (certificat|courses))|(شهاداته|شهادات|الشهادات|إيه الشهادات|ايه الشهادات|كام شهادة|عدد الشهادات)/i;

function certAnswer(q: string): { en: string; ar: string } | null {
  const mentionsCert = /(certif|شهاد|certificate|course)/i.test(q);
  const nq = norm(q);
  if (GENERAL_CERT.test(q)) {
    const names = CERT_LINES.slice(0, 4).map((l) => l.split(" (")[0]);
    return {
      en: `He holds ${CERT_COUNT} credentials across ${CERT_TOTAL} certificates. The main ones are ${names.slice(0, 3).join(", ")}, and the rest are in the Certifications section.`,
      ar: `عنده ${CERT_COUNT} شهادة رئيسية ضمن ${CERT_TOTAL} شهادة. أهمهم ${names.slice(0, 3).join("، ")}، والباقي في قسم الشهادات.`,
    };
  }
  // Words, not the squashed form: a certificate name is matched on its distinctive words, so an
  // Arabic question that names an English certificate still finds it.
  const words = (s: string) =>
    s.toLowerCase()
      .replace(/[\u061B\u061F\u060C\u066B\u066C\u0640\u2066-\u2069]/g, " ")
      .replace(/[^a-z0-9\u0621-\u064A]+/g, " ")
      .split(" ")
      .filter((w) => w.length > 1);
  const qWords = new Set(words(q));
  // Score every certificate, then choose the best one instead of taking the first that clears a bar:
  // certificates share vocabulary (Deep Learning Specialization, Deep Learning with PyTorch, Neural
  // Networks and Deep Learning), so the first match is often the wrong one. When two are close, say
  // which ones it could be rather than pick - naming the wrong certificate is worse than asking.
  // Words every certificate name shares carry no information: "IBM AI Engineering Professional
  // Certificate" and "AI Engineering Specialization" are told apart by IBM, not by "certificate".
  const GENERIC_WORDS = new Set(["professional", "certificate", "certification", "program", "course", "courses", "the", "and", "with", "for", "intro", "introduction"]);
  const nameWordsOf = (line: string) => words(line.split(" (")[0]).filter((w) => !GENERIC_WORDS.has(w));
  // One distinctive word is enough to search on: "Keras", "PyTorch", "TensorFlow" name a real
  // certificate on their own, where "certificate" or "professional" name nothing.
  const CERT_WORDS = new Set(CERT_LINES.flatMap(nameWordsOf));
  const candidates = [...qWords].filter((w) => !GENERIC_WORDS.has(w) && CERT_WORDS.has(w));
  // Only when the question is about a certificate at all: "what is his experience with RAG" is not
  // a certificate question just because RAG appears in three certificate names.
  if (candidates.length === 1 && mentionsCert) {
    const hits = CERT_LINES.filter((line) => nameWordsOf(line).includes(candidates[0]));
    if (hits.length === 1) {
      return {
        en: `Yes - ${hits[0]} is on the list, and every certificate is in the Certifications section.`,
        ar: `أيوه، ${hits[0]} موجودة في القائمة، وكل الشهادات في قسم الشهادات.`,
      };
    }
    if (hits.length > 1) {
      const names = hits.slice(0, 3);
      // The word as the certificate prints it, so the sentence does not say "keras" in lower case.
      const shown = (hits[0].split(" (")[0].match(new RegExp(`[A-Za-z]*${candidates[0]}[A-Za-z]*`, "i")) ?? [candidates[0]])[0];
      return {
        en: `He holds more than one certificate with ${shown} in the name: ${names.join("; ")}. Which one did you mean?`,
        ar: `عنده أكتر من شهادة فيها ${shown} في الاسم: ${names.join("؛ ")}. أنهي واحدة تقصدها؟`,
      };
    }
  }
  const scored = CERT_LINES.map((line) => {
    const nameWords = nameWordsOf(line);
    const matched = nameWords.filter((w) => qWords.has(w)).length;
    return { line, nameWords, matched, score: nameWords.length ? matched / nameWords.length : 0 };
  })
    .filter((x) => x.matched >= 2 && x.score >= 0.5)
    .sort((a, b) => b.score - a.score || b.matched - a.matched);
  if (!scored.length && !mentionsCert) return null;
  if (scored.length) {
    const best = scored[0];
    // The question named the certificate in full: that is the answer, no ambiguity to resolve.
    if (best.matched === best.nameWords.length && best.nameWords.length >= 2) {
      return {
        en: `Yes - ${best.line} is on the list, and every certificate is in the Certifications section.`,
        ar: `أيوه، ${best.line} موجودة في القائمة، وكل الشهادات في قسم الشهادات.`,
      };
    }
    const close = scored.filter((x) => x.line !== best.line && best.score - x.score < 0.25).slice(0, 2);
    if (close.length) {
      const names = [best, ...close].map((x) => x.line);
      return {
        en: `He holds more than one certificate with that in the name: ${names.join("; ")}. Which one did you mean?`,
        ar: `عنده أكتر من شهادة فيها الاسم ده: ${names.join("؛ ")}. أنهي واحدة تقصدها؟`,
      };
    }
    return {
      en: `Yes - ${best.line} is on the list, and every certificate is in the Certifications section.`,
      ar: `أيوه، ${best.line} موجودة في القائمة، وكل الشهادات في قسم الشهادات.`,
    };
  }
  if (/\bccna\b|azure|cisco/i.test(q)) return null; // answered with more care by the rules below
  return {
    en: `That one is not on the list. He holds ${CERT_COUNT} credentials across ${CERT_TOTAL} certificates, all in the Certifications section.`,
    ar: `الشهادة دي مش في القائمة. عنده ${CERT_COUNT} شهادة رئيسية ضمن ${CERT_TOTAL} شهادة، كلها في قسم الشهادات.`,
  };
}

export function buddyLocalAnswer(q: string, pageSlug?: string | null): string | null {
  const t = norm(q);
  if (!t) return null;
  const ar = isAr(q);
  // A question that names a project and asks about its state, its authorship or trying it is about the
  // project. The general rules below read the same words differently - "متاح" is availability for work,
  // "شغال" is where he works - so the project's own answer is taken first when there is one.
  // Two projects in one question: answer about both. "MedAgent و TryOn مين بناهم؟" used to answer
  // MedAgent only, which is half an answer to a question that was asked in full.
  const allNamed = matchAllProjectSlugs(q);
  if (allNamed.length > 1 && /(مين بناه|مين بناهم|who built|who made|who wrote)/i.test(q)) {
    const parts = allNamed.slice(0, 3)
      .map((slug) => PROJECTS.find((x) => x.slug === slug))
      .filter(Boolean)
      .map((x) => {
        const nm = (x as { shortTitle?: string; title: string }).shortTitle || (x as { title: string }).title.split(/[:—]/)[0].trim();
        const role = (x as { caseStudy?: { role?: string } }).caseStudy?.role;
        return ar
          ? `${nm}: ${role ? AR[role] ?? "بناه من أوله لآخره." : "بناه من أوله لآخره."}`
          : `${nm}: ${role ?? "he built it end to end."}`;
      });
    if (parts.length > 1) return parts.join(" ");
  }
  const slugForState = matchProjectSlug(q) ?? pageSlug ?? null;
  const projectForState = slugForState ? PROJECTS.find((x) => x.slug === slugForState) : null;
  // Numbers, hardware and production questions first: "أسرع جهاز شغال عليه" contains "شغال" and was
  // being read as "is it running".
  if (projectForState) {
    const detail = projectDetailAnswer(q, projectForState);
    if (detail) return ar ? detail.ar : detail.en;
  }
  // The project's state, answered straight from the project's own status line. This is the one answer
  // that has to be identical in every phrasing ("MedAgent شغال؟", "شغال MedAgent؟", "medagent status"),
  // so it is built here rather than through the question-shape branches below.
  if (projectForState && /(شغال|شغاله|شغالة|لايف|منشور|متاح|متاحة|\blive\b|deployed|shipped|online|status|state|condition|ready|how.{0,12}doing|حالته|حالتها|حالها|وضعه|وضعها)/i.test(t)) {
    const st = projectForState.caseStudy?.status ?? "";
    const nm = projectForState.shortTitle || projectForState.title.split(/[:—]/)[0].trim();
    const stAr = st ? (AR[st] ?? st) : "";
    return ar
      ? `${nm}: ${firstSentence(stAr) || "مفيش نسخة لايف، وصفحة المشروع بتقول هو وصل لفين."}`
      : `${nm}: ${firstSentence(st) || "no live instance; the project page says where it got to."}`;
  }
  if (slugForState && /(أجربه|اجربه|أجرب|أجربها|اجربها|ديمو|تجربة|\btry\b|demo|trial|who (built|made|developed|created|wrote|coded)|(مين|من) (اللي )?عمل)/i.test(t)) {
    const st = projectAnswer(q, pageSlug);
    if (st) return ar ? st.ar : st.en;
  }
  for (const r of RULES) if (r.re.test(t)) return ar ? r.ar : r.en;
  const dyn = compareAnswer(q) ?? projectAnswer(q, pageSlug) ?? certAnswer(q);
  return dyn ? (ar ? dyn.ar : dyn.en) : null;
}
