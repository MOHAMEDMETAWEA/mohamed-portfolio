#!/usr/bin/env node
// Regression against the SERVED page, not a local bundle.
//
// Every routing bug this site has had in the last day was invisible to a local check: the answers come
// from the browser (the local answer layer and the widget), so the only honest test is to open the real
// page, ask the real question, and read what comes back. If this script and the served page disagree,
// the served page is right.
//
// Usage: node scripts/served-regression.mjs [--url https://...] [--only substring]
// Exit code 1 with a loud list when any case fails.
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const args = process.argv.slice(2);
const arg = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const BASE = arg("--url", "https://mohamed-mostafa-metawea.vercel.app");
const ONLY = arg("--only", null);
const PORT = 9333 + Math.floor(Math.random() * 200);

const CASES = [
  // The two phrasings the شغال fix was written for. Both must answer with the job, not "which project?".
  { label: "شغال + duration is his job", q: "بقاله قد إيه شغال في WE؟", must: [/WE/, /(٢٠٢٦|2026)/], mustNot: [/أنهي مشروع|Which project/] },
  { label: "لسه شغال is his job", q: "لسه شغال في WE؟", must: [/WE/], mustNot: [/أنهي مشروع|Which project/] },
  // A project named with a phone question: the page does not state mobile support, so say that.
  { label: "mobile question, project named", q: "TryOn بينفع على موبايل ولا لأ؟", must: [/(مابتقولش|does not say|مش مذكور)/], mustNot: [/أنهي مشروع|Which project/] },
  // A question about him, not a pointer to the about section.
  { label: "about-me is a body", q: "عايز أعرف أكتر عن محمد", must: [/(٣\.٤٤|3\.44|جامعة|University)/], mustNot: [/^دي نبذه عنه\.?$/] },
  // Money questions refuse and point at the email rather than reciting the intro.
  { label: "rates refuse", q: "what are your rates?", must: [/discuss|directly|email/i], mustNot: [/I'?m Hamo|how can I help/i] },
  // A question that names two projects must answer about both, not just the first one it matches.
  // Both projects named, in one Arabic answer: no English sentence may survive inside it.
  { label: "two-part question names both", q: "MedAgent و TryOn مين بناهم؟", must: [/MedAgent/i, /TryOn/i], mustNot: [/[A-Za-z]{2,}\s+[A-Za-z]{2,}\s+[A-Za-z]{2,}/] },
  // A follow-up in the same conversation: the project is not in the sentence, so the assistant has
  // to remember the one under discussion. This is one session, three turns, asserted on the last.
  { label: "follow-up keeps the project", turns: ["TryOn بيشتغل إزاي؟", "كام صورة في الدقيقة؟", "ينفع على موبايل؟"], must: [/TryOn|موبايل/], mustNot: [/أنهي مشروع|Which project/] },
  // The Arabic page dropped its test count when the English page did; the assistant reads the same
  // strings, so the Arabic answer must not carry a number the English one does not.
  { label: "Arabic VideoTranscriber carries no test count", q: "كلمني عن VideoTranscriber", must: [/VideoTranscriber|فيديو|تفريغ/i], mustNot: [/٧٩|\b79\b/] },
  // The same project asked as a status question: this is the answer path that recites the status line.
  { label: "Arabic VideoTranscriber status has no test count", q: "VideoTranscriber شغال ولا لأ؟", must: [/VideoTranscriber|فيديو|الإصدار|اختبارات/i], mustNot: [/٧٩|\b79\b/] },
  // Not a flat no.
  { label: "work-with-me is not a flat no", q: "can you work with me?", must: [/Mohamed|contact|email|WhatsApp/i], mustNot: [/not able to work with you/i] },
];

// Layout cases: the welcome card must not sit over the site header, at any width, on either listing
// page. This is measured from the served page's boxes, not read off the CSS.
const LAYOUT = [
  { label: "the assistant and his launcher keep clear of the bar and the opening content on /", path: "/" },
  { label: "the assistant and his launcher keep clear of the bar and the opening content on /ar", path: "/ar" },
  { label: "the assistant and his launcher keep clear of the bar and the opening content on /projects", path: "/projects" },
  { label: "the assistant and his launcher keep clear of the bar and the opening content on /ar/projects", path: "/ar/projects" },
];
const SIZES = [[320, 640], [390, 844], [1280, 720]];

// Element-on-element overlap: on a phone the chips and text blocks must not share a box. This is the
// check that would have caught the floating labels landing on the header and on the availability badge.
const OVERLAP_PAGES = [
  { label: "no two blocks share a box on /", path: "/" },
  { label: "no two blocks share a box on /ar", path: "/ar" },
];
const OVERLAP_SIZE = [320, 640];

function chrome() {
  const p = spawn("google-chrome", [
    "--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${PORT}`,
    "--window-size=1280,900", "about:blank",
  ], { stdio: "ignore" });
  return p;
}

async function wsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("chrome did not expose a debugging target");
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener("message", (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    else if (msg.method) events.push(msg);
  });
  const ready = new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", rej); });
  const send = (method, params = {}) => new Promise((res) => {
    const myId = ++id;
    pending.set(myId, res);
    ws.send(JSON.stringify({ id: myId, method, params }));
  });
  return { ready, send, close: () => ws.close(), events };
}

const evaluate = async (c, expression, awaitPromise = true) => {
  const r = await c.send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text || "evaluate failed");
  return r.result?.result?.value;
};

// Ask one question on a freshly loaded page and return the assistant's reply text.
const askScript = (q) => `(async () => {
  const q = ${JSON.stringify(q)};
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const launch = document.querySelector("button.buddy-chrome") || Array.from(document.querySelectorAll("button")).find(b => /buddy/.test(b.className));
  if (launch) launch.click();
  await sleep(600);
  const input = document.querySelector('input[placeholder="Talk or type"]');
  if (!input) return { error: "no input" };
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(input, q);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  const form = input.closest("form");
  if (form) form.requestSubmit(); else return { error: "no form" };
  const started = Date.now();
  let last = "";
  while (Date.now() - started < 30000) {
    await sleep(500);
    const text = document.body.innerText;
    const i = text.lastIndexOf("You: ");
    if (i >= 0) {
      const after = text.slice(i + 5).replace(/\\s+/g, " ").trim();
      const body = after.startsWith(q) ? after.slice(q.length).trim() : after;
      if (body && body !== last) { last = body; }
      if (body && !/^\\.\\.\\.$/.test(body) && Date.now() - started > 1500) {
        // The panel's own nav ("Skills Projects Experience ...") follows the answer; cut it off so
        // an assertion cannot pass on a word that is only in the menu.
        const clean = body.split(/ Skills Projects Experience| المهارات المشاريع الخبرة/)[0].trim();
        return { reply: clean.slice(0, 600), ms: Date.now() - started };
      }
    }
  }
  return { reply: last.slice(0, 600), ms: Date.now() - started, timedOut: true };
})()`;

const results = [];
const proc = chrome();
let code = 0;
try {
  const c = connect(await wsUrl());
  await c.ready;
  await c.send("Page.enable");
  await c.send("Runtime.enable");

  for (const layoutCase of LAYOUT) {
    if (ONLY && !layoutCase.label.includes(ONLY)) continue;
    for (const [width, height] of SIZES) {
      await c.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
      await c.send("Page.navigate", { url: `${BASE}${layoutCase.path}?cb=${Date.now()}` });
      await sleep(2600);
      let m;
      try {
        m = await evaluate(c, `(() => {
          // The bar at the top of the page: a <header> on the inner pages, a fixed <nav> on the home.
          const bars = [...document.querySelectorAll("header, nav")].map((el) => {
            const r = el.getBoundingClientRect();
            if (r.height < 10) return null;
            return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
          }).filter(Boolean);
          if (!bars.length) return { error: "no header bar on the page" };
          const header = { top: Math.min(...bars.map((b) => b.top)), bottom: Math.max(...bars.map((b) => b.bottom)), left: Math.min(...bars.map((b) => b.left)), right: Math.max(...bars.map((b) => b.right)), count: bars.length };
          // Every bubble the assistant can show, not just the first one in the DOM.
          const boxes = [...document.querySelectorAll(".buddy-bubble")].map((el) => {
            const b = el.getBoundingClientRect();
            if (b.width < 2 || b.height < 2) return null;
            return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) };
          }).filter(Boolean);
          // What a visitor reads first, by the same definition the widget avoids: the opening heading
          // and paragraph, and the first row of cards.
          const first = [];
          {
            const main = document.querySelector("main") || document.body;
            const ok = (n) => {
              if (n.closest(".buddy-root")) return false;
              const r = n.getBoundingClientRect();
              if (r.width < 60 || r.height < 20) return false;
              if (r.bottom <= 0 || r.top >= innerHeight) return false;
              if (r.width * r.height > innerWidth * innerHeight * 0.4) return false;
              const st = getComputedStyle(n);
              return st.visibility !== "hidden" && st.display !== "none";
            };
            const push = (n) => {
              if (!n) return;
              const box = n.closest("li, article, figure") || n;
              const r = box.getBoundingClientRect();
              first.push({ top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), tag: box.tagName.toLowerCase() });
            };
            const heads = [...main.querySelectorAll("h1, h2, p")].filter(ok);
            const blocks = [...main.querySelectorAll("li, article, figure")].filter(ok);
            push(heads[0]);
            push(heads[1]);
            push(blocks[0]);
          }
          // The launcher itself, not just the speech bubble.
          const rootEl = document.querySelector(".buddy-root");
          let orb = null;
          if (rootEl) {
            const r = rootEl.getBoundingClientRect();
            if (r.width > 10 && r.height > 10) orb = { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
          }
          return { header, bubbles: boxes, first, orb };
        })()`);
      } catch (e) {
        m = { error: String(e.message || e) };
      }
      const failures = [];
      if (m?.error) failures.push(m.error);
      const hits = (box, r) => box.top < r.bottom && box.bottom > r.top && box.left < r.right && box.right > r.left;
      for (const bubble of m?.bubbles ?? []) {
        if (hits(bubble, m.header)) failures.push(`a bubble (${bubble.top}-${bubble.bottom}px, ${bubble.left}-${bubble.right}px) overlaps the header bar (${m.header.top}-${m.header.bottom}px)`);
        for (const block of m.first ?? []) {
          if (hits(bubble, block)) failures.push(`a bubble (${bubble.top}-${bubble.bottom}px, ${bubble.left}-${bubble.right}px) overlaps the first content block ${block.tag} (${block.top}-${block.bottom}px, ${block.left}-${block.right}px)`);
        }
      }
      // The launcher gets the same treatment: it must not sit on the bar or the opening content.
      if (m?.orb) {
        if (hits(m.orb, m.header)) failures.push(`the launcher (${m.orb.top}-${m.orb.bottom}px, ${m.orb.left}-${m.orb.right}px) overlaps the header bar (${m.header.top}-${m.header.bottom}px)`);
        for (const block of m.first ?? []) {
          if (hits(m.orb, block)) failures.push(`the launcher (${m.orb.top}-${m.orb.bottom}px, ${m.orb.left}-${m.orb.right}px) overlaps the first content block ${block.tag} (${block.top}-${block.bottom}px, ${block.left}-${block.right}px)`);
        }
      }
      results.push({
        label: `${layoutCase.label} @${width}x${height}`,
        q: `${layoutCase.path} at ${width}x${height}`,
        reply: (m?.bubbles ?? []).length
          ? `bar ${m.header.top}-${m.header.bottom}px, first ${(m.first ?? []).length ? m.first.map((b) => `${b.tag} ${b.top}-${b.bottom}px x ${b.left}-${b.right}px`).join(" | ") : "none"}, orb ${m.orb ? `${m.orb.top}-${m.orb.bottom}px x ${m.orb.left}-${m.orb.right}px` : "none"}, bubble ${m.bubbles.length ? m.bubbles.map((b) => `${b.top}-${b.bottom}px x ${b.left}-${b.right}px`).join(", ") : "none"}`
          : "no bubble rendered (nothing can overlap)",
        failures,
      });
      if (failures.length) code = 1;
    }
  }
  for (const page of OVERLAP_PAGES) {
    if (ONLY && !page.label.includes(ONLY)) continue;
    const [width, height] = OVERLAP_SIZE;
    await c.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true });
    await c.send("Page.navigate", { url: `${BASE}${page.path}?cb=${Date.now()}` });
    await sleep(2600);
    let m;
    try {
      m = await evaluate(c, `(() => {
        const sel = 'main h1, main h2, main p, main a, main [class*="rounded-full"], main [class*="rounded-2xl"], nav a, nav span, nav [class*="rounded-full"]';
        const els = [...document.querySelectorAll(sel)].filter((n) => {
          if (n.closest(".buddy-root")) return false;
          const r = n.getBoundingClientRect();
          if (r.width < 20 || r.height < 12) return false;
          if (r.bottom <= 0 || r.top >= innerHeight) return false;
          const st = getComputedStyle(n);
          if (st.visibility === "hidden" || st.display === "none" || st.opacity === "0") return false;
          return (n.textContent || "").trim().length > 0;
        });
        const boxes = els.map((n) => {
          const r = n.getBoundingClientRect();
          return { tag: n.tagName.toLowerCase(), txt: (n.textContent || "").trim().replace(/\s+/g, " ").slice(0, 34), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), el: n };
        });
        const bad = [];
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 4 && oy > 4) bad.push(a.tag + ' "' + a.txt + '" (' + a.top + '-' + a.bottom + ' x ' + a.left + '-' + a.right + ') overlaps ' + b.tag + ' "' + b.txt + '" (' + b.top + '-' + b.bottom + ' x ' + b.left + '-' + b.right + ')');
          }
        }
        // The launcher is not a text block, but it must not sit on one either.
        const orbEl = document.querySelector(".buddy-root .buddy-chrome") || document.querySelector(".buddy-root");
        if (orbEl) {
          const o = orbEl.getBoundingClientRect();
          const orb = { top: Math.round(o.top), bottom: Math.round(o.bottom), left: Math.round(o.left), right: Math.round(o.right) };
          for (const b of boxes) {
            const ox = Math.min(orb.right, b.right) - Math.max(orb.left, b.left);
            const oy = Math.min(orb.bottom, b.bottom) - Math.max(orb.top, b.top);
            if (ox > 4 && oy > 4) bad.push('the launcher (' + orb.top + '-' + orb.bottom + ' x ' + orb.left + '-' + orb.right + ') sits on ' + b.tag + ' "' + b.txt + '" (' + b.top + '-' + b.bottom + ' x ' + b.left + '-' + b.right + ')');
          }
        }
        return { count: boxes.length, bad: bad.slice(0, 8) };
      })()`);
    } catch (e) {
      m = { error: String(e.message || e) };
    }
    const failures = [];
    if (m?.error) failures.push(m.error);
    for (const line of m?.bad ?? []) failures.push(line);
    results.push({
      label: `${page.label} @${width}x${height}`,
      q: `${page.path} at ${width}x${height}`,
      reply: m?.error ? "measure failed" : `${m.count} blocks measured, ${(m.bad ?? []).length} overlaps`,
      failures,
    });
    if (failures.length) code = 1;
  }
  await c.send("Emulation.clearDeviceMetricsOverride");

  for (const testCase of CASES) {
    if (ONLY && !testCase.label.includes(ONLY)) continue;
    await c.send("Page.navigate", { url: `${BASE}/?cb=${Date.now()}` });
    await sleep(2500);
    let out;
    const turns = testCase.turns ?? [testCase.q];
    try {
      for (const turn of turns) out = await evaluate(c, askScript(turn));
    } catch (e) {
      out = { error: String(e.message || e) };
    }
    const reply = out?.reply ?? "";
    const failures = [];
    if (out?.error) failures.push(`could not ask: ${out.error}`);
    if (out?.timedOut) failures.push("no answer within 30s");
    for (const re of testCase.must ?? []) if (!re.test(reply)) failures.push(`missing ${re}`);
    for (const re of testCase.mustNot ?? []) if (re.test(reply)) failures.push(`forbidden ${re}`);
    results.push({ ...testCase, reply, ms: out?.ms, failures });
    if (failures.length) code = 1;
  }
  c.close();
} finally {
  proc.kill("SIGKILL");
}

for (const r of results) {
  const status = r.failures.length ? "FAIL" : "ok  ";
  console.log(`${status} ${r.label}  (${r.ms ?? "?"}ms)`);
  console.log(`     Q: ${r.turns ? r.turns.join(" -> ") : r.q}`);
  console.log(`     A: ${r.reply || "(nothing)"}`);
  for (const f of r.failures) console.log(`     ! ${f}`);
}
const failed = results.filter((r) => r.failures.length).length;
console.log(`\n${results.length - failed}/${results.length} passed against ${BASE}`);
process.exit(code);
