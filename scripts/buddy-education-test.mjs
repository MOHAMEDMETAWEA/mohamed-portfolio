// Run: node --experimental-strip-types scripts/buddy-education-test.mjs
// Checks that education questions (including "فين درس؟") match the local rule in Buddy.tsx,
// and that Buddy.tsx uses that shared rule instead of its own copy.
import assert from "node:assert/strict";
import fs from "node:fs";
import { EDUCATION_RE, EDUCATION_ASK_RE } from "../src/lib/buddy-education.ts";

const norm = (q) => q.toLowerCase().replace(/[\u061F?!.،]/g, " ").replace(/\s+/g, " ").trim();
const yes = ["فين درس؟", "فين درس", "محمد درس فين؟", "بيدرس ايه", "إيه دراسته؟", "درس ايه", "اتعلم فين", "جامعة ايه", "where did he study", "what is his degree", "education", "GPA?"];
const no = ["شغله ايه", "مهاراته", "عايش فين", "who is mohamed", "تواصل معاه ازاي"];
let n = 0;
for (const q of yes) { assert.ok(EDUCATION_RE.test(norm(q)), `should match: ${q}`); n++; }
for (const q of no) { assert.ok(!EDUCATION_RE.test(norm(q)), `should not match: ${q}`); n++; }
const askYes = ["فين درس؟", "فين درس", "محمد درس فين", "درس فين؟", "اتعلم فين", "وين درس محمد"];
const askNo = ["إيه دراسته؟", "عايش فين", "شغله فين", "ازاي اتواصل معاه", "where did he study", "درس ايه في الجامعة", "ما هو الدرس"];
for (const q of askYes) { assert.ok(EDUCATION_ASK_RE.test(norm(q)), `ask should match: ${q}`); n++; }
for (const q of askNo) { assert.ok(!EDUCATION_ASK_RE.test(norm(q)), `ask should not match: ${q}`); n++; }
const src = fs.readFileSync(new URL("../src/components/buddy/Buddy.tsx", import.meta.url), "utf8");
assert.ok(src.includes("EDUCATION_RE.test(t)"), "Buddy.tsx must use EDUCATION_RE");
assert.ok(!/universit\|gpa\|study\|studied\|school\|دراس\|جامعة/.test(src), "Buddy.tsx must not keep its own education regex");
assert.ok(/ov = guarded \?\? st \?\? eduQ/.test(src) && src.includes("EDUCATION_ASK_RE.test("), "Buddy.tsx must answer the ask locally before the worker call");
n += 3;
console.log(`buddy-education: ${n} checks passed`);
