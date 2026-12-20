import { Download } from "lucide-react"

// Downloads one of the two CVs that ship with the site: the AI CV on /api/cv and the
// Network CV on /api/cv-network. Plain links on purpose: no JavaScript, so they open in
// a new tab and can be right-click saved, and they still work when scripts do not run.
const CVS = {
  ai: { href: "/api/cv", filename: "Mohamed_Mostafa_Metawea_CV.pdf", label: "Download Resume" },
  network: { href: "/api/cv-network", filename: "Mohamed_Mostafa_Network_CV.pdf", label: "Network CV" },
} as const

export function CvDownload({
  className = "",
  label,
  track = "ai",
}: {
  className?: string
  label?: string
  track?: keyof typeof CVS
}) {
  const cv = CVS[track]
  return (
    <a href={cv.href} download={cv.filename} className={className}>
      <Download className="mr-2 h-4 w-4" />
      {label ?? cv.label}
    </a>
  )
}
