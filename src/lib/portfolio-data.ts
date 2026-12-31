import { CONTACT_EMAIL, CONTACT_PHONE } from "./contact"
// Facts the page renders and Hamo speaks: education, and the length of the intro call.
export const education = {
  degree: "B.Sc. Communication & Electronics Engineering",
  university: "October 6 University",
  universityAr: "جامعة 6 أكتوبر",
  period: "2020-2025",
  gpa: "3.44/4.0",
  highlights: [
    "Specialized in AI & Machine Learning applications",
    "Strong foundation in signal processing and electronics",
    "Applied engineering principles to AI system design"
  ]
}

export const CALL_MINUTES = 15
export const CALL_LABEL = `Book a ${CALL_MINUTES}-minute call`
export const CALL_TEXT = `Hi Mohamed, I saw your portfolio and I'd like to book a ${CALL_MINUTES}-minute call.`

// The Cellula internship: the page timeline and Hamo's job answer read it here.
export const experience = {
  title: "Machine Learning Intern",
  company: "Cellula Technologies",
  period: "Feb 2025 – Mar 2025",
  responsibilities: [
    "Developed machine learning models for predictive maintenance, improving model performance using cross-validation and feature engineering",
    "Containerized and deployed 3 ML models as REST APIs using Flask and Docker, enabling real-time inference and consistent deployment environments"
  ]
}

// The current role. The Experience timeline and Hamo's facts both read it here, so a
// change to the job or its dates reaches the page and the assistant in one edit.
export const currentRole = {
  title: "Technical Support Engineer",
  company: "Telecom Egypt (WE)",
  period: "Apr 2026 \u2013 Feb 2027",
  responsibilities: [
    "Technical support for customers on telecom services: diagnosing connectivity and service problems and following each case through until it is resolved",
    "Supports customers over live chat and phone, keeping each case documented until it is closed"
  ]
}

// How much notice he needs before starting. Hamo answers this, so it lives with the facts.
export const NOTICE_PERIOD = "two weeks"
export const NOTICE_PERIOD_AR = "أسبوعين"

// Year only, never the day or month: the page and Hamo say the year and the age.
export const BIRTH_YEAR = 2002

// The contact details the page renders and Hamo gives out.
// The one place the phone number is written down, so Hamo and the page cannot disagree.
export const PHONE = CONTACT_PHONE.display

export const contact = {
  email: CONTACT_EMAIL,
  linkedin: "https://www.linkedin.com/in/mohamed-mostafa-metawea",
  github: "https://github.com/MOHAMEDMETAWEA",
  location: "Egypt"
}
