# TryOn page: landing package for the usage recording

Status: **blocked on binary write access only.** Everything below is written and tested
locally; it needs the two files in `public/media/` and one commit. Nothing here is a
proposal about what the page should say, only how to land what was already agreed.

## 1. Files to add

| file | bytes | sha256 (first 20 hex) |
| --- | --- | --- |
| `public/media/tryon-usage-jacket.mp4` | 1,364,446 | `9cce7ae947821f685b41…` |
| `public/media/tryon-usage-jacket-poster.jpg` | 75,017 | `eee07977f66716fd4a61…` |

Source of the recording: one take, 54.6 s, 1600×1000, 15 fps, x11grab of the whole
screen with the real clock in the corner. Nothing cut, nothing sped up. The flow shown:
the person photo and the garment chosen in the operating system's file picker, the form
filled, the consent boxes, `GENERATE`, the wait, then the composite result held on screen
for about five seconds before the recording ends.

The poster is a frame taken at 52 s — the result, not a slide.

Why the jacket and not the checked shirt: with the checked shirt the garment lands as a
bib on the chest and the original sleeves stay visible either side of it. With the blazer
the shoulders are covered and the result reads as a layer worn over the t-shirt in the
photograph. The grey sleeves below the blazer belong to the original photo and are not an
artefact of the engine.

## 2. Edits in `src/lib/projects.ts`, tryon-studio entry

Replace these two values:

```diff
-    "video": "MEDIA:1-tryon-demo-v3.mp4",
-    "video3Poster": "/media/2-tryon-demo-v3-poster.jpg",
+    "video": "/media/tryon-usage-jacket.mp4",
+    "video3Poster": "/media/tryon-usage-jacket-poster.jpg",
```

Replace `video3Caption` (the current one describes the old 40-second page-scroll video and
would be false next to the new file):

> A screen recording of the running app, 55 seconds, one take: the person photo and the
> garment chosen in the file picker, the form, then the composite result. The grey sleeves
> under the blazer belong to the photograph that went in: this is a layer worn over what he
> already has on, not a garment pasted on a bare torso. No cuts and no sped-up footage; the
> clock in the corner is the real one.

The same sentence, shortened, is the sleeve line if it is wanted under the strip instead of
in the caption: *"The grey sleeves are the t-shirt from the original photo; the blazer is a
layer over it."*

Do not change `pair` (the three-image strip) or any number in `productionNeeds` /
`benchmarks` in the same commit.

## 3. Commit message

```
TryOn: the usage recording replaces the page-scroll video (one take, ends on the result)
```

## 4. How to verify before calling it done

1. `GET /media/tryon-usage-jacket.mp4` → 200, `content-length: 1364446`.
2. `GET /media/tryon-usage-jacket-poster.jpg` → 200, `content-length: 75017`.
3. Open `/projects/tryon-studio` on the deployed URL: the video plays, the poster shows
   before play, and the last frame (the result) is visible for about five seconds.
4. The caption under the video matches the recording, not the old one.

## 5. Proposed next run (not started)

A closing frame from the diffusion engine: one image through the ZeroGPU Space
(`fashn-ai/fashn-vton-1.5`), `examples/person_generated.png` + `examples/garment_flatlay_generated.png`,
30 steps, with the measured seconds on screen. The recording would then end on the FASHN
result and the composite stays in the video as the labelled baseline.

Cost: one of roughly five images the free ZeroGPU quota allows per day, plus a few minutes
of recording. Not started, because the quota is a budget and the choice of closing frame is
not mine.

## 6. Open: the two dark bars in the garment tile

Symptom: inside the "The garment" tile the white card sits between two dark strips, so the
three tiles do not read as one set.

Tried, none of them worked:

1. `flex-1` on the white wrapper inside a `flex flex-col` figure.
2. `shrink-0` on the white wrapper.
3. Inline `style={{ aspectRatio: "3 / 4" }}` on the wrapper plus an absolutely positioned
   image (`absolute inset-0 h-full w-full object-contain`).

The class itself is generated (`aspect-\[3\/4\]{aspect-ratio:3/4}` is present in the built
CSS), so it is not a missing-utility problem. The honest fix is a new asset: the flat-lay
re-rendered on the same light grey as the person photos, so all three tiles are the same
photograph family. That is also a binary upload, so it waits with the video.
