"use client"

import { useState } from "react"

export function CollapsibleText({
  text,
  lines = 3,
  moreLabel = "التفاصيل",
  lessLabel = "أقل",
  className = "",
  collapseAt = 200,
}: {
  text: string
  lines?: number
  moreLabel?: string
  lessLabel?: string
  className?: string
  collapseAt?: number
}) {
  const [open, setOpen] = useState(false)
  const long = text.length > collapseAt
  const clampStyle = !open && long
    ? ({ display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" } as React.CSSProperties)
    : undefined
  return (
    <div>
      <p className={`leading-relaxed ${className}`} style={clampStyle}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
        >
          {open ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  )
}
