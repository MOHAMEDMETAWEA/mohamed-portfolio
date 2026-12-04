// The site's own pre-written answers, used by Hamo as the offline fallback and on his chips.
export const aiResponses: Record<string, string> = {
  "hello": "Hello! 👋 I'm Mohamed's AI Assistant. I can help you learn about his skills, projects, and experience. What would you like to know?",
  "hi": "Hi there! 👋 I'm Mohamed's AI Personal Assistant demo. Ask me about his projects, skills, or experience!",
  "skills": "Mohamed's top skills include:\n• Python, TensorFlow, Keras\n• LangChain, LangGraph, RAG (pgvector), AI Agents\n• GPT-4o and other LLM APIs\n• Computer Vision (OpenCV, CNNs, YOLO)\n• NLP (Transformers, text classification)\n• MLOps (Docker, FastAPI, MLflow)\n• n8n Workflow Automation",
  "projects": "Mohamed's projects on the site, each with a page that says what it is and how finished it is:\n🍽️ Restaurant n8n AI Agent — working prototype (n8n, Supabase, Telegram)\n🤖 AI Personal Assistant — working prototype, 9 sub-agents\n🏥 MedAgent — clinical triage assistant, DEPI team project, early-stage MVP\n❤️ Heart Disease Predictor — student prototype, about 63% accuracy on a 43-row test set\n🧠 Comment Toxicity — prototype, macro AUC 0.985, macro F1 0.42\n👁️ Face Recognition Attendance — graduation project\nPlus networking (netauto-lab on emulated FRR routers, namespaces on one machine), computer vision and RAG projects.",
  "restaurant": "The Restaurant n8n AI Agent is a complete management system that handles ordering, order tracking, loyalty points and admin reports using n8n and Supabase. Customers and admins use it through a Telegram bot!",
  "dream ai": "Dream AI Analyses is a project exploring data-driven insights through generative AI applications. It showcases the integration of NLP and Machine Learning for comprehensive data analysis.",
  "experience": "Mohamed works full time at Telecom Egypt (WE) and builds AI projects alongside it. His CV lists one internship: Machine Learning Intern at Cellula Technologies, Feb to Mar 2025, where he deployed 3 ML models as REST APIs using Flask and Docker and worked on predictive maintenance systems. Everything else is the AI projects on this site, which he builds end to end.",
  "contact": "You can reach Mohamed at:\n📧 mohamedmostafametawea@gmail.com\n📱 +20 105 548 5561\n🔗 LinkedIn: mohamed-mostafa-metawea\n💻 GitHub: MOHAMEDMETAWEA",
  "education": "Mohamed holds a B.Sc. in Communication & Electronics Engineering from October 6 University (2020-2025) with a GPA of 3.44/4.0, specializing in AI & ML.",
  "medagent": "MedAgent is a bilingual (Arabic/English) clinical triage assistant built in the DEPI program as a team project. It uses a ReAct agent with 14 clinical tools, RAG over a curated knowledge base, safety checks, and Prometheus/OpenTelemetry observability. Early-stage MVP; real-clinic pilot not done yet.",
  "assistant": "The AI Personal Assistant is a multi-agent system with a central Orchestrator routing tasks across 9 sub-agents: Calendar, Email, Search, Weather, Notes, Reminders, Social Media, Data Analysis, and Web Automation. It supports WhatsApp & Telegram with voice/image processing! Working prototype.",
  "certifications": "Mohamed's certifications include:\n🎓 IBM AI Engineering Professional Certificate\n🎓 Deep Learning Specialization (DeepLearning.AI)\n🎓 AI Engineering Specialization (Scrimba/Coursera)\n🎓 ML Specialization (Stanford/DeepLearning.AI)\n🎓 AWS AI Practitioner\n🎓 Generative AI Professional (DEPI)\n🎓 Machine Learning for Data Analysis (NTI, 97%)\n🎓 AI & Machine Learning Bootcamp (Sprints × Microsoft)\n🎓 12 IBM Generative AI & Deep Learning courses\nAnd many more!",
}

export function buddyFallbackAnswer(input: string): string {
  const lower = input.toLowerCase().trim()
  
  for (const [key, response] of Object.entries(aiResponses)) {
    if (lower.includes(key)) return response
  }
  
  if (lower.includes("who") || lower.includes("about")) {
    return "Mohamed is an AI Engineer specializing in Generative AI & Agentic Systems. He builds intelligent multi-agent systems, computer vision solutions, and NLP applications. Ask me about his 'skills', 'projects', or 'experience'!"
  }
  
  if (lower.includes("hire") || lower.includes("work") || lower.includes("job")) {
    return "Mohamed is actively looking for opportunities in AI Engineering! He's open to roles in Generative AI, Agentic Systems, MLOps, and AI Research. Reach out via email at mohamedmostafametawea@gmail.com 🚀"
  }
  
  return "I can tell you about Mohamed's skills, projects, experience, education, certifications, or contact info. Try asking about any of these! 💡"
}
