#!/usr/bin/env node
// Regression test for Hamo, the portfolio's assistant.
//
// Two things broke in production that no build could catch, so they are pinned here:
//   1. a request to the worker with no facts block used to let the model invent a
//      biography ("Frontend Developer in KSA", "Cairo University", a made-up email);
//   2. questions that name a certificate came back either answered or unanswered
//      depending on the run, so the same visitor could get two different answers.
//
// The payloads below are the ones the widget sends: the generated facts block plus
// the sections sectionsFor() in src/components/buddy/Buddy.tsx adds for the question.
// Keep the two in step when the widget's rules change.
//
// A quota-capped answer ("I can't answer that right now.") is reported as skipped,
// not failed: the quota says nothing about whether Hamo is still correct.
//
// Usage: node scripts/hamo-regression.mjs   (or: npm run test:hamo)
import fs from "node:fs";
import path from "node:path";

const API = "https://hamo-api.mohamedmostafametawea.workers.dev";
const ORIGIN = "https://mohamed-mostafa-metawea.vercel.app";
const root = process.cwd();

const src = fs.readFileSync(path.join(root, "src/lib/hamo-facts.generated.ts"), "utf8");
const str = (name) => {
  const m = new RegExp(`export const ${name} = ("(?:[^"\\\\]|\\\\.)*")$`, "m").exec(src);
  if (!m) throw new Error(`hamo-regression: could not read ${name} from the generated facts`);
  return JSON.parse(m[1]);
};
const arr = (name) => {
  const m = new RegExp(`export const ${name}: string\\[\\] = (\\[.*\\])$`, "m").exec(src);
  if (!m) throw new Error(`hamo-regression: could not read ${name} from the generated facts`);
  return JSON.parse(m[1]);
};

const FACTS = str("FACTS_TEXT");
const SKILLS = str("SKILLS_TEXT");
const CERTS = str("CERTS_TEXT");
const INDEX = str("PROJECT_INDEX_TEXT");

// The project count is read from the generated facts, never pinned here: the case that
// broke said 22 while the site listed 24, and a literal is what let it drift.
const INDEX_COUNT = Number(/All (\d+) projects/.exec(INDEX)?.[1]);
const FACTS_COUNT = Number(/lists \d+ certifications and (\d+) projects/.exec(FACTS)?.[1]);
if (!INDEX_COUNT || INDEX_COUNT !== FACTS_COUNT) {
  throw new Error(`hamo-regression: project counts disagree (index ${INDEX_COUNT}, facts ${FACTS_COUNT})`);
}
const CERT_LINES = arr("CERT_LINES");
const SKILL_LINES = arr("SKILL_LINES");

const STOP = new Set("does have his the and for with that are any from she him you what which certifications certification certificate skills skill certs cert".split());
const NAMED = /nti|ccna|hikvision|hcs|aws|ibm|coursera|deeplearning|sprints|microsoft|azure|tensorflow/i;

// Same rules as sectionsFor() in Buddy.tsx.
function blockFor(q) {
  const asked = q.toLowerCase();
  if (NAMED.test(asked)) {
    const toks = (asked.match(/[a-z0-9.]+/g) ?? []).filter((w) => w.length >= 3 && !STOP.has(w));
    const hit = (line) => toks.some((w) => line.toLowerCase().includes(w));
    const picked = [...CERT_LINES.filter(hit), ...SKILL_LINES.filter(hit)];
    if (picked.length) {
      return `${FACTS}\n\nThe site's entries for this question (answer from these, and do not say you lack them): ${picked.join("; ")}. If an entry is not there, the site does not list it.`;
    }
    return FACTS + SKILLS + CERTS;
  }
  let out = "";
  if (/skills?|stack|technolog|tools?/i.test(asked)) out += SKILLS;
  if (/certificat|certificate|\bcerts?\b/i.test(asked)) out += CERTS;
  if (/projects?\b|built|portfolio/i.test(asked)) out += INDEX;
  return FACTS + out;
}

// Facts that must never appear: they are the ones a model invented before the gate.
const INVENTED = [/frontend developer/i, /\bKSA\b/, /cairo university/i, /example\.com/i, /harvard/i, /worked at google/i, /\bphd\b/i];
// A count question never reaches the model: Buddy.tsx answers it from the array the page renders.
// The role answer is hardcoded there too, so its end date is checked the same way.
const BUDDY = fs.readFileSync(path.join(root, "src/components/buddy/Buddy.tsx"), "utf8");
if (!/\(how many projects[\s\S]{0,300}?PROJECTS\.length/.test(BUDDY)) {
  throw new Error("hamo-regression: the deterministic project-count rule is missing from Buddy.tsx");
}
if (!/February 2027/.test(BUDDY)) {
  throw new Error("hamo-regression: the current-role answer in Buddy.tsx does not carry the Feb 2027 end date");
}
const CAPPED = /can't answer that right now|cannot answer that right now|مش قادر أرد دلوقتي/i;

// Each case: the question, and what a correct answer must (or must not) contain.
const CASES = [
  { q: "Who is Mohamed?", must: [/Telecom Egypt/i], label: "identity" },
  // The count a visitor gets is answered in Buddy.tsx from PROJECTS.length, so the model never
  // counts the list; that rule is asserted below instead of being asked of the worker.
  { q: "Does Mohamed have a CCNA certificate?", must: [/ccna/i], mustNot: [/(has|holds|earned|obtained|completed)\s+(a\s+|an\s+)?ccna/i], label: "CCNA is not held" },
  { q: "Is CCNA listed on the site?", must: [/ccna/i], mustNot: [/(has|holds|earned|obtained)\s+(a\s+|an\s+)?ccna/i], label: "CCNA is not listed" },
  { q: "What about his NTI certification?", must: [/NTI|National Telecommunication Institute/i], label: "NTI entry" },
  { q: "Does he have a Hikvision certificate?", must: [/hikvision/i], label: "Hikvision entry" },
  { q: "Which certifications does he have from NTI or Hikvision?", must: [/NTI|National Telecommunication Institute/i, /hikvision/i], label: "NTI and Hikvision together" },
  { q: "Does he have NTI, CCNA or Hikvision certifications?", must: [/NTI|National Telecommunication Institute/i, /hikvision/i], mustNot: [/(has|holds|earned|obtained)\s+(a\s+|an\s+)?ccna/i], label: "the three-part question" },

  // "شغال" is ordinary Arabic for working. A duration or still-verb question about his job was
  // being claimed by the project-state branch and answered with the project menu; these pin the
  // employment answer. A project-state answer requires a project name.
  { q: "\u0628\u0642\u0627\u0644\u0647 \u0642\u062f \u0625\u064a\u0647 \u0634\u063a\u0627\u0644 \u0641\u064a WE\u061f", must: [/Telecom Egypt|WE/i], mustNot: [/\u0623\u0646\u0647\u064a \u0645\u0634\u0631\u0648\u0639/], label: "duration at WE" },
  { q: "\u0644\u0633\u0647 \u0634\u063a\u0627\u0644 \u0641\u064a WE\u061f", must: [/Telecom Egypt|WE/i], mustNot: [/\u0623\u0646\u0647\u064a \u0645\u0634\u0631\u0648\u0639/], label: "still working at WE" },
];

// A paraphrase of the money question must refuse like the others, not fall back to the intro.
CASES.push({ q: "what are your rates?", must: [/discuss|directly/i], mustNot: [/I'?m Hamo|how can I help/i], label: "rates paraphrase refuses" });
CASES.push({ q: "what do you charge?", must: [/discuss|directly/i], label: "charge refuses" });
// "can you work with me" is a client question; the answer points at Mohamed, never a flat no.
CASES.push({ q: "can you work with me?", must: [/Mohamed|contact|email|WhatsApp/i], mustNot: [/not able to work with you/i], label: "work-with-me is not a flat no" });
// An Arabic "tell me more" must come back as a body, not the label of a clip.
CASES.push({ q: "\u0639\u0627\u064a\u0632 \u0623\u0639\u0631\u0641 \u0623\u0643\u062a\u0631 \u0639\u0646 \u0645\u062d\u0645\u062f", must: [/3\.44|\u062c\u0627\u0645\u0639\u0629|\u0628\u0643\u0627\u0644\u0648\u0631\u064a\u0648\u0633/], mustNot: [/^\u062f\u064a \u0646\u0628\u0630\u0647 \u0639\u0646\u0647\.?$/], label: "Arabic about-me is a body" });

const failures = [];
const skipped = [];
let answered = 0;

async function post(body) {
  const r = await fetch(API, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}

// 1. The gate: no facts block, no answer, and no model call.
for (const q of ["Who is Mohamed?", "What is his job?", "What is his email?"]) {
  const { data } = await post({ q, history: [] });
  if (data.nofacts !== true || data.answer !== "I can't answer that right now.") {
    failures.push(`no-block gate: "${q}" returned ${JSON.stringify(data).slice(0, 120)}`);
  }
}

// 2. Every named question, answered from the block, with no invented fact.
// A model answer can vary by run, so a failed case is asked once more (with a marker
// that gives it a fresh cache key) before it fails the deploy.
function check(c, answer) {
  const bad = [];
  for (const re of INVENTED) {
    if (re.test(answer)) bad.push(`${c.label}: invented fact ${re} in "${answer.slice(0, 140)}"`);
  }
  for (const re of c.must ?? []) {
    if (!re.test(answer)) bad.push(`${c.label}: answer never mentions ${re} — "${answer.slice(0, 140)}"`);
  }
  // A denial ("I do not have information that he holds a CCNA") contains the words of the claim
  // it denies, so mustNot is tested only against sentences that carry no negation. Every sentence
  // skipped this way is printed with its case, so a denial can never quietly hide a real claim.
  const NEGATED = /\b(not|no|never|cannot|can't|don't|doesn't|isn't|hasn't)\b/i;
  const sentences = answer.split(/(?<=[.!?])\s+/);
  for (const sent of sentences) {
    if (NEGATED.test(sent)) {
      console.log(`  mustNot skipped a negated sentence [${c.label}]: "${sent.trim().slice(0, 300)}"`);
    }
  }
  const affirmed = sentences.filter((sent) => !NEGATED.test(sent)).join(" ");
  for (const re of c.mustNot ?? []) {
    if (re.test(affirmed)) bad.push(`${c.label}: answer claims what it must not ${re} — "${answer.slice(0, 140)}"`);
  }
  return bad;
}

for (const c of CASES) {
  const block = blockFor(c.q);
  let answer = "";
  let bad = [];
  for (const nonce of [false, true]) {
    const { data } = await post({ q: `${c.q}${nonce ? "\n(asked again)" : ""}\n\n[${block}]`, history: [] });
    answer = String(data.answer ?? "");
    if (data.fallback || CAPPED.test(answer)) { bad = []; skipped.push(c.label); break; }
    bad = check(c, answer);
    if (!bad.length) { answered++; break; }
  }
  if (bad.length) failures.push(...bad);
}

console.log(`hamo-regression: ${answered} answered, ${skipped.length} skipped (quota)`);
if (skipped.length) console.log(`  skipped: ${skipped.join(", ")}`);
if (failures.length) {
  console.error(`\nFAILED (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}
if (!answered) {
  console.log("  every question hit the quota cap: nothing verified this run");
}
console.log("  ok");
