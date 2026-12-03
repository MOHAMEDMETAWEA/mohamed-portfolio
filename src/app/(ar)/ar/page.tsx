import type { Metadata } from "next"
import Home from "@/app/(site)/page"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"

export const metadata: Metadata = {
  title: "محمد مصطفى مطاوع | مهندس ذكاء اصطناعي",
  description:
    "مهندس ذكاء اصطناعي مصري يبني تطبيقات عملية في الذكاء التوليدي وأنظمة الوكلاء وRAG وتعلّم الآلة. متاح للعمل الآن، عن بُعد أو في الخليج.",
  alternates: { canonical: "/ar", languages: { en: "/", ar: "/ar" } },
  openGraph: {
    title: "محمد مصطفى مطاوع | مهندس ذكاء اصطناعي",
    description: "تطبيقات عملية في الذكاء التوليدي وأنظمة الوكلاء وRAG وأتمتة الشبكات. متاح للعمل الآن.",
    url: `${SITE}/ar`,
    siteName: "Mohamed Metawea Portfolio",
    type: "profile",
    locale: "ar_EG",
    images: [{ url: `${SITE}/og/portfolio-ar.png`, width: 1200, height: 630, alt: "محمد مصطفى مطاوع — مهندس ذكاء اصطناعي" }],
  },
}

// The Arabic page is the English page with Arabic words: same component, same
// sections, same order. The component reads the route and switches language.
export default function ArabicHome() {
  return <Home />
}
