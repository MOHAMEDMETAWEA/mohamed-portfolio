import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";

export const dynamic = "force-static";

const SITE = "https://mohamed-mostafa-metawea.vercel.app";
const LAST = new Date("2026-12-03");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, lastModified: LAST, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/ar`, lastModified: LAST, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/projects`, lastModified: LAST, changeFrequency: "weekly", priority: 0.8 },
    ...PROJECTS.map((p) => ({
      url: `${SITE}/projects/${p.slug}`,
      lastModified: LAST,
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.8 : 0.6,
    })),
  ];
}
