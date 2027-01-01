import type { Metadata } from "next"
import Link from "next/link"
import { Geist } from "next/font/google"
import "@/app/globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Page not found | Mohamed Mostafa Metawea",
  description: "That page is not on the site. Everything is one click away from the homepage.",
}

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className="scroll-smooth">
      <body className={`${geistSans.variable} bg-[#090d14] text-slate-100 antialiased`}>
        <div className="min-h-screen bg-[#090d14] text-slate-100">
          <header className="border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
              <Link href="/" className="min-w-0 truncate text-sm font-bold text-slate-100 hover:text-emerald-400 sm:text-base">
                Mohamed Mostafa Metawea
              </Link>
              <nav className="flex shrink-0 items-center gap-2 text-sm">
                <Link href="/#about" className="hidden rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white sm:inline-block">About</Link>
                <Link href="/#projects" className="hidden rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white sm:inline-block">Projects</Link>
                <Link href="/#contact" className="rounded-lg bg-emerald-400 px-3 py-1.5 font-semibold text-slate-950 hover:bg-emerald-300">Contact</Link>
              </nav>
            </div>
          </header>

          <main className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-24">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">404</p>
            <h1 className="text-3xl font-bold sm:text-4xl">This page doesn&apos;t exist</h1>
            <p className="text-slate-400">
              The link may be out of date. Everything on the site is one click away from the homepage.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/" className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 font-semibold text-white hover:from-emerald-700 hover:to-teal-700">
                Back to the homepage
              </Link>
              <Link href="/projects" className="rounded-lg border border-white/15 px-5 py-3 font-semibold text-slate-200 hover:bg-white/10">
                See all projects
              </Link>
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
