"use client"

import { Download } from "lucide-react"
import { track } from "@/lib/analytics"

// Downloads the CV that ships with the site (same file the home page serves).
export function CvDownload({ className = "", label = "Download Resume" }: { className?: string; label?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        // The anchor is built from an inlined data URI, so no navigation happens:
        // the download is only visible if it is reported from this handler.
        track("cv_download", { path: window.location.pathname })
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
