import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Github,
  Mail,
  Sparkles,
  TrendingUp,
} from "lucide-react"
import { PROJECTS, projectBySlug, type ProjectData } from "@/lib/projects"
import { CvDownload } from "@/components/cv-download"
import HASHES from "@/lib/media-hashes.json"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"
const BOOK_CALL =
  "https://wa.me/201055485561?text=" +
  encodeURIComponent("Hi Mohamed, I saw your portfolio and I'd like to book a 15-minute call.").replace(/'/g, "%27")

export const dynamicParams = false

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }))
}

const mediaUrl = (v?: string | null) => {
  if (!v) return undefined
  if (v.startsWith("MEDIA:")) return "/media/" + v.slice(6)
  return v
}

function heroImage(p: ProjectData) {
  if (p.image && !p.image.startsWith("http")) return mediaUrl(p.image)
  if (p.video) {
    const base = (p.video.startsWith("MEDIA:") ? p.video.slice(6) : p.video.split("/").pop() || "")
      .replace(/\.[^.]+$/, "")
    return "/media/" + base + "-poster.jpg"
  }
  return mediaUrl(p.image) ?? undefined
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = projectBySlug(slug)
  if (!p) return {}
  const title = `${p.title} — Mohamed Mostafa Metawea`
  const description = p.result
  const url = `${SITE}/projects/${p.slug}`
  return {
    title,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      title: p.title,
      description,
      url,
      siteName: "Mohamed Metawea Portfolio",
      type: "article",
      images: [{ url: `${SITE}/og/${p.slug}.png`, width: 1200, height: 630, alt: p.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: p.title,
      description,
      images: [`${SITE}/og/${p.slug}.png`],
    },
  }
}

const cs = (p: ProjectData) => p.caseStudy ?? {}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projectBySlug(slug)
  if (!project) notFound()

  const c = cs(project)
  const img = heroImage(project)
  const videoSrc = mediaUrl(project.video ?? (project as any).video3)
  const posterSrc = project.poster ?? (project as any).video3Poster ?? (project.video
    ? "/media/" +
      (project.video.startsWith("MEDIA:") ? project.video.slice(6) : project.video.split("/").pop() || "")
        .replace(/\.[^.]+$/, "") +
      "-poster.jpg"
    : undefined)
  // One visual per distinct asset. Images are compared with an 8x8 average hash stored in
  // src/lib/media-hashes.json, so a gallery shot that repeats the hero or the video poster is dropped,
  // and a hero still that repeats the poster is not rendered at all.
  const assetName = (u?: string | null) => (u ? u.split("/").pop() || u : "");
  const near = (a?: string | null, b?: string | null) => {
    const A = HASHES[assetName(a) as keyof typeof HASHES];
    const B = HASHES[assetName(b) as keyof typeof HASHES];
    if (!A || !B) return false;
    let d = 0;
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) d++;
    return d <= 12;
  };
  const showHero = Boolean(img) && !(videoSrc && near(img, posterSrc));
  // A project with a video shows the video and nothing else: the video is the demo, the gallery
  // is only for projects that have no video to show.
  const gallery = project.video && !(project as any).video3Caption
    ? []
    : ((project.gallery ?? []).map((g) => mediaUrl(g)).filter(Boolean) as string[]).filter(
        (g) => !near(g, img) && !near(g, posterSrc)
      )
  const others = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 3)

  return (
    <div className="proj-page min-h-screen bg-[#090d14]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090d14]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/" className="min-h-[44px] inline-flex min-w-0 items-center gap-2 whitespace-nowrap text-[13px] font-medium text-slate-300 hover:text-emerald-400 sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            Mohamed Mostafa Metawea
          </Link>
          <div className="flex items-center gap-2">
            {/* The home page has a language switch; a recruiter who lands on a project page first had
                no way to reach the Arabic version of the same project. It carries the slug across. */}
            <Link
              href={`/ar/projects/${project.slug}`}
              className="min-h-[44px] inline-flex shrink-0 items-center rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300"
              aria-label="Switch to Arabic"
            >
              العربية
            </Link>
            <a
              href={BOOK_CALL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              {/* On a phone the full label wrapped onto two lines and took half the header. */}
              <span className="hidden sm:inline">Book a 15-minute call</span>
              <span className="sm:hidden">Book a call</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            {project.category}
          </span>
          {project.featured && (
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">Featured</span>
          )}
          <span className="text-xs text-slate-400">Project by Mohamed Mostafa Metawea</span>
        </div>

        <h1 className="mb-4 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl">{project.title}</h1>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p className="text-sm leading-relaxed text-emerald-100">{project.result}</p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
              {t}
            </span>
          ))}
        </div>
        {(project as any).pair && (() => {
          const pair = (project as any).pair;
          const strip = [
            { src: pair.photo, label: "The photo" },
            { src: pair.garment, label: "The garment" },
            { src: pair.result, label: "The result" },
          ];
          return (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold text-slate-100">The result</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {strip.map((item) => (
                  <figure key={item.label} className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                    <div className="aspect-[3/4] w-full bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.src} alt={item.label} className="h-full w-full object-contain" />
                    </div>
                    <figcaption className="px-3 py-2 text-xs text-slate-400">{item.label}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-3 text-sm text-slate-300">
                {pair.latency} <span className="text-xs text-slate-500">{pair.latencyNote}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{pair.caption}</p>
            </section>
          );
        })()}

        {c.solution && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">What I built</h2>
            <p className="leading-relaxed text-slate-300">{c.solution}</p>
          </section>
        )}

        {c.how && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">How it works</h2>
            <p className="leading-relaxed text-slate-300">{c.how}</p>
          </section>
        )}

        {(project as any).productionNeeds && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">What a production version would need</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-medium">Today</th>
                    <th className="px-3 py-2 font-medium">What solves it</th>
                  </tr>
                </thead>
                <tbody>
                  {(project as any).productionNeeds.map((n: { need: string; fix: string }) => (
                    <tr key={n.need} className="border-t border-white/10 align-top text-slate-400">
                      <td className="px-3 py-2">{n.need}</td>
                      <td className="px-3 py-2 text-slate-300">{n.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(project as any).productionNote && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500">{(project as any).productionNote}</p>
            )}
            {c.compositeCheck && (
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{c.compositeCheck}</p>
            )}
          </section>
        )}

        {showHero && img && (
          <figure className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={`${project.title} preview`} className={(project as any).heroPortrait ? "mx-auto w-full max-w-[420px] object-cover" : "w-full object-cover"} />
            {project.caption && <figcaption className="px-4 py-3 text-xs text-slate-400">{project.caption}</figcaption>}
          </figure>
        )}

        {videoSrc && (
          <figure className={(project as any).vertical ? "mx-auto mb-8 max-w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-black" : "mb-8 overflow-hidden rounded-2xl border border-white/10 bg-black"}>
            <video
              src={videoSrc}
              poster={posterSrc}
              controls
              playsInline
              preload="metadata"
              className={
                (project as any).vertical
                  ? "aspect-[9/16] w-full bg-black object-contain"
                  : "aspect-video w-full bg-black object-contain"
              }
            />
            <figcaption className="px-4 py-3 text-xs text-slate-400">{(project as any).video3Caption ?? "Demo video from the project"}</figcaption>
          </figure>
        )}

        {project.video && (project as any).video3 && (
          <figure className="mx-auto mb-8 max-w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-black">
            <video
              src={mediaUrl((project as any).video3)}
              poster={(project as any).video3Poster}
              controls
              playsInline
              preload="metadata"
              className="aspect-[9/16] w-full bg-black object-contain"
            />
            <figcaption className="px-4 py-3 text-xs text-slate-400">{(project as any).outputCaption ?? "The finished short"}</figcaption>
          </figure>
        )}

        {project.renders && project.renders.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">Renders from the quality engine</h2>
            {project.rendersIntro && <p className="mb-4 text-sm leading-relaxed text-slate-400">{project.rendersIntro}</p>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.renders.map((r) => (
                <figure key={r.src} className="overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.src} alt={r.alt} width={576} height={768} loading="lazy" className="w-full object-cover" />
                  <figcaption className="px-3 py-2 text-xs text-slate-400">
                    <span className="block font-medium text-slate-200">{r.label}</span>
                    {r.note}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {project.benchmarks && project.benchmarks.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">Measured on each machine</h2>
            {project.benchmarksIntro && <p className="mb-4 text-sm leading-relaxed text-slate-400">{project.benchmarksIntro}</p>}
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[36rem] border-collapse text-left text-xs">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-medium">Machine</th>
                    <th className="px-3 py-2 font-medium">Steps</th>
                    <th className="px-3 py-2 font-medium">Measured</th>
                    <th className="px-3 py-2 font-medium">Where the number is recorded</th>
                  </tr>
                </thead>
                <tbody>
                  {project.benchmarks.map((b) => (
                    <tr key={b.machine} className="border-t border-white/10 text-slate-400">
                      <td className="px-3 py-2 text-slate-200">{b.machine}</td>
                      <td className="px-3 py-2">{b.steps}</td>
                      <td className="px-3 py-2">{b.seconds}</td>
                      <td className="px-3 py-2">
                        {b.url ? (
                          <a href={b.url} target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-300/40 underline-offset-2">
                            {b.source}
                          </a>
                        ) : (
                          b.source
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {project.docLinks && project.docLinks.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">The documents behind these numbers</h2>
            <ul className="space-y-2 text-sm">
              {project.docLinks.map((d) => (
                <li key={d.url} className="text-slate-400">
                  <a href={d.url} target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-300/40 underline-offset-2">
                    {d.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">Screenshots</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {gallery.map((g) => (
                <figure key={g} className="overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt={`${project.title} screenshot`} loading="lazy" className="w-full object-cover" />
                </figure>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-8 text-slate-300">
          {c.problem && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">The problem</h2>
              <p className="leading-relaxed">{c.problem}</p>
            </section>
          )}

          {!c.solution && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">What it does</h2>
              <p className="leading-relaxed">{project.description}</p>
            </section>
          )}

          {c.role && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">My work</h2>
              <p className="leading-relaxed">{c.role}</p>
            </section>
          )}

          {c.status && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">Status</h2>
              <p className="leading-relaxed text-slate-400">{c.status}</p>
            </section>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <Github className="h-4 w-4" />
              Code on GitHub
            </a>
          )}
          {(project as any).demoLink && (
            <div className="flex flex-col gap-1">
              <a
                href={(project as any).demoLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                {(project as any).demoLink.label}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <span className="text-xs text-slate-400">{(project as any).demoLink.note}</span>
            </div>
          )}
          {project.extraLink && (
            <a
              href={project.extraLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              {project.extraLink.label}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <Link
            href="/#projects"
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            All projects
          </Link>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                <Sparkles className="h-4 w-4" />
                Available for work now
              </p>
              <p className="mt-1 text-sm text-slate-400">
                AI engineer in Egypt, open to remote and Gulf roles. Happy to walk through this project.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={BOOK_CALL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
              >
                <Calendar className="h-4 w-4" />
                Book a 15-minute call
              </a>
              <a
                href="mailto:mohamedmostafametawea@gmail.com"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                <Mail className="h-4 w-4" />
                Email
              </a>
              <CvDownload className="min-h-[44px] inline-flex items-center rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10" />
              <CvDownload
                track="network"
                className="min-h-[44px] inline-flex items-center rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
              />
            </div>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">More projects</h2>
          <ul className="divide-y divide-white/10">
            {others.map((o) => (
              <li key={o.slug} className="py-3">
                <Link href={`/projects/${o.slug}`} className="group -mx-2 flex items-start justify-between gap-4 rounded-lg border border-transparent px-2 py-2 transition-colors duration-150 hover:border-white/15 hover:bg-white/[0.04] focus-visible:border-emerald-400/60 focus-visible:bg-white/[0.04] focus-visible:outline-none">
                  <span>
                    <span className="block font-medium text-slate-200 group-hover:text-emerald-400">{o.shortTitle}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{o.result}</span>
                  </span>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto max-w-4xl px-4 text-sm text-slate-500">
          © 2026 Mohamed Mostafa Metawea ·{" "}
          <Link href="/" className="hover:text-emerald-400">
            Portfolio home
          </Link>
        </div>
      </footer>
    </div>
      )
}

