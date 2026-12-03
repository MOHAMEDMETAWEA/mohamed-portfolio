"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

/**
 * Keeps the document direction in step with the route. The Arabic page sets
 * dir="rtl" on mount; without this, a client-side navigation back to English
 * keeps the rtl direction and mirrors the whole English page.
 */
export function DirSync() {
  const pathname = usePathname()
  useEffect(() => {
    const arabic = pathname === "/ar" || pathname === "/ar.html" || pathname.startsWith("/ar/")
    document.documentElement.lang = arabic ? "ar" : "en"
    document.documentElement.dir = arabic ? "rtl" : "ltr"
  }, [pathname])
  return null
}
