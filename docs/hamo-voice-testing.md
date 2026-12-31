# Testing حمو's voice on the served page

Written 31 Dec 2026, after a night in which two working features looked broken.

## The harness fault that hid a working feature

Replace `window.SpeechRecognition` (and `webkitSpeechRecognition`) with a stub that emits the
transcript **once**, then tap the mic orb and read the page a few seconds later.

A stub that re-emits the sentence on every `start()` looks right and proves nothing. Chrome's
recogniser restarts itself about once a second, and in `startBrowserSession` every `onresult`
re-arms the 900 ms sentence-gap timer. A stub that repeats keeps pushing that timer back, so
`emit()` never runs, `onUtterance` never fires, and the page sits still - indistinguishable from a
broken action.

## Inject into the page, not around it

`execute-js` runs in an isolated world: the `window` there is not the page's `window`, so a stub set
there is invisible to the app and the session silently falls back to the recorder engine. Append a
`<script>` element with the stub's source instead; it runs in the page's own world. Pass Arabic in
through a DOM attribute rather than string-escaping it into the script.

## What each command should do (verified on the served page, 31 Dec 2026)

- "افتح مشروع MedAgent" and "افتح مشروع قصير" -> `/ar/projects/<slug>`. `performAction` sets the
  location; nothing else on the page changes.
- "ابعتله إيميل" -> the compose sheet (`#hamo-compose`). A spoken turn carries no user gesture and
  Chrome refuses to launch `mailto:` without one, so the sheet's own anchor is what carries the tap.
- "نزل السيرة الذاتية" -> a click on the `/api/cv` anchor, which carries a `download` attribute.
  Downloads are invisible to page hooks: check the endpoint answers 200 `application/pdf` and that
  the page stays where it was.
