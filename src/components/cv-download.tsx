import { Download } from "lucide-react"

// Downloads the CV that ships with the site (same bytes the home page serves).
// A plain link on purpose: no JavaScript, so it opens in a new tab and can be
// right-click saved, and it still works when scripts do not run.
export function CvDownload({ className = "", label = "Download Resume" }: { className?: string; label?: string }) {
  return (
    <a href="/api/cv" download="Mohamed_Mostafa_Metawea_CV.pdf" className={className}>
      <Download className="mr-2 h-4 w-4" />
      {label}
    </a>
  )
}
