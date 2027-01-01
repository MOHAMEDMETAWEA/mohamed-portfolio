#!/usr/bin/env node
// Generates the numbers Hamo says out loud from the files the page renders.
//
// One source of truth: the certifications list, the education entry, the
// internship period and the intro-call length all live in src/lib/. This
// script reads them and writes src/lib/hamo-facts.generated.ts, so a changed
// fact reaches Hamo's answers on the next build and never has to be retyped.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const certs = read("src/lib/certifications.ts");
const projects = read("src/lib/projects.ts");
const data = read("src/lib/portfolio-data.ts");
const pick = (re, what) => {
  const m = re.exec(data);
  if (!m) throw new Error(`gen-hamo-facts: could not read ${what} from src/lib/portfolio-data.ts`);
  return m[1];
};
// The contact details live in their own module (the phone is used three ways and the forms are built
// there), so they are read from it rather than from portfolio-data.
const contactSrc = read("src/lib/contact.ts");
const pickContact = (re, what) => {
  const m = re.exec(contactSrc);
  if (!m) throw new Error(`gen-hamo-facts: could not read ${what} from src/lib/contact.ts`);
  return m[1];
};

const certTotal = (certs.match(/^    title: "/gm) ?? []).length;
// A specialisation and its five courses are one credential, not six: courses carry a group field.
const certCount = certTotal - (certs.match(/^    group: "/gm) ?? []).length;
const gpa = pick(/gpa: "([^"]+)"/, "gpa");
const period = pick(/period: "([^"]+)"/, "education period");
const [eduStart, eduEnd] = period.split("-").map((v) => v.trim());
const university = pick(/university: "([^"]+)"/, "university");
const universityAr = pick(/universityAr: "([^"]+)"/, "arabic university name");
const callMinutes = pick(/export const CALL_MINUTES = (\d+)/, "call length");
const expPeriod = pick(/export const experience = \{[\s\S]*?period: "([^"]+)"/, "internship period");
const expParts = expPeriod.split(/[–-]/).map((v) => v.trim().replace(/\s*\d{4}$/, ""));
const expStart = expParts[0];
const expEnd = expParts[1] ?? "";
const expYear = (expPeriod.match(/\d{4}/) ?? [""])[0];

const num = (re, what) => {
  const m = re.exec(projects);
  if (!m) throw new Error(`gen-hamo-facts: could not read ${what} from src/lib/projects.ts`);
  return m[1];
};
const tests = num(/"tests": (\d+)/, "ai-office tests");
const skillPlaybooks = num(/"skills": (\d+)/, "ai-office skills");
const demoLength = num(/"demoLength": "([^"]+)"/, "ai-office demo length");
const demoMode = num(/"demoMode": "([^"]+)"/, "ai-office demo mode");

// The current role, notice period and contact details: the page and Hamo read the same entries.
const roleTitle = pick(/export const currentRole = \{[\s\S]*?title: "([^"]+)"/, "current role title");
const roleCompany = pick(/export const currentRole = \{[\s\S]*?company: "([^"]+)"/, "current role company");
const unesc = (v) => v.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const rolePeriod = unesc(pick(/export const currentRole = \{[\s\S]*?period: "([^"]+)"/, "current role period"));
const noticePeriod = pick(/export const NOTICE_PERIOD = "([^"]+)"/, "notice period");
const contactEmail = pickContact(/export const CONTACT_EMAIL = "([^"]+)"/, "contact email");
const contactLinkedIn = pick(/export const contact = \{[\s\S]*?linkedin: "([^"]+)"/, "contact linkedin");
const contactGitHub = pick(/export const contact = \{[\s\S]*?github: "([^"]+)"/, "contact github");
const contactLocation = pick(/export const contact = \{[\s\S]*?location: "([^"]+)"/, "contact location");

// Every project the page renders, one line each, so a project added to projects.ts reaches Hamo.
const arrayAt = (src, marker) => {
  const i = src.indexOf(marker);
  if (i < 0) throw new Error(`gen-hamo-facts: ${marker} not found`);
  const j = src.indexOf("[", src.indexOf("=", i));
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let k = j; k < src.length; k++) {
    const c = src[k];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; continue; }
    if (c === "[") depth++;
    else if (c === "]") { depth--; if (depth === 0) { end = k; break; } }
  }
  return JSON.parse(src.slice(j, end + 1));
};
const projectList = arrayAt(projects, "export const PROJECTS: ProjectData[] =");
const firstSentence = (t, n) => {
  const one = String(t || "").split(/(?<=\.)\s/)[0].replace(/\s+/g, " ").trim();
  return one.length > n ? one.slice(0, n - 1).replace(/[ ,;]$/, "") + "…" : one;
};
const pageSrc = read("src/app/(site)/page.tsx");
const birthYear = pick(/export const BIRTH_YEAR = (\d+)/, "birth year");
const age = new Date().getUTCFullYear() - Number(birthYear);

// Skills and leadership as the page renders them: read from page.tsx so the list
// Hamo quotes is the list a visitor sees, never a copy.
const SKILL_LINES = [];
for (const m of pageSrc.matchAll(/"([^"]+)":\s*\{\s*skills:\s*\[([\s\S]*?)\],\s*icon:/g)) {
  const names = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  if (names.length) SKILL_LINES.push(`${m[1]}: ${names.join(", ")}`);
}
const LEADERSHIP_LINES = [];
{
  const at = pageSrc.indexOf("{/* Leadership */}");
  const seg = at >= 0 ? pageSrc.slice(at, at + 2500) : "";
  for (const m of seg.matchAll(/title: L\('([^']+)'[^)]*\),\s*org: L\('([^']+)'[^)]*\),\s*detail: L\('([^']+)'/g)) {
    LEADERSHIP_LINES.push(`${m[1]}, ${m[2]}: ${m[3]}`);
  }
}
const CERT_LINES = [...certs.matchAll(/title: "([^"]+)",\s*\n\s*issuer: "([^"]+)",\s*\n\s*period: "([^"]+)"/g)]
  .map((m) => `${m[1]} (${m[2]}, ${m[3]})`);

const PROJECT_LINES = projectList.map((p) => `${p.title}: ${firstSentence(p.description, 110)}`);
// The whole project list, one line each, so a question about any project can be
// answered from the block instead of depending on the keyword match in projectLinesFor.
const clip = (t, n) => {
  const one = firstSentence(t, n);
  return one.endsWith("…") ? one.slice(0, -1).replace(/\s+\S*$/, "").replace(/[ ,;]$/, "") + "…" : one;
};
const PROJECT_INDEX = projectList.map((p) => `${p.title} (${clip(p.description, 60)})`).join("; ");

// The newest project gets its own sentence in the base block: it is the one he is
// working on now, and a clipped one-liner cannot say what it does or where it stands.
const newest = projectList.reduce((a, b) => (b.id > a.id ? b : a));
const firstSentences = (t, n) => ((t || "").match(/[^.!?]+[.!?]+/g) ?? [t || ""]).slice(0, n).join(" ").trim();
const NEWEST_TEXT = ` His newest project is ${newest.shortTitle}: ${firstSentence(newest.description, 300)} ${firstSentences(newest.caseStudy?.status ?? "", 3)}`.replace(/\s+/g, " ").replace(/\s+([.,])/g, "$1");

// The repos the page shows live, marked with the build time so Hamo never calls them current.
let REPO_LINES = [];
let REPO_STAMP = "";
try {
  const gh = JSON.parse(read("src/data/github-stats.json"));
  REPO_STAMP = String(gh.fetchedAt || "").slice(0, 10);
  REPO_LINES = (gh.repos || []).slice(0, 12).map((r) => `${r.name}: ${firstSentence(r.description || "", 110)}`);
} catch { /* no stats file yet: the site renders without it too */ }

const NAME_AR = "محمد مصطفي مطاوع";
// The same number the page shows, built from the parts in the contact module rather than retyped here.
const phoneCountry = pickContact(/const COUNTRY = "(\d+)"/, "phone country code");
const phoneNational = pickContact(/const NATIONAL = "(\d+)"/, "phone national number");
const PHONE = `+${phoneCountry} ${phoneNational.slice(0, 3)} ${phoneNational.slice(3, 6)} ${phoneNational.slice(6)}`;
const IBM_COURSES = 13;
const FACTS_TEXT = `Verified facts about Mohamed Mostafa Metawea, generated from this site at build time; where anything else disagrees with this block, this block wins. Current role: ${roleTitle} at ${roleCompany}, ${rolePeriod}. That job is not AI work. Before it: Machine Learning Intern at Cellula Technologies, ${expStart} to ${expEnd} ${expYear}. Education: ${university}, ${eduStart} to June ${eduEnd}, GPA ${gpa}. The site lists ${certCount} credentials across ${certTotal} certificates, where a specialisation counts once and its courses are listed inside it, and ${projectList.length} projects. Notice period: ${noticePeriod}. Contact: ${contactEmail}, ${contactLinkedIn.replace(/^https?:\/\//, "")}, ${contactGitHub.replace(/^https?:\/\//, "")}, based in ${contactLocation}. AI Office: ${tests} automated tests, ${skillPlaybooks} skill playbooks, demo ${demoLength} in ${demoMode} mode. The intro call is ${callMinutes} minutes. His age and birth year are not on the site and are never stated. Based in ${contactLocation}; open to on-site, hybrid or remote roles in Egypt, and for relocation ask him by email. The CV and this site list the same projects and skills. Phone: ${PHONE}. He has not held a production AI role: his paid work is technical support at ${roleCompany}, and before it a two-month machine-learning internship at Cellula Technologies. The IBM AI Engineering Professional Certificate is ${IBM_COURSES} courses. MedAgent: he built it end to end, the ReAct agent, the retrieval layer and the safety checks; it is a research preview, not a product, clinical sign-off and a real-clinic pilot are not done, the safety layer is a deterministic rule floor for anything numeric with a semantic layer on top that catches phrasings the rules miss, and response time is about 10 seconds p50 in-process and 52 seconds on the recorded demo. What he is building right now: AI Office, MedAgent, TryOn Studio and ${newest.shortTitle}.${NEWEST_TEXT} He does not put a salary number in public; for money questions say he would rather discuss it directly and point to the email. If a fact is not here or in the section the question needs, say you do not have it in one short sentence, and only mention the email when the question is about reaching him.`;
// Sections the widget adds only when the question asks for them: the base block stays
// small so a visitor's fifth question in a row does not meet a rate limit.
const PROJECT_INDEX_TEXT = `\n\nAll ${projectList.length} projects on the site: ${PROJECT_INDEX}.`;
const SKILLS_TEXT = `\n\nSkills on the site: ${SKILL_LINES.join("; ")}.`;
const CERTS_TEXT = `\n\nCertifications on the site (${certCount} credentials, ${certTotal} certificates): ${CERT_LINES.join("; ")}.`;
const LEADERSHIP_TEXT = `\n\nLeadership: ${LEADERSHIP_LINES.join("; ")}.`;

const out = `// Generated by scripts/gen-hamo-facts.mjs from src/lib/certifications.ts and
// src/lib/portfolio-data.ts. Do not edit: the build rewrites it, and
// predeploy-check fails when Hamo's answers and these numbers disagree.
export const CERT_COUNT = ${certCount}
export const CERT_TOTAL = ${certTotal}
export const GPA = "${gpa}"
export const EDU_START = "${eduStart}"
export const EDU_END = "${eduEnd}"
export const UNIVERSITY = "${university}"
export const UNIVERSITY_AR = "${universityAr}"
export const CALL_MINUTES = ${callMinutes}
export const EXP_START = "${expStart}"
export const EXP_END = "${expEnd}"
export const TESTS = ${tests}
export const SKILL_PLAYBOOKS = ${skillPlaybooks}
export const DEMO_LENGTH = "${demoLength}"
export const DEMO_MODE = "${demoMode}"
export const FACTS_TEXT = ${JSON.stringify(FACTS_TEXT)}
export const PROJECT_INDEX_TEXT = ${JSON.stringify(PROJECT_INDEX_TEXT)}
export const SKILLS_TEXT = ${JSON.stringify(SKILLS_TEXT)}
export const CERTS_TEXT = ${JSON.stringify(CERTS_TEXT)}
export const LEADERSHIP_TEXT = ${JSON.stringify(LEADERSHIP_TEXT)}
export const SKILL_LINES: string[] = ${JSON.stringify(SKILL_LINES)}
export const CERT_LINES: string[] = ${JSON.stringify(CERT_LINES)}
export const EXP_YEAR = "${expYear}"
export const ROLE_TITLE = ${JSON.stringify(roleTitle)}
export const ROLE_COMPANY = ${JSON.stringify(roleCompany)}
export const ROLE_PERIOD = ${JSON.stringify(rolePeriod)}
export const NOTICE_PERIOD = ${JSON.stringify(noticePeriod)}
export const CONTACT_EMAIL = ${JSON.stringify(contactEmail)}
export const PROJECT_LINES: string[] = ${JSON.stringify(PROJECT_LINES)}
export const REPO_LINES: string[] = ${JSON.stringify(REPO_LINES)}
export const REPO_STAMP = ${JSON.stringify(REPO_STAMP)}
`;
fs.writeFileSync(path.join(root, "src/lib/hamo-facts.generated.ts"), out);
console.log(`gen-hamo-facts: ${projectList.length} projects, ${REPO_LINES.length} repos, role ${roleTitle} at ${roleCompany} (${rolePeriod}), notice ${noticePeriod}; ${certCount} certifications, GPA ${gpa}, ${eduStart}-${eduEnd}, call ${callMinutes} min, internship ${expStart} to ${expEnd} ${expYear}`);
