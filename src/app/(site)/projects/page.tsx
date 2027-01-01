import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, ArrowLeft } from "lucide-react"
import { PROJECTS } from "@/lib/projects"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"

export const metadata: Metadata = {
  title: "Projects — Mohamed Mostafa Metawea",
  description:
    "Every project on Mohamed Mostafa Metawea's portfolio with its own link: AI agents, network automation, RAG, computer vision and machine learning.",
  alternates: { canonical: "/projects", languages: { en: "/projects", ar: "/ar/projects" } },
  openGraph: {
    title: "Projects — Mohamed Mostafa Metawea",
    description: "AI agents, network automation, RAG, computer vision and machine learning projects, each with its own page.",
    url: `${SITE}/projects`,
    images: [{ url: `${SITE}/og/portfolio-hero.png`, width: 1200, height: 630, alt: "Mohamed Mostafa Metawea projects" }],
  },
}

export default function ProjectsIndex() {
  const list = [...PROJECTS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.id - a.id)
  return (
    <div className="min-h-screen bg-[#090d14]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400">
            <ArrowLeft className="h-4 w-4" />
            Mohamed Mostafa Metawea
          </Link>
          <span className="text-sm text-slate-400">{list.length} projects</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-2 text-3xl font-bold text-slate-100">Projects</h1>
        <p className="mb-10 text-slate-400">
          Each project has its own page and its own link, so you can send one without the rest.
        </p>
        <ul className="divide-y divide-white/10">
          {list.map((p) => (
            <li key={p.slug} className="py-4">
              <Link href={`/projects/${p.slug}`} className="group flex items-start justify-between gap-4">
                <span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-200 group-hover:text-emerald-400">{p.title}</span>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-slate-400">{p.category}</span>
                  </span>
                  <span className="mt-1 block text-sm text-slate-500">{p.result}</span>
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
