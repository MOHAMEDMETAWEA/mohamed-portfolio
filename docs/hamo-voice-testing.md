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

## Judge the action by where the page goes, not by the DOM

A voice action that worked and an action that did nothing look identical from inside the page. Both
'mailto:' and a download leave no DOM trace at all: no element appears, no event fires that a click
listener sees, the URL does not change. Watching the DOM for a sign is how "sending an email by voice"
stayed unproven for a day.

So assert on the thing the action actually does:

- a navigation -> read 'location.href' after the turn and compare it with the URL before it.
- a hand-off to an app ('mailto:', 'tel:', 'wa.me') -> record the anchor's 'href' and, if you can, the
  click; and say plainly that the OS hand-off itself is unobserved, because it is.
- a download -> the endpoint answers 200 with the right type and the page stays where it was. That is
  as far as a page-level harness can see.

And remember the gesture rule behind the email sheet: Chrome refuses to launch an external protocol
without a user gesture and refuses silently, so a spoken turn can never open the mail app directly.
The tap on the sheet's own anchor is what makes it legal.

## role="dialog" is not a neutral attribute on this site

globals.css:692 styles every element carrying that role in the light theme:

    html[data-theme="light"] [role="dialog"] { background-color:#ffffff !important; color:#0f172a !important; border-color:#e2e8f0 !important; }

and the four rules under it recolour slate text inside any dialog. It exists for the project dialogs, but it does not care who else carries the role: a new component that uses role="dialog" gets a white panel and dark text in light mode whether it asked for them or not, and no inline colour can win against !important.

The compose sheet hit exactly this. It was built as a dark panel and rendered white, which put its field labels at 1.48:1 on a live page, and nobody noticed because the hexes in the source looked fine. The fix was not to force with !important: the sheet reads the theme when it opens and picks a palette for the panel it actually lands on. Any future dialog should do the same, or should not use the role at all.
