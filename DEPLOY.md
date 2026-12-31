# Deploying the portfolio

## Before every deploy
`npm run build` runs `scripts/predeploy-check.mjs` first, and the build fails if
the check fails, so Vercel will not publish a broken or heavy page. The check
enforces:

- no base64 blob over 20 KB in `src/` (Hamo's voice clips and the generated CV
  are lazy-loaded and allow-listed);
- every `MEDIA` key resolves to a file in `public/media/`;
- every project that plays a video has a poster image, so a card never renders
  as an empty box;
- after a build, total JS chunks stay under budget.

## Media rules
- Images and videos live in `public/media/` and are referenced by URL
  (`/media/foo.mp4`). Never inline them in `src/`; inlining makes every visitor
  download all of it before any card shows media.
- Card videos use `preload="none"` with a `poster`, and only play when they
  scroll into view. Add `<name>-poster.jpg` next to `<name>.mp4`
  (`ffmpeg -ss 1 -i <name>.mp4 -frames:v 1 -vf scale=640:-2 <name>-poster.jpg`).

## Rollback
If a deploy looks wrong:
1. Vercel dashboard → project → Deployments → open the last good deployment →
   Promote to Production. (`vercel rollback` does the same from the CLI.)
2. The domain switches back in seconds; no rebuild needed.
3. Then fix forward on a branch, check the preview URL, and only then promote

Deploy trigger: 2026-12-31 05:48 UTC, after Vercel rate-limited the commit that added ar-28 and ar-29.
