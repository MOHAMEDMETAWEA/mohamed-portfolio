"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { flushPending, track } from "@/lib/analytics"

// PostHog project token. Public by design: it can only send events to the project.
const POSTHOG_TOKEN = "phc_zfbD2WaMA5h3SZm32jQ2CtzmGLwki9yLXhJaWXgVrpPv"
const POSTHOG_SDK = "https://us-assets.i.posthog.com/static/array.js"

// Only what answers "how many visitors, what did they open, how long did they stay".
// Autocapture, session recording and surveys stay off: this page carries his phone
// number and email, and nothing here should record a visitor's clicks or typing.
const POSTHOG_CONFIG = {
  api_host: "https://us.i.posthog.com",
  defaults: "2026-08-30",
  autocapture: false,
  capture_pageview: "history_change" as const,
  capture_pageleave: true,
  disable_session_recording: true,
  person_profiles: "identified_only" as const,
  disable_surveys: true,
}

export function Analytics() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.posthog?.init) return
    const script = document.createElement("script")
    script.src = POSTHOG_SDK
    script.async = true
    script.crossOrigin = "anonymous"
    script.onload = () => {
      window.posthog?.init?.(POSTHOG_TOKEN, POSTHOG_CONFIG)
      flushPending()
    }
    document.head.appendChild(script)
  }, [])

  // Vercel Web Analytics counts pageviews by itself, client-side route changes
  // included. This names the project page that was opened.
  useEffect(() => {
    const slug = pathname?.match(/^\/(?:ar\/)?projects\/([^/]+)\/?$/)?.[1]
    if (slug) track("project_view", { slug })
  }, [pathname])

  return null
}
