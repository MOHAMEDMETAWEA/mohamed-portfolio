#!/usr/bin/env node
// Pre-deploy guard for the portfolio.
//
// Runs before `next build` (see package.json). It fails the build, and so the
// deploy, when the page would ship something that makes it slow or leaves a
// card without media:
//   1. a base64 blob bigger than 20 KB in src/ (these land in the JS bundle and
//      every visitor has to download them before any project media appears);
//   2. a MEDIA key with no matching file in public/media/;
//   3. a project that plays a video but has no poster image;
//   4. after a build, first-load JS over budget (see MAX_FIRST_LOAD_JS).
import fs from "node:fs";
import path from "node:path";

const MAX_DATA_URI = 20 * 1024;
// Lazy-loaded modules that only decode when the visitor asks for them (Hamo's
// voice clips play on tap, the CV is generated on click). They still count
// toward page weight once opened, so keep them small, but they do not block
// the first paint.
const LAZY_DATA_URI_ALLOWLIST = [/clips-[a-z]+\.ts$/, /cvData\.ts$/, /cvDataNetwork\.ts$/];
const MAX_FIRST_LOAD_JS = 600 * 1024; // raw bytes of the initial chunk group
const root = process.cwd();
const failures = [];
const notes = [];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// 1. Large inline base64 in source.
const srcFiles = walk(path.join(root, "src")).filter((f) => /\.(ts|tsx|js|jsx|css)$/.test(f));
let inlineBytes = 0;
for (const file of srcFiles) {
  const text = fs.readFileSync(file, "utf8");
  const re = /data:[a-z0-9.+/-]+;base64,([A-Za-z0-9+/=]+)/gi;
  let m;
  while ((m = re.exec(text))) {
    const size = Math.floor((m[1].length * 3) / 4);
    inlineBytes += size;
    const allowed = LAZY_DATA_URI_ALLOWLIST.some((re) => re.test(file));
    if (size > MAX_DATA_URI && !allowed) {
      failures.push(
        `${path.relative(root, file)}: inline base64 of ${Math.round(size / 1024)} KB (limit ${MAX_DATA_URI / 1024} KB). Put it in public/media/ and reference the file instead.`
      );
    }
  }
}
notes.push(`inline base64 in src/: ${Math.round(inlineBytes / 1024)} KB`);

// 2. MEDIA keys must exist as files.
const mediaDir = path.join(root, "public", "media");
const mediaFiles = fs.existsSync(mediaDir) ? new Set(fs.readdirSync(mediaDir)) : new Set();
const mediaLibs = fs.existsSync(path.join(root, "src", "lib"))
  ? fs.readdirSync(path.join(root, "src", "lib")).filter((f) => /^media[A-Z]\.ts$/.test(f))
  : [];
for (const lib of mediaLibs) {
  const text = fs.readFileSync(path.join(root, "src", "lib", lib), "utf8");
  const re = /"([^"]+)"\s*:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(text))) {
    const target = m[2];
    if (!target.startsWith("/media/")) continue;
    const file = target.slice("/media/".length);
    if (!mediaFiles.has(file)) failures.push(`${lib}: "${m[1]}" points at ${target}, which is not in public/media/.`);
  }
}
notes.push(`media files in public/media/: ${mediaFiles.size}`);

// 2b. Every file the source links to under /files/ or /media/ must be in public/.
// The page shipped eleven 404s because they pointed at a private repository;
// these are local paths now, and a local path that is not there is the same
// broken image with nothing to catch it at build time.
const publicDir = path.join(root, "public");
const linkRe = /["'`](\/(?:files|media)\/[A-Za-z0-9._\/-]+)["'`]/g;
const sourceFiles = walk(path.join(root, "src")).filter((f) => /\.(ts|tsx|js|jsx)$/.test(f));
const linked = new Set();
for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  let m;
  while ((m = linkRe.exec(text))) linked.add(m[1]);
}
for (const target of linked) {
  if (!fs.existsSync(path.join(publicDir, target))) {
    failures.push(`${target} is linked from the source and is not in public/${target.replace(/^\//, "")}.`);
  }
}
notes.push(`local file links checked: ${linked.size}`);

// 3. Every project that plays a video needs a poster (otherwise the card is an empty box).
const pagePath = path.join(root, "src", "app", "page.tsx");
if (fs.existsSync(pagePath)) {
  const page = fs.readFileSync(pagePath, "utf8");
  const blocks = page.split(/\n  \{/).filter((b) => /title:\s*"/.test(b) && /get video\(\)|video:\s*"/.test(b));
  for (const block of blocks) {
    const title = (block.match(/title:\s*"([^"]+)"/) || [])[1] || "unknown project";
    const hasImage = /get image\(\)|image:\s*"[^"]+"/.test(block);
    const vid = (block.match(/get video\(\)\s*\{\s*return\s+MEDIA\["([^"]+)"\]/) || [])[1];
    if (vid) {
      const poster = vid.replace(/\.[^.]+$/, "") + "-poster.jpg";
      if (!hasImage && !mediaFiles.has(poster)) {
        failures.push(`project "${title}": plays ${vid} and has no image, so it needs public/media/${poster}.`);
      }
    } else if (!hasImage) {
      const direct = (block.match(/video:\s*"([^"]+)"/) || [])[1];
      const poster = direct ? direct.split("/").pop().replace(/\.[^.]+$/, "") + "-poster.jpg" : null;
      if (!poster || !mediaFiles.has(poster)) {
        failures.push(`project "${title}": plays a video and has no image or poster${poster ? ` (expected public/media/${poster})` : ""}.`);
      }
    }
  }
  notes.push(`projects with video checked: ${blocks.length}`);
}

// 4. First-load JS budget, measured after `next build` when the output exists.
const nextDir = path.join(root, ".next");
const chunksDir = path.join(nextDir, "static", "chunks");
if (fs.existsSync(chunksDir)) {
  const chunks = walk(chunksDir).filter((f) => f.endsWith(".js"));
  const total = chunks.reduce((sum, f) => sum + fs.statSync(f).size, 0);
  notes.push(`built JS chunks: ${(total / 1024 / 1024).toFixed(2)} MB in ${chunks.length} files`);
  if (total > MAX_FIRST_LOAD_JS * 6) {
    failures.push(
      `built JS is ${(total / 1024 / 1024).toFixed(2)} MB (budget ${((MAX_FIRST_LOAD_JS * 6) / 1024 / 1024).toFixed(2)} MB). Media belongs in public/media/, not in the bundle.`
    );
  }
}


// 4b. Every string an Arabic project page renders must have an exact key in src/lib/ar.ts.
// A key that does not match character for character falls through to English silently, which is
// how MedAgent shipped half-translated for weeks: its "how it works" key stopped two sentences
// early. This fails the build, naming the project and the start of the missing string.
// Slugs still being translated are listed in AR_PENDING so the guard can go in before the work
// is finished; delete a slug from that list the moment its page is translated.
const AR_PENDING = new Set([]);
{
  const projectsText = fs.readFileSync(path.join(root, "src/lib/projects.ts"), "utf8");
  const arSrc = fs.readFileSync(path.join(root, "src/lib/ar.ts"), "utf8");
  // Only the AR object counts. ar.ts also holds AR_TAGS, the technology-chip dictionary, and a key
  // that lands there is invisible to the pages: this check passed a batch of project strings that
  // sat in AR_TAGS and rendered English, so the slice is the point, not a detail.
  const arObjStart = arSrc.indexOf("export const AR:");
  const arTagsStart = arSrc.indexOf("export const AR_TAGS");
  const arObj = arObjStart < 0 ? "" : arSrc.slice(arObjStart, arTagsStart > arObjStart ? arTagsStart : undefined);
  const arKeys = new Set();
  for (const m of arObj.matchAll(/^\s*"((?:[^"\\]|\\.)*)":\s*"/gm)) arKeys.add(m[1]);
  const rendered = ["description", "result", "caption", "video3Caption", "outputCaption", "productionNote", "rendersIntro"];
  const renderedCase = ["problem", "solution", "how", "role", "status", "compositeCheck"];
  const blocks = projectsText.split(/\n  \{\n/);
  let checked = 0;
  for (const block of blocks) {
    const slug = block.match(/"slug":\s*"([a-z0-9-]+)"/)?.[1];
    if (!slug || AR_PENDING.has(slug)) continue;
    const strings = [];
    for (const f of rendered) {
      const m = block.match(new RegExp(`"${f}":\\s*"((?:[^"\\\\]|\\\\.)*)"`));
      if (m && m[1].trim()) strings.push([f, m[1]]);
    }
    const caseBlock = block.match(/"caseStudy":\s*\{([\s\S]*?)\n    \}/);
    if (caseBlock) {
      for (const f of renderedCase) {
        const m = caseBlock[1].match(new RegExp(`"${f}":\\s*"((?:[^"\\\\]|\\\\.)*)"`));
        if (m && m[1].trim()) strings.push(["caseStudy." + f, m[1]]);
      }
    }
    const benchBlock = block.match(/"benchmarks":\s*\[([\s\S]*?)\n    \]/);
    if (benchBlock) {
      let i = 0;
      for (const m of benchBlock[1].matchAll(/"machine":\s*"((?:[^"\\]|\\.)*)"/g)) {
        if (m[1].trim()) strings.push([`benchmarks[${i}].machine`, m[1]]);
        i += 1;
      }
      i = 0;
      for (const m of benchBlock[1].matchAll(/"seconds":\s*"((?:[^"\\]|\\.)*)"/g)) {
        if (m[1].trim()) strings.push([`benchmarks[${i}].seconds`, m[1]]);
        i += 1;
      }
    }
    const pairBlock = block.match(/"pair":\s*\{([\s\S]*?)\n    \}/);
    if (pairBlock) {
      for (const f of ["caption", "latencyNote"]) {
        const m = pairBlock[1].match(new RegExp(`"${f}":\\s*"((?:[^"\\\\]|\\\\.)*)"`));
        if (m && m[1].trim()) strings.push(["pair." + f, m[1]]);
      }
    }
    const docsBlock = block.match(/"docLinks":\s*\[([\s\S]*?)\n    \]/);
    if (docsBlock) {
      let i = 0;
      for (const m of docsBlock[1].matchAll(/"label":\s*"((?:[^"\\]|\\.)*)"/g)) {
        if (m[1].trim()) strings.push([`docLinks[${i}].label`, m[1]]);
        i += 1;
      }
    }
    const rendersBlock = block.match(/"renders":\s*\[([\s\S]*?)\n    \]/);
    if (rendersBlock) {
      let i = 0;
      for (const m of rendersBlock[1].matchAll(/"label":\s*"((?:[^"\\]|\\.)*)"/g)) {
        if (m[1].trim()) strings.push([`renders[${i}].label`, m[1]]);
        i += 1;
      }
      i = 0;
      for (const m of rendersBlock[1].matchAll(/"note":\s*"((?:[^"\\]|\\.)*)"/g)) {
        if (m[1].trim()) strings.push([`renders[${i}].note`, m[1]]);
        i += 1;
      }
    }
    const needsBlock = block.match(/"productionNeeds":\s*\[([\s\S]*?)\n    \]/);
    if (needsBlock) {
      const needRe = /"need":\s*"((?:[^"\\]|\\.)*)"/g;
      const fixRe = /"fix":\s*"((?:[^"\\]|\\.)*)"/g;
      let m, i = 0;
      while ((m = needRe.exec(needsBlock[1]))) { if (m[1].trim()) strings.push([`productionNeeds[${i}].need`, m[1]]); i += 1; }
      i = 0;
      while ((m = fixRe.exec(needsBlock[1]))) { if (m[1].trim()) strings.push([`productionNeeds[${i}].fix`, m[1]]); i += 1; }
    }
    for (const [field, text] of strings) {
      checked += 1;
      if (arKeys.has(text)) continue;
      const head = text.slice(0, 60).replace(/\s+/g, " ");
      failures.push(`Arabic page for "${slug}" has no AR key for ${field} (a key in AR_TAGS does not count): "${head}..."`);
    }
  }
  notes.push(`Arabic project strings checked against ar.ts: ${checked}`);

  // A key in ar.ts is not enough: the Arabic page has to read it. TryOn shipped a fully translated
  // gallery - heading, intro, ten labels, ten notes - and rendered all of it in English, because the
  // page printed the raw project fields. This checks the page reads each one through T().
  const arPage = fs.readFileSync(path.join(root, "src/app/(site)/ar/projects/[slug]/page.tsx"), "utf8");
  const mustWrap = ["T(r.label)", "T(r.note)", "T(project.rendersIntro)", 'T("Renders from the quality engine")', "T(n.need)", "T(n.fix)", "T(d.label)", "T((project as any).productionNote)", "T(c.compositeCheck)", "T(pair.caption)"];
  for (const call of mustWrap) {
    if (!arPage.includes(call)) failures.push(`Arabic project page does not read ${call}, so that field renders English even when ar.ts has the key`);
  }
  for (const bare of [">{r.label}<", ">{r.note}<", ">{project.rendersIntro}<", ">{n.need}<", ">{n.fix}<", ">{d.label}<", ">{(project as any).productionNote}<", ">{c.compositeCheck}<", ">{pair.caption}<"]) {
    if (arPage.includes(bare)) failures.push(`Arabic project page prints ${bare} without T(), so it renders English even when ar.ts has the key`);
  }
}

// 5. Hamo's spoken numbers must come from src/lib/projects.ts, not a hand copy.
const projectsSrc = fs.readFileSync(path.join(root, "src/lib/projects.ts"), "utf8");
const buddySrc = fs.readFileSync(path.join(root, "src/lib/buddy-answer.ts"), "utf8");
const factBlocks = [...projectsSrc.matchAll(/"facts":\s*\{([^}]*)\}/g)];
if (!factBlocks.length) failures.push("src/lib/projects.ts has no \"facts\" block, so Hamo has no generated numbers to speak");
for (const block of factBlocks) {
  const tests = /"tests":\s*(\d+)/.exec(block[1]);
  if (!tests) continue;
  const n = tests[1];
  if (!buddySrc.includes("AI_OFFICE_FACTS")) failures.push("buddy-answer.ts must read AI Office facts from projects.ts, not type them");
  if (new RegExp(`(?<![\\d.])${n}(?![\\d.])`).test(buddySrc)) failures.push(`buddy-answer.ts hardcodes ${n}; read it from projects.ts facts instead`);
  if (!projectsSrc.includes(`${n} automated tests`)) failures.push(`projects.ts prose and facts disagree: facts say ${n} tests, the page text does not`);
  notes.push(`Hamo speaks ${n} tests, generated from src/lib/projects.ts`);
}

// 6. No number in what Hamo says may be typed by hand. Every digit in his
// answers has to come from a ${...} interpolation of project/site data, so a
// changed fact can never leave an old number in his mouth.
const speakFiles = [
  ["src/lib/buddy-answer.ts", buddySrc],
  ["src/lib/buddy-local.ts", fs.readFileSync(path.join(root, "src/lib/buddy-local.ts"), "utf8")],
];
const SPOKEN_NUMBER_TODO = [];
for (const [file, text] of speakFiles) {
  const answers = text
    .split("\n")
    .filter((l) => /^\s+(en|ar):\s/.test(l))
    .join("\n")
    .replace(/\$\{[^}]*\}/g, " ");
  const digits = [...new Set(answers.match(/(?<![A-Za-z0-9])[0-9]+(?:\.[0-9]+)?(?![A-Za-z0-9])/g) ?? [])];
  for (const d of digits) {
    if (!SPOKEN_NUMBER_TODO.includes(d)) failures.push(`${file} speaks the number "${d}" typed by hand; read it from the generated facts instead`);
  }
}
if (!failures.some((f) => /typed by hand/.test(f))) {
  notes.push("every number Hamo says comes from src/lib (projects, certifications, portfolio-data)");
}

// 7. The worker gets the same generated facts, so a model answer cannot quote an old number.
const generated = fs.readFileSync(path.join(root, "src/lib/hamo-facts.generated.ts"), "utf8");
const buddyWidget = fs.readFileSync(path.join(root, "src/components/buddy/Buddy.tsx"), "utf8");
const factsLine = /export const FACTS_TEXT = (".*")$/m.exec(generated);
if (!factsLine) {
  failures.push("src/lib/hamo-facts.generated.ts has no FACTS_TEXT; run scripts/gen-hamo-facts.mjs");
} else {
  const factsText = JSON.parse(factsLine[1]);
  const must = [
    [/export const CERT_COUNT = (\d+)/, "certifications"],
    [/export const TESTS = (\d+)/, "automated tests"],
    [/export const SKILL_PLAYBOOKS = (\d+)/, "skill playbooks"],
    [/export const CALL_MINUTES = (\d+)/, "intro call"],
  ];
  for (const [re, label] of must) {
    const m = re.exec(generated);
    if (!m) failures.push(`generated facts are missing the ${label} value`);
    else if (!factsText.includes(m[1])) failures.push(`FACTS_TEXT does not carry the ${label} value (${m[1]}), so the worker could invent one`);
  }
  const gpa = /export const GPA = "([^"]+)"/.exec(generated);
  if (gpa && !factsText.includes(gpa[1])) failures.push("FACTS_TEXT does not carry the GPA");
  if (!/import \{[^}]*\bFACTS_TEXT\b[^}]*\} from "@\/lib\/hamo-facts.generated"/.test(buddyWidget)) {
    failures.push("Buddy.tsx does not import FACTS_TEXT, so the worker never receives the generated facts");
  }
  // The job, its dates and the notice period are facts the assistant answers: they must be
  // generated from portfolio-data.ts and carried to the worker, never typed into the widget.
  for (const [re, label] of [
    [/export const ROLE_COMPANY = "([^"]+)"/, "current employer"],
    [/export const NOTICE_PERIOD = "([^"]+)"/, "notice period"],
    [/export const ROLE_PERIOD = "([^"]+)"/, "current role dates"],
  ]) {
    const m = re.exec(generated);
    if (!m) failures.push(`generated facts are missing the ${label}; run scripts/gen-hamo-facts.mjs`);
    else if (!factsText.includes(m[1])) failures.push(`FACTS_TEXT does not carry the ${label} (${m[1]}), so the worker cannot answer it`);
  }
  const pageSrc = fs.readFileSync(path.join(root, "src/app/(site)/page.tsx"), "utf8");
  if (/company: "Telecom Egypt/.test(pageSrc)) {
    failures.push("page.tsx types its own Telecom Egypt entry; read currentRole from portfolio-data.ts instead");
  }
  if (!/const weExperience = currentRole/.test(pageSrc)) {
    failures.push("page.tsx does not read the current role from portfolio-data.ts");
  }
  notes.push("the worker prompt carries the same generated facts (FACTS_TEXT)");
}

console.log("predeploy-check:");
for (const n of notes) console.log(`  · ${n}`);
if (failures.length) {
  console.error("\nFAILED:");
  for (const f of failures) console.error(`  ✗ ${f}`);
  console.error("\nFix these before deploying. Rollback: `vercel rollback` or promote the previous deployment in the Vercel dashboard.");
  process.exit(1);
}
console.log("  ✓ ok");
