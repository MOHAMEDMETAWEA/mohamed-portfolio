import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hamo's worker URL. A Vercel preview build points the widget at the preview worker, so a branch
  // can be tested end to end without touching production. Production and local builds keep the
  // widget's own default. Set NEXT_PUBLIC_HAMO_API to override either way.
  env: {
    NEXT_PUBLIC_HAMO_API:
      process.env.NEXT_PUBLIC_HAMO_API ??
      (process.env.VERCEL_ENV === "preview" ? "https://hamo-api-preview.mohamedmostafametawea.workers.dev" : ""),
  },
  // Fully static export — most reliable deployment on Netlify (no serverless
  // functions, no Next.js runtime on the server). Output goes to ./out
  output: "export",

  // Static export can't run the server-side image optimizer.
  // Serves images as-is from /public.
  images: {
    unoptimized: true,
  },

  reactStrictMode: true,
};

export default nextConfig;
