// One place to send a behavioural event. The PostHog SDK loads asynchronously, so
// an event fired before it is ready waits here instead of vanishing.

type Props = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    posthog?: {
      init?: (token: string, config?: Record<string, unknown>) => void
      capture?: (event: string, props?: Props) => void
    }
  }
}

const pending: Array<{ event: string; props: Props }> = []

export function track(event: string, props: Props = {}) {
  if (typeof window === "undefined") return
  const posthog = window.posthog
  if (!posthog?.capture) {
    pending.push({ event, props })
    return
  }
  try {
    posthog.capture(event, props)
  } catch {}
}

// Called once the SDK has initialised: whatever fired on first paint goes now.
export function flushPending() {
  while (pending.length) {
    const next = pending.shift()
    if (!next) break
    try {
      window.posthog?.capture?.(next.event, next.props)
    } catch {}
  }
}
