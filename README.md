# mrhaseebkhalid.com — Portfolio Website

Personal site of **Muhammad Haseeb Khalid**, Generalist Builder & AI Orchestrator. Plain HTML, CSS and JavaScript. No build step: GitHub Pages serves the repo as it is.

## The idea: one night shift

The page reads as a single night shift, 18:00 to 05:00 PKT, the hours Haseeb actually works.

- Each section carries a time on the shift. The rail on the right (wide screens, 1380px and up) tracks scroll as a clock and hides while the project reel is pinned.
- The black warms into an ember dawn by Contact.
- Two working colors carry meaning everywhere: **ember** is Haseeb (brief, check, decide), **steel** is the agents (plan, build, run).

## Brand palette: Black & Ember

Taken from the LinkedIn banner: black, white and one orange. The full palette, with roles and how to reuse it on banners, posts and slides, is in [`docs/brand.md`](docs/brand.md). Every color is a CSS variable at the top of `style.css`, and the hero map reads the same variables.

## What moves

| Where | What happens |
| --- | --- |
| First visit | A short "clocking in" intro, once per session (click or any key skips it) |
| Hero | Old line gets struck through, new line rises word by word, stats count up |
| Hero map | Canvas map: Haseeb in the middle, agents on a ring. The console's run sends briefs out (ember) and results back (steel); agents also hand work to each other |
| Ticker | Speed and lean follow scroll velocity |
| About | The story lights up word by word as you read; the build pipeline wires itself step by step |
| Section clocks | Times and labels decode from random glyphs as they scroll in |
| Now | Panels deal in with depth, tilt and a pointer spotlight |
| Services | Three offers rise in, then the how-a-project-runs strip with the Start a project button. Each offer's link pre-picks the project type in the contact form |
| Work | Desktop: the project reel pins and scrolls sideways, screenshots drift in parallax and tilt toward the pointer with an ember glare. Phones: a vertical list whose screenshots wipe open |
| GitHub | Repo dates and the commit log refresh live from the GitHub API (merge commits skipped), with a saved copy as fallback |
| Method | One rule in focus at a time, with a big outlined counter |
| Contact | Dawn light, rising embers, letters rise in while an ember bar draws under the title; social links draw an underline and arrow; the footer wordmark gains weight as you arrive and lifts around the pointer, and Back to top shows scroll progress as a ring |
| Cards | An ember beam runs around Now panels, repo cards and the case study on hover |
| Everywhere | Weighted smooth scrolling on desktop (Lenis), ember scroll progress line, custom cursor, magnetic buttons, ghost buttons that fill from the pointer's side, nav labels that re-decode on hover, sliding nav pill, hide-on-scroll navbar |

## Safety nets

- **No JavaScript or GSAP fails to load:** every element is visible by default. The head boot script only hides entrances once it knows motion will run, and shows everything if GSAP hasn't arrived in 2.5s.
- **Reduced motion:** no intro, no canvas loop (one still frame), no scroll effects, no smooth scrolling, no cursor.
- **Touch screens:** native scrolling, no custom cursor, magnetic or tilt effects.
- Each script part runs on its own, so one failure can't stop the rest.

## Files

```
index.html          All sections, meta, GA, structured data
style.css           Design system and layout
script.js           Core: nav, menu, shift rail, console, clock, GitHub feed, forms, lightbox
js/orbit.js         Hero orchestration map (canvas)
js/motion.js        GSAP + ScrollTrigger + SplitText choreography
js/interaction.js   Cursor, magnetic buttons, button fills, spotlight, tilt
js/effects.js       Text decode, progress line, Contact embers
js/smooth-scroll.js Desktop smooth scrolling, synced to ScrollTrigger
js/vendor/          Lenis 1.3.32 (MIT), vendored so there is no extra CDN
tools/              make-og-image.py redraws the share image
docs/brand.md       Black & Ember palette and how to use it
assets/             Portraits, app screenshots (WebP), OG image
```

## Stack

- HTML5, CSS3, vanilla JavaScript
- [GSAP 3.13](https://gsap.com/) with ScrollTrigger and SplitText (free since 3.13), from cdnjs
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling on desktop, vendored in `js/vendor/`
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
