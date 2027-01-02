import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, ArrowRight } from "lucide-react"
import { PROJECTS } from "@/lib/projects"
import { AR } from "@/lib/ar"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"

export const metadata: Metadata = {
  title: "المشاريع — محمد مصطفي مطاوع",
  description:
    "كل مشاريع محمد مصطفي مطاوع، كل واحد بصفحته ولينكه: وكلاء ذكاء اصطناعي، أتمتة شبكات، RAG، رؤية حاسوبية وتعلّم آلة.",
  alternates: { canonical: "/ar/projects", languages: { en: "/projects", ar: "/ar/projects" } },
  openGraph: {
    title: "المشاريع — محمد مصطفي مطاوع",
    description: "وكلاء ذكاء اصطناعي، أتمتة شبكات، RAG، رؤية حاسوبية وتعلّم آلة، كل مشروع بصفحته.",
    url: `${SITE}/ar/projects`,
    locale: "ar_EG",
    images: [{ url: `${SITE}/og/portfolio-ar.png`, width: 1200, height: 630, alt: "محمد مصطفي مطاوع — المشاريع" }],
  },
}

const T = (s: string) => AR[s] ?? s

// Arabic prose counts in Arabic-Indic digits, the same rule the Arabic home page follows.
const arDigits = (v: number | string) => String(v).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)])

export default function ArabicProjectsIndex() {
  const list = [...PROJECTS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.id - a.id)
  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-[#090d14]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/ar" className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400">
            <ArrowRight className="h-4 w-4" />
            محمد مصطفي مطاوع
          </Link>
          <span className="text-sm text-slate-400">{arDigits(list.length)} مشروع</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-2 text-3xl font-bold text-slate-100">المشاريع</h1>
        <p className="mb-10 text-slate-400">
          كل مشروع ليه صفحته ولينكه الخاص، تقدر تبعت مشروع واحد من غير الباقي.
        </p>
        <ul className="divide-y divide-white/10">
          {list.map((p) => (
            <li key={p.slug} className="py-4">
              <Link href={`/ar/projects/${p.slug}`} className="group flex items-start justify-between gap-4">
                <span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-200 group-hover:text-emerald-400">{p.titleAr ?? p.title}</span>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-slate-400">{T(p.category)}</span>
                  </span>
                  <span className="mt-1 block text-sm text-slate-500">{T(p.result)}</span>
                </span>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400" />
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
