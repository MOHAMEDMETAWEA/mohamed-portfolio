import type { Metadata } from "next"
import Link from "next/link"
import { Noto_Sans_Arabic } from "next/font/google"
import {
  ArrowUpRight,
  Award,
  Calendar,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Quote,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react"
import { PROJECTS } from "@/lib/projects"
import { CvDownload } from "@/components/cv-download"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"
const BOOK_CALL =
  "https://wa.me/201055485561?text=" +
  encodeURIComponent("مرحبًا محمد، شفت البورتفوليو وعايز أحجز مكالمة ١٥ دقيقة.")

const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], display: "swap" })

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

const featuredIds = [19, 21, 1, 18, 2, 3]

const arProjects: Record<number, { title: string; result: string }> = {
  19: {
    title: "AI Office — فريق موظفين من الذكاء الاصطناعي في مكتب افتراضي حي",
    result: "١٥٨ اختبارًا آليًا و٣٩ مهارة داخل مكتب واحد، و٢٥ حزمة مهارات معروضة للبيع على Agensi.",
  },
  21: {
    title: "netauto-lab — منصة أتمتة شبكات على راوترات FRR حقيقية",
    result: "٣ راوترات FRR حقيقية تعمل بـ OSPF وiBGP، وكل تغيير يُقارن ويُختبر قبل أن يلمس الشبكة، مع رجوع بخطوة واحدة.",
  },
  1: {
    title: "MedAgent — مساعد فرز سريري ثنائي اللغة",
    result: "١٤ أداة سريرية داخل وكيل واحد، مع فحص العلامات الحمراء والهلوسة قبل أن تصل أي إجابة إلى المريض.",
  },
  18: {
    title: "وكيل مطعم على n8n",
    result: "أسئلة المنيو تُجاب من ملفات المطعم نفسه، وكل طلب متتبَّع من تليجرام إلى تقرير المبيعات اليومي.",
  },
  2: {
    title: "مساعد شخصي متعدد الوكلاء",
    result: "٩ وكلاء متخصصين خلف أمر واحد في المحادثة، بتقدير توفير ٧٥ دولارًا شهريًا من أدوات منفصلة.",
  },
  3: {
    title: "نظام حضور بالتعرف على الوجوه",
    result: "حضور بكاميرا الويب مع فحص حياة يمنع تسجيل الحضور بصورة، وسجلات يومية في لوحة تحكم.",
  },
}

const skillGroups = [
  { title: "البرمجة وواجهات API", items: ["Python", "SQL", "C++", "FastAPI", "Flask", "REST APIs"] },
  { title: "تعلّم الآلة والتعلّم العميق", items: ["Scikit-learn", "TensorFlow", "CNN / RNN / LSTM", "Transformers", "SHAP"] },
  { title: "الذكاء التوليدي والوكلاء", items: ["RAG", "LangChain", "AI Agents", "Prompt Engineering", "Vector Databases", "Fine-tuning (LoRA)"] },
  { title: "الرؤية الحاسوبية ومعالجة اللغة", items: ["OpenCV", "YOLO", "Face Recognition", "NER", "Text Classification"] },
  { title: "النشر والسحابة", items: ["Docker", "CI/CD", "Prometheus", "Microsoft Azure", "AWS", "Cloudflare Workers", "n8n"] },
  { title: "الشبكات", items: ["OSPF", "BGP", "VLANs", "ACLs", "NAT", "FRRouting", "Netmiko"] },
]

export default function ArabicHome() {
  const featured = featuredIds
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => ({ slug: p!.slug, ...arProjects[p!.id] }))

  return (
    <div dir="rtl" lang="ar" className={`${arabic.className} min-h-screen bg-[#090d14]`}>
      <script
        dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='ar';document.documentElement.dir='rtl';" }}
      />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <span className="font-bold text-slate-100">محمد مصطفى مطاوع</span>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              hrefLang="en"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
            >
              English
            </Link>
            <a
              href={BOOK_CALL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
            >
              <Calendar className="h-4 w-4" />
              احجز مكالمة ١٥ دقيقة
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 text-sm font-semibold text-emerald-300">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            متاح للعمل الآن
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-tight text-slate-100 sm:text-5xl">محمد مصطفى مطاوع</h1>
          <p className="mt-4 text-xl font-medium text-slate-300 sm:text-2xl">
            مهندس ذكاء اصطناعي · أنظمة توليدية ووكلاء أذكياء
          </p>
          <p className="mt-2 text-emerald-400">تعلّم الآلة · الذكاء التوليدي · RAG · أنظمة الوكلاء المتعددة</p>
          <p className="mt-6 max-w-2xl leading-relaxed text-slate-400">
            أبني تطبيقات ذكاء اصطناعي عملية تربط البيانات بالموديلات ببرمجيات قابلة للاستخدام، من خطوط تعلّم الآلة إلى
            RAG وأنظمة الوكلاء المتعددة. خلفيتي في هندسة الاتصالات والإلكترونيات تجعلني أهتم أولًا بأن يعمل النظام في
            الواقع، لا أن يبدو جيدًا في العرض فقط.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={BOOK_CALL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-l from-emerald-600 to-teal-600 px-5 py-3 font-semibold text-white hover:from-emerald-700 hover:to-teal-700"
            >
              <Calendar className="h-5 w-5" />
              احجز مكالمة ١٥ دقيقة
            </a>
            <a
              href="#projects-ar"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-white/5 px-5 py-3 font-semibold text-emerald-300 hover:bg-white/10"
            >
              <Sparkles className="h-5 w-5" />
              شوف المشاريع
            </a>
            <CvDownload
              label="حمّل السيرة الذاتية"
              className="inline-flex items-center rounded-lg border border-white/15 px-5 py-3 font-semibold text-slate-200 hover:bg-white/10"
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-slate-400">
            <a href="https://github.com/MOHAMEDMETAWEA" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-emerald-400">
              <Github className="h-4 w-4" /> GitHub
            </a>
            <a href="https://www.linkedin.com/in/mohamed-mostafa-metawea" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-emerald-400">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <a href="mailto:mohamedmostafametawea@gmail.com" className="inline-flex items-center gap-2 hover:text-emerald-400">
              <Mail className="h-4 w-4" /> البريد
            </a>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" /> ٦ أكتوبر، الجيزة، مصر
            </span>
          </div>
        </section>

        {/* Projects */}
        <section id="projects-ar" className="border-t border-white/10 bg-slate-950/40 px-4 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">مشاريع مختارة</h2>
            <p className="mt-2 text-slate-400">لكل مشروع صفحة مستقلة بلينك خاص، تقدر تبعته لوحده.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {featured.map((p) => (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-emerald-400/40 hover:bg-white/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold leading-snug text-slate-100 group-hover:text-emerald-300">{p.title}</h3>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400" />
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-400">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    {p.result}
                  </p>
                </Link>
              ))}
            </div>
            <Link href="/projects" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300">
              كل المشاريع
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Skills */}
        <section className="px-4 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">المهارات</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skillGroups.map((g) => (
                <div key={g.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <h3 className="mb-3 font-semibold text-emerald-300">{g.title}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <li key={s} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Experience */}
        <section className="border-t border-white/10 bg-slate-950/40 px-4 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">الخبرة</h2>
            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-slate-100">اختصاصي دعم فني — WE (المصرية للاتصالات)</h3>
                  <span className="text-xs text-slate-400">حاليًا</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  دعم فني وشبكات في فرع طور سيناء، مع تعامل مباشر مع العملاء وحل مشاكل الخطوط والشبكة.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-slate-100">متدرّب تعلّم آلة — Cellula Technologies</h3>
                  <span className="text-xs text-slate-400">فبراير – مارس ٢٠٢٥</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  بناء موديلات تعلّم آلة للصيانة التنبؤية، وتحسين الأداء بالتحقق المتقاطع وهندسة الخصائص، ونشر ٣ موديلات
                  كواجهات REST باستخدام Flask وDocker.
                </p>
              </div>
            </div>

            <div className="mt-10">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
                <Users className="h-5 w-5 text-emerald-400" />
                قيادة فرق
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { org: "مشروع DEPI للذكاء التوليدي", detail: "MedAgent، المساعد السريري ثنائي اللغة" },
                  { org: "مشروع DEPI لتعلّم الآلة", detail: "تحليلات صحية تنبؤية" },
                  { org: "مشروع التخرّج الجامعي", detail: "نظام حضور بالتعرف على الوجوه" },
                ].map((r) => (
                  <div key={r.org} className="rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-4">
                    <p className="text-sm font-semibold text-emerald-300">قائد فريق</p>
                    <p className="mt-1 text-sm font-medium text-slate-100">{r.org}</p>
                    <p className="mt-1 text-xs text-slate-400">{r.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recognition */}
        <section className="px-4 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">تقدير من العمل</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="rounded-xl bg-amber-400/15 p-2.5">
                    <Award className="h-5 w-5 text-amber-400" />
                  </span>
                  <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">Top Agent</span>
                </div>
                <h3 className="font-semibold text-slate-100">أفضل موظف — قطاع جنوب سيناء</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  اختير «Top Agent» لقطاع جنوب سيناء في تقييم الأداء الشهري (PDR)، المعلن في ١٥ أغسطس ٢٠٢٦،
                  فرع TE طور سيناء.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="rounded-xl bg-emerald-500/15 p-2.5">
                    <Quote className="h-5 w-5 text-emerald-400" />
                  </span>
                  <span className="rounded-full border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Internal Audits
                  </span>
                </div>
                <h3 className="font-semibold text-slate-100">خطاب شكر — ٥ أغسطس ٢٠٢٦</h3>
                <p className="mt-2 text-sm italic leading-relaxed text-slate-400">
                  «تميّزت كموظف لم يتهاون يومًا في التزامه بالتميّز… مهارات تواصل جيدة، وأسلوب مهذّب، وحلول بديلة،
                  ومناقشة الأمور باحترافية.»
                </p>
                <p className="mt-3 text-xs text-slate-500">من الإدارة الداخلية للتدقيق في WE، بعد تدقيق وردية نقطة بيع طور سيناء.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="border-t border-white/10 bg-slate-950/60 px-4 py-16">
          <div className="mx-auto max-w-5xl text-center">
            <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl">تحب نتكلم؟</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-400">
              متاح للعمل الآن، عن بُعد أو في الخليج. أحجز مكالمة ١٥ دقيقة وأوريك المشاريع بنفسي.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={BOOK_CALL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-l from-emerald-600 to-teal-600 px-5 py-3 font-semibold text-white hover:from-emerald-700 hover:to-teal-700"
              >
                <Calendar className="h-5 w-5" />
                احجز مكالمة ١٥ دقيقة
              </a>
              <a
                href="mailto:mohamedmostafametawea@gmail.com"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 font-semibold text-slate-200 hover:bg-white/10"
              >
                <Mail className="h-5 w-5" />
                ابعت إيميل
              </a>
              <a
                href="https://wa.me/201055485561"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 font-semibold text-slate-200 hover:bg-white/10"
              >
                واتساب
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-slate-500">
          <span>© ٢٠٢٦ محمد مصطفى مطاوع. جميع الحقوق محفوظة.</span>
          <Link href="/" hrefLang="en" className="hover:text-emerald-400">
            English version
          </Link>
        </div>
      </footer>
    </div>
  )
}
