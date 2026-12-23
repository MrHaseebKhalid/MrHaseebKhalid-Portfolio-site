# mrhaseebkhalid.com — Portfolio Website

Personal site of **Muhammad Haseeb Khalid**, Generalist Builder & AI Orchestrator and Tech Lead at Automexa. Plain HTML, CSS and JavaScript. No build step: GitHub Pages serves the repo as it is.

## The idea: one night shift

The page reads as a single night shift, 18:00 to 05:00 PKT, the hours Haseeb actually works.

- Each section carries a time on the shift. The rail on the right (desktop) tracks scroll as a clock.
- The sky starts at midnight blue and warms to dawn by Contact.
- Two working colors carry meaning everywhere: **amber** is Haseeb (brief, check, decide), **periwinkle** is the agents (plan, build, run).

## What moves

| Where | What happens |
| --- | --- |
| First visit | A short "clocking in" intro, once per session (click or any key skips it) |
| Hero | Old line gets struck through, new line rises word by word, stats count up |
| Hero map | Canvas map: Haseeb in the middle, agents on a ring. The console's run sends briefs out (amber) and results back (periwinkle); agents also hand work to each other |
| Ticker | Speed and lean follow scroll velocity |
| About | The story lights up word by word as you read; the build pipeline wires itself step by step |
| Now | Panels deal in with depth, tilt and a pointer spotlight |
| Work | Desktop: the project reel pins and scrolls sideways, screenshots drift in parallax. Phones: a vertical list |
| GitHub | Repo dates and the commit log refresh live from the GitHub API, with a saved copy as fallback |
| Method | One rule in focus at a time, with a big outlined counter |
| Contact | Dawn light, letters rise in, footer wordmark lifts around the pointer |
| Everywhere | Custom cursor, magnetic buttons, sliding nav pill, hide-on-scroll navbar |

## Safety nets

- **No JavaScript or GSAP fails to load:** every element is visible by default. The head boot script only hides entrances once it knows motion will run, and shows everything if GSAP hasn't arrived in 2.5s.
- **Reduced motion:** no intro, no canvas loop (one still frame), no scroll effects, no cursor.
- **Touch screens:** no custom cursor, magnetic or tilt effects.
- Each script part runs on its own, so one failure can't stop the rest.

## Files

```
index.html          All sections, meta, GA, structured data
style.css           Design system and layout
script.js           Core: nav, menu, shift rail, console, clock, GitHub feed, forms, lightbox
js/orbit.js         Hero orchestration map (canvas)
js/motion.js        GSAP + ScrollTrigger + SplitText choreography
js/interaction.js   Cursor, magnetic buttons, spotlight, tilt
assets/             Portraits, app screenshots (WebP), OG image
```

## Stack

- HTML5, CSS3, vanilla JavaScript
- [GSAP 3.13](https://gsap.com/) with ScrollTrigger and SplitText (free since 3.13), from cdnjs
- Google Fonts: Bricolage Grotesque (display, narrow width axis), Instrument Sans (body), JetBrains Mono (console)
- [Formspree](https://formspree.io) for the contact and newsletter forms
- Google Analytics and Search Console (leave the GA snippet, verification tag, canonical, sitemap and robots as they are)

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy

Push to `main`. GitHub Pages serves it at the custom domain in `CNAME` (mrhaseebkhalid.com).

## License

© 2026 Muhammad Haseeb Khalid. All rights reserved.
