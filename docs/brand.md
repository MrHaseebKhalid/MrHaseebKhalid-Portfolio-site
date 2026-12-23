# Brand palette: Black & Ember

One palette for the site, LinkedIn, X, TikTok, slides and anything else with my name on it.
It comes from my LinkedIn banner: black, white, and one orange.

The rule: **black does the work, ember points.** Use the orange for the one thing that
matters on a screen (a button, a highlight, a key number), never as a background fill.

## Core colors

| Name | Hex | Role |
| --- | --- | --- |
| Black | `#0A0A0B` | Main background |
| Void | `#050505` | Deepest black: overlays, footer, banners |
| Graphite | `#121214` | Cards and panels |
| Smoke | `#1C1C20` | Raised surfaces, hover states |
| Bone | `#F4F4F5` | Headings and body text |
| Ash | `#B4B4BB` | Secondary text |
| Dust | `#85858D` | Captions and small meta text |
| **Ember** | `#FF8A3D` | The one accent: buttons, links, highlights, "me" |
| Ember light | `#FFB37A` | Hover on ember, soft highlights |
| Steel | `#C8CCD8` | Second mark: AI agents, tags, quiet icons |
| Molten | `#FF5E2B` | Glow only: the dawn at the bottom of the site |
| Live | `#6FE3A8` | Status dots only ("online", "shipped") |

Lines and borders are Bone at 9% (`rgba(236,236,240,0.09)`), 18% for stronger ones.
Text on an Ember button is `#140800`.

## Type

- Display: **Bricolage Grotesque** (tight, condensed headings)
- Body: **Instrument Sans**
- Code and small labels: **JetBrains Mono**

## Using it elsewhere

- **LinkedIn / X banners:** Void background, Bone headline, one Ember line underneath (as on the current banner).
- **Post graphics and carousels:** Black background, Bone text, Ember for the one number or word that matters.
- **Slides:** Black or Graphite slides, Ember only on the key takeaway.

## In code

Every color lives as a CSS variable at the top of `style.css` (`--ink-*`, `--text*`, `--ember*`,
`--steel*`, `--dawn`, `--ok`). The canvas map in `js/orbit.js` reads the same variables, so
changing a value there changes it everywhere.
