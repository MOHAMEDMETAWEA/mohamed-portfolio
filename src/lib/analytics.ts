// One place to send a behavioural event. PostHog listens once it is loaded;
// a blocked or missing SDK never breaks the page.

type Props = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    posthog?: {
      init?: (token: string, config?: Record<string, unknown>) => void
      capture?: (event: string, props?: Props) => void
    }
  }
}

export function track(event: string, props: Props = {}) {
  if (typeof window === "undefined") return
  try {
    window.posthog?.capture?.(event, props)
  } catch {}
}
