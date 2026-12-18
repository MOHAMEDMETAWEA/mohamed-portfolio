# Hamo API (Cloudflare Worker)

The Worker behind Hamo, the assistant on Mohamed's portfolio site
(https://mohamed-mostafa-metawea.vercel.app). It takes a POST with the visitor's question plus a
"Verified facts about Mohamed" block from the site, and answers in the visitor's language.

## How it is deployed

**From the Cloudflare dashboard, not by CI.** This repo is the source of record; the running
Worker is `hamo-api` on account `c6219f343b41e47139270457ff92f86e`, reachable at
`https://hamo-api.mohamedmostafametawea.workers.dev`. Editing here does not deploy anything - the
code has to be pasted into Workers & Pages -> hamo-api -> Edit code -> Deploy.

**A fresh checkout cannot be deployed without the bindings.** They live in the dashboard, not in
this folder:

| Binding | Type | Value |
| --- | --- | --- |
| `AI` | Workers AI | catalog |
| `GROQ_API_KEY` | secret | set in the dashboard |
| `OPENROUTER_API_KEY` | secret | set in the dashboard |
| `IP_LIMIT` | rate limiter | 20 requests / 60s per IP, namespace `1001` |
| `RL` | KV namespace | `hamo-rl` - the daily model-call counter |

`wrangler.jsonc` declares the non-secret ones so they are visible in review; the secrets and the
KV namespace have to be created in the dashboard (or with `wrangler secret put` /
`wrangler kv namespace create`) before a deploy will work.

## Behaviour worth knowing

- `GET /` and `GET /health` return `{"ok":true,"name":"hamo"}`. Every other path returns 404.
- Each POST is rate limited twice: an in-isolate burst counter (`burstBlocked`, 20/min per IP) and
  the platform rate-limit binding (`IP_LIMIT`). Both fail closed.
- The platform limiter counts per Cloudflare location, so it stops one client on one connection
  (the realistic case) but not a deliberately distributed attempt.
- A daily counter in KV (`RL`, key `g:<UTC date>`) caps total model calls per day at
  `GLOBAL_DAY_LIMIT` (2000) across all visitors. KV reads can lag a write by up to ~60s.
- The origin check (`ALLOW`) is the only thing standing between a stranger and a model call, so
  keep it in sync with the site's domains.

## Last verified deploy

2026-12-18, 21,815 bytes, sha256
`8a6250791123abb48708449c13ff5c3b5af29f4515dbb76dc34c0fd4980ddcc9`.
