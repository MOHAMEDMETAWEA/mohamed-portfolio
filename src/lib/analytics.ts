// One place to send a behavioural event. Vercel Web Analytics and PostHog both
// listen once they are loaded; a blocked or missing tracker never breaks the page.

type Props = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    va?: (command: string, payload?: Record<string, unknown>) => void
    posthog?: {
      init?: (token: string, config?: Record<string, unknown>) => void
      capture?: (event: string, props?: Props) => void
    }
  }
}

export function track(event: string, props: Props = {}) {
  if (typeof window === "undefined") return
  try {
    window.va?.("event", { name: event, data: props })
  } catch {}
  try {
    window.posthog?.capture?.(event, props)
  } catch {}
}
