// Pre-recorded Egyptian Arabic answers (ar-EG-ShakirNeural), trimmed of leading and trailing
// silence. The audio lives in public/media/clips-ar/ and is fetched by URL, so it is cached by the
// browser and the CDN instead of riding inside the JS bundle: 27 clips are about 630 KB, and inline
// base64 in src/ would blow both the predeploy per-file limit and the first-load budget.
//
// Keyed by the exact text the page displays, so a clip can only play for the sentence it was recorded
// from - a recording that does not match its caption would be worse than no recording at all.
export const CLIPS_AR: Record<string, string> = {
  "IBM AI Engineering وDeep Learning Specialization وAWS AI Practitioner وغيرها.": "/media/clips-ar/ar-01.mp3",
  "Python وTensorFlow وKeras وLangChain وRAG وFastAPI وDocker. القائمة الكاملة هنا.": "/media/clips-ar/ar-02.mp3",
  "أنا حمو، مساعد محمد على الموقع. أقدر أجاوبك عن شغله ومشاريعه وسيرته الذاتية، بالعربي أو بالإنجليزي. اسألني زي ما تحب.": "/media/clips-ar/ar-03.mp3",
  "أهلًا! أنا حمو، هوريك الموقع.": "/media/clips-ar/ar-04.mp3",
  "الإيميل تحت في قسم التواصل، معلّم عليه.": "/media/clips-ar/ar-05.mp3",
  "الجيت هاب تحت في قسم التواصل، معلّم عليه.": "/media/clips-ar/ar-06.mp3",
  "اللينكد إن تحت في قسم التواصل، معلّم عليه.": "/media/clips-ar/ar-07.mp3",
  "الواتساب تحت في قسم التواصل، معلّم عليه.": "/media/clips-ar/ar-08.mp3",
  "بتحمل السيرة الذاتية للشبكة.": "/media/clips-ar/ar-09.mp3",
  "بتحمل السيرة الذاتية.": "/media/clips-ar/ar-10.mp3",
  "بفتحلك الإيميل.": "/media/clips-ar/ar-11.mp3",
  "بفتحلك حجز مكالمة الربع ساعة.": "/media/clips-ar/ar-12.mp3",
  "تاني.": "/media/clips-ar/ar-13.mp3",
  "تحت، قسم التواصل.": "/media/clips-ar/ar-14.mp3",
  "تدريب في تعلّم الآلة في Cellula Technologies، من فبراير لمارس ٢٠٢٥.": "/media/clips-ar/ar-15.mp3",
  "تمام.": "/media/clips-ar/ar-16.mp3",
  "ثانية واحدة.": "/media/clips-ar/ar-17.mp3",
  "دي الشهادات.": "/media/clips-ar/ar-18.mp3",
  "دي خبرته.": "/media/clips-ar/ar-19.mp3",
  "دي مشاريعه.": "/media/clips-ar/ar-20.mp3",
  "دي مهاراته.": "/media/clips-ar/ar-21.mp3",
  "دي نبذه عنه.": "/media/clips-ar/ar-22.mp3",
  "رجعت لفوق.": "/media/clips-ar/ar-23.mp3",
  "رقمه تحت في قسم التواصل، معلّم عليه.": "/media/clips-ar/ar-24.mp3",
  "عايز تتكلم مع محمد؟ اللينكات هنا.": "/media/clips-ar/ar-25.mp3",
  "محمد مهندس ذكاء اصطناعي، بكالوريوس هندسة اتصالات وإلكترونيات من جامعة أكتوبر ٦ بتقدير 3.44 من 4.": "/media/clips-ar/ar-26.mp3",
  "مشاريع بكود حقيقي، والمشاريع الجماعية مكتوب عليها إنها جماعية.": "/media/clips-ar/ar-27.mp3"
};
