"use client"

import { Download } from "lucide-react"

// Downloads the CV that ships with the site (same file the home page serves).
export function CvDownload({ className = "", label = "Download Resume" }: { className?: string; label?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        import("@/lib/cvData").then((m) => {
          const a = document.createElement("a")
          a.href = m.CV
          a.download = "Mohamed_Mostafa_Metawea_CV.pdf"
          document.body.appendChild(a)
          a.click()
          a.remove()
        })
      }}
    >
      <Download className="mr-2 h-4 w-4" />
      {label}
    </button>
  )
}
