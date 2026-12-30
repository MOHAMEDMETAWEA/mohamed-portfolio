// Arabic project names, as the Arabic pages print them, mapped to the English name the worker
// knows. The Arabic titles in projects.ts never reach the worker, so without this "إيه هو قصير؟"
// came back as MedAgent and "إيه هو ميد إجنت؟" as AI Office.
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
export const withProjectNames = (q: string) => AR_PROJECT_NAMES.reduce((s, [re, to]) => s.replace(re, to), q);
