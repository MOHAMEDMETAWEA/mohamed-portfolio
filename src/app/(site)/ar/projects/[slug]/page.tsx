import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight, Calendar, Github, TrendingUp } from "lucide-react"
import { PROJECTS, projectBySlug, type ProjectData } from "@/lib/projects"
import { AR } from "@/lib/ar"
import { CollapsibleText } from "@/components/collapsible-text"
import HASHES from "@/lib/media-hashes.json"

const SITE = "https://mohamed-mostafa-metawea.vercel.app"
const BOOK_CALL =
  "https://wa.me/201055485561?text=" +
  encodeURIComponent("مرحبًا محمد، شفت البورتفوليو وعايز أحجز مكالمة 15 دقيقة.")

export const dynamicParams = false

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }))
}

const T = (s: string) => AR[s] ?? s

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
  return {
    title: `${p.titleAr ?? p.title} — محمد مصطفي مطاوع`,
    description: T(p.result),
    alternates: { canonical: `/ar/projects/${p.slug}` },
  }
}

export default async function ArabicProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projectBySlug(slug)
  if (!project) notFound()
  // The TryOn page is not fully translated yet. Until it is, send readers to the English one
  // rather than show a page that is half Arabic and half English. A static export cannot answer
  // with a server redirect, so the page itself does the hop and keeps a link for anyone without JS.
  if (slug === "tryon-studio") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center" dir="rtl">
        <p className="text-sm leading-relaxed text-slate-300">
          الصفحة العربي للمشروع ده لسه بتتكمل. بنحوّلك على النسخة الإنجليزي.
        </p>
        <p className="mt-4">
          <a href="/projects/tryon-studio" className="text-emerald-300 underline decoration-emerald-300/40 underline-offset-2">
            TryOn Studio (English)
          </a>
        </p>
        <script dangerouslySetInnerHTML={{ __html: "location.replace('/projects/tryon-studio')" }} />
      </main>
    )
  }

  const c = project.caseStudy ?? {}
  const img = heroImage(project)
  const videoSrc = mediaUrl(project.video ?? (project as any).video3)
  const posterSrc = project.video
    ? "/media/" +
      (project.video.startsWith("MEDIA:") ? project.video.slice(6) : project.video.split("/").pop() || "")
        .replace(/\.[^.]+$/, "") +
      "-poster.jpg"
    : undefined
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
  const gallery = project.video
    ? []
    : ((project.gallery ?? []).map((g) => mediaUrl(g)).filter(Boolean) as string[]).filter(
        (g) => !near(g, img) && !near(g, posterSrc)
      )
  const others = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 3)

  return (
    <div dir="rtl" lang="ar" className="proj-page min-h-screen bg-[#090d14]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090d14]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/ar" className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400">
            <ArrowLeft className="h-4 w-4 rotate-180" />
            محمد مصطفي مطاوع
          </Link>
          <div className="flex items-center gap-2">
          <Link
            href={`/projects/${project.slug}`}
            className="min-h-[44px] inline-flex shrink-0 items-center rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300"
            aria-label="Switch to English"
          >
            English
          </Link>
          <a
            href={BOOK_CALL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
          >
            <Calendar className="h-4 w-4" />
            احجز مكالمة 15 دقيقة
          </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            {T(project.category)}
          </span>
          {project.featured && (
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">مميز</span>
          )}
          <span className="text-xs text-slate-400">مشروع من محمد مصطفي مطاوع</span>
        </div>

        <h1 className="mb-4 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl">{project.titleAr ?? project.title}</h1>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p className="text-sm leading-relaxed text-emerald-100">{T(project.result)}</p>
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
            { src: pair.photo, label: "الصورة" },
            { src: pair.garment, label: "القطعة" },
            { src: pair.result, label: "النتيجة" },
          ];
          return (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold text-slate-100">النتيجة</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4" dir="ltr">
                {strip.map((item) => (
                  <figure key={item.label} className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                    <div className="aspect-[3/4] w-full bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.src} alt={item.label} className="h-full w-full object-contain" />
                    </div>
                    <figcaption className="px-3 py-2 text-right text-xs text-slate-400" dir="rtl">{item.label}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-3 text-sm text-slate-300" dir="ltr">
                {pair.latency} <span className="text-xs text-slate-500">{pair.latencyNote}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500" dir="ltr">{pair.caption}</p>
            </section>
          );
        })()}

        {showHero && img && (
          <figure className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={project.shortTitle} className={(project as any).heroPortrait ? "mx-auto w-full max-w-[420px] object-cover" : "w-full object-cover"} />
            {project.caption && <figcaption className="px-4 py-3 text-xs text-slate-400">{T(project.caption)}</figcaption>}
          </figure>
        )}

        {videoSrc && (
          <figure className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-black">
            <video
              src={videoSrc}
              poster={posterSrc}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full bg-black object-contain"
            />
            <figcaption className="px-4 py-3 text-xs text-slate-400">{T((project as any).video3Caption ?? "فيديو من المشروع")}</figcaption>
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
            <figcaption className="px-4 py-3 text-xs text-slate-400">{T((project as any).outputCaption ?? "الشورت الجاهز")}</figcaption>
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
            <h2 className="mb-2 text-lg font-semibold text-slate-100">قياسات على كل جهاز</h2>
            <p className="mb-4 text-sm leading-relaxed text-slate-400">
              نفس المحرّك، مقيس على كل جهاز عمل عليه. لا يوجد رقم هنا إلا وله ملف، والملف مذكور في العمود الأخير.
              ولا شيء هنا قيس على سيرفر الموقع نفسه: لا يوجد عليه GPU.
            </p>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[36rem] border-collapse text-right text-xs">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-medium">الجهاز</th>
                    <th className="px-3 py-2 font-medium">خطوات</th>
                    <th className="px-3 py-2 font-medium">القياس</th>
                    <th className="px-3 py-2 font-medium">مكان الرقم</th>
                  </tr>
                </thead>
                <tbody>
                  {project.benchmarks.map((b) => (
                    <tr key={b.machine} className="border-t border-white/10 text-slate-400">
                      <td dir="ltr" className="px-3 py-2 text-left text-slate-200">{b.machine}</td>
                      <td dir="ltr" className="px-3 py-2 text-left">{b.steps}</td>
                      <td dir="ltr" className="px-3 py-2 text-left">{b.seconds}</td>
                      <td dir="ltr" className="px-3 py-2 text-left">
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
            <h2 className="mb-3 text-lg font-semibold text-slate-100">المستندات التي وراء هذه الأرقام</h2>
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

        {c.solution && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">ما بنيته</h2>
            <p className="leading-relaxed text-slate-300">{T(c.solution)}</p>
          </section>
        )}

        {c.how && (
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-slate-100">كيف يعمل</h2>
            <p className="leading-relaxed text-slate-300">{T(c.how)}</p>
          </section>
        )}

        {(project as any).productionNeeds && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">ما تحتاجه نسخة إنتاج</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full border-collapse text-right text-xs">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-medium">اليوم</th>
                    <th className="px-3 py-2 font-medium">ما يحلها</th>
                  </tr>
                </thead>
                <tbody>
                  {(project as any).productionNeeds.map((n: { need: string; fix: string }) => (
                    <tr key={n.need} className="border-t border-white/10 align-top text-slate-400">
                      <td className="px-3 py-2" dir="ltr">{n.need}</td>
                      <td className="px-3 py-2 text-slate-300" dir="ltr">{n.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(project as any).productionNote && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500" dir="ltr">{(project as any).productionNote}</p>
            )}
            {c.compositeCheck && (
              <p className="mt-2 text-xs leading-relaxed text-slate-500" dir="ltr">{c.compositeCheck}</p>
            )}
          </section>
        )}

        {gallery.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-100">صور من المشروع</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {gallery.map((g) => (
                <figure key={g} className="overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt={project.shortTitle} loading="lazy" className="w-full object-cover" />
                </figure>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-8 text-slate-300">
          {c.problem && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">المشكلة</h2>
              <CollapsibleText text={T(c.problem)} lines={6} collapseAt={300} />
            </section>
          )}

          {!c.solution && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">ما يفعله</h2>
              <CollapsibleText text={T(project.description)} lines={6} collapseAt={300} />
            </section>
          )}

          {c.role && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">شغلي في المشروع</h2>
              <p className="leading-relaxed">{T(c.role)}</p>
            </section>
          )}

          {c.status && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-slate-100">الوضع الحالي</h2>
              <CollapsibleText text={T(c.status)} lines={3} className="text-slate-400" />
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
              الكود على GitHub
            </a>
          )}
          {(project as any).demoLink && (
            <div className="flex flex-col gap-1">
              <a
                href={(project as any).demoLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                عرض مباشر (ذكاء اصطناعي مبرمج مسبقاً)
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <span className="text-xs text-slate-400">الاستضافة مجانية: أول تحميل قد يستغرق حوالي دقيقة.</span>
            </div>
          )}
          <Link
            href="/ar"
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            رجوع للبورتفوليو
          </Link>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">مشاريع أخرى</h2>
          <div className="flex flex-wrap gap-3">
            {others.map((p) => (
              <Link
                key={p.slug}
                href={`/ar/projects/${p.slug}`}
                className="min-h-[44px] inline-flex items-center gap-1 rounded-lg border border-transparent px-3 py-2 text-sm text-slate-300 transition-colors duration-150 hover:border-white/25 hover:bg-white/10 focus-visible:border-emerald-400/60 focus-visible:bg-white/10 focus-visible:outline-none"
              >
                {p.shortTitle}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
      )
}

