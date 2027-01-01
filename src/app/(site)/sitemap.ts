import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";

export const dynamic = "force-static";

const SITE = "https://mohamed-mostafa-metawea.vercel.app";
const LAST = new Date("2026-12-03");

type Freq = "weekly" | "monthly";

// Every page exists in both languages, so every entry carries its pair: the English URL and the
// Arabic one declare each other as hreflang alternates, and both URLs are listed. Before this the
// sitemap held the English routes only, so search engines never saw /ar or /ar/projects/<slug>.
const pair = (path: string, priority: number, changeFrequency: Freq): MetadataRoute.Sitemap => {
  const en = `${SITE}${path}`;
  const ar = `${SITE}/ar${path}`;
  const languages = { en, ar };
  return [
    { url: en, lastModified: LAST, changeFrequency, priority, alternates: { languages } },
    { url: ar, lastModified: LAST, changeFrequency, priority: Math.max(0.1, priority - 0.1), alternates: { languages } },
  ];
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pair("", 1, "weekly"),
    ...pair("/projects", 0.8, "weekly"),
    ...PROJECTS.flatMap((p) => pair(`/projects/${p.slug}`, p.featured ? 0.8 : 0.6, "monthly")),
  ];
}
