import { CV_NETWORK } from "@/lib/cvDataNetwork"

// Serves the Network CV as a real file behind the second Download button, the same
// way /api/cv serves the AI CV. Both payloads are the live CVs on the job desk's
// Drive, copied byte for byte: AI CV md5 e960d76d, Network CV md5 a8d8f646.
export const dynamic = "force-static"

export async function GET() {
  const base64 = CV_NETWORK.includes(",") ? CV_NETWORK.slice(CV_NETWORK.indexOf(",") + 1) : CV_NETWORK
  const bytes = Uint8Array.from(Buffer.from(base64, "base64"))

  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mohamed_Mostafa_Network_CV.pdf"',
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600",
    },
  })
}
