import { CV } from "@/lib/cvData"

// Serves the CV PDF that ships with the site as a real file, so the Download Resume
// button is a plain link: openable in a new tab, right-click savable, and visible to
// anything without JavaScript. The bytes are the same payload the button used to hand
// the browser as a data URL, so what a visitor downloads does not change.
export const dynamic = "force-static"

export async function GET() {
  const base64 = CV.includes(",") ? CV.slice(CV.indexOf(",") + 1) : CV
  const bytes = Uint8Array.from(Buffer.from(base64, "base64"))

  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mohamed_Mostafa_Metawea_CV.pdf"',
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600",
    },
  })
}
