"use client";

import { usePathname } from "next/navigation";
import { PROJECTS } from "@/lib/projects";
import { buddyFallbackAnswer } from "@/lib/buddy-answer";
import { Buddy } from "./Buddy";

// Hamo stands on every page of the site, project pages included. On a project page he is told which
// project he is standing on, so a question asked there is answered about that project.
export function HamoMount() {
  const pathname = usePathname() || "/";
  const match = pathname.match(/\/projects\/([^/]+)\/?$/);
  const project = match ? PROJECTS.find((p) => p.slug === match[1]) ?? null : null;
  const context = project
    ? {
        title: project.title,
        body: [
          project.description,
          project.tech?.length ? `Stack: ${project.tech.join(", ")}.` : "",
          project.result ? `Result: ${project.result}` : "",
          project.caseStudy?.status ? `Status: ${project.caseStudy.status}` : "",
        ]
          .filter(Boolean)
          .join(" "),
      }
    : null;
  return <Buddy answer={buddyFallbackAnswer} context={context} />;
}
