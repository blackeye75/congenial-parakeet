# CLAUDE.md

## Layout

- `lumen-studio/`: the Lumen Studio landing page, a single self-contained HTML page (WebGL particle mark, flowmap text, night scene).
  Edit `src/tpl.html` (hero and scripts) or `src/sections.html` (lower sections), then run `./lumen-studio/build.sh` to regenerate `index.html`.
  Also published as a private claude.ai artifact: https://claude.ai/artifact/MLSmFvu2D1tkFigcvGtwtj
- `samples/`: 57 sample websites for the freelance service. `index.html` is the main page: a wall of preview panels with a filter by kind.
  Each concept site is `<key>.html` + `<key>.css` + a `<key>-system.html` design system page built from that stylesheet. Lumen comes in three colours.
  Generated, so don't edit by hand: `index.html` (from `mk_index.py`), `*-system.html` (from `mk_systems.py` and `systems_more.py`) and `lumen.html`. Run `./samples/build.sh` after changing any of these.
  Shared code: `kit.js` (WebGL2 helpers, and `story()` for scroll stories), `kit3d.js` + `three.js` (r169, bundled with esbuild; `studio()` sets up a lit 3D scene),
  `base.css` (bare layout for the 25 later sites). `media/<key>.mp4` and `.jpg` are the previews. The coastline data in `relay.html` comes from world-atlas (ISC licence, Natural Earth).
  Private claude.ai artifact: https://claude.ai/artifact/9VQwpZU3rqaCzFMWpAWKiQ
- `face-filter-kit/`: face filter kit (web preview, shared shaders, Expo module), moved here from `blackeye75/filtters`.
- `docs/design-systems/`: reference design systems.

## Design systems

### Emotion-agency (reference design system)

Full spec, recorded verbatim: [docs/design-systems/emotion-agency.md](docs/design-systems/emotion-agency.md).
Use it when building pages or UI inspired by emotion-agency.com (e.g. the "Lumen Studio" landing page).

Quick reference:
- **Colors:** primary `#7114ff` (CTAs/links only, the one chromatic accent) · on-primary `#ffffff` ·
  ink `#000000` · body `#aaaaaa` · canvas `#ffffff` · canvas-soft `#f5efff` (cards).
  `#319f43` (green) and `#ff3b30` (red) are listed as text colors; treat them as success/error.
- **Type:** IBM Plex Mono (fallbacks Courier New, Roboto Mono, Noto Sans Mono); PP Neue Montreal as an extra face.
  Scale: 72/90 · 60/75 · 50/63 · 46/58 · 42/53 · 36/45 (display, -0.03em) · 28/35 · 24/30 · 20/25 · 16/20 (body).
  Display weight ≥ 500. Sentence-case headlines; all-caps only for eyebrows/labels.
- **Radius:** 0 · 16 (inputs, pills) · 24 (buttons, cards) · 40 · 50.
- **Spacing:** 16 · 20 · 24 · 28 · 32 · 36 · 40 · 52 · 88. Container ~1280px.
- **Breakpoints:** mobile < 768 · tablet 768–1023 · desktop ≥ 1024.
- **Components:** buttons pad 28×36, radius 24 (primary = violet, secondary = black, tertiary = white with black border);
  card = canvas-soft, pad 36, radius 24; input = radius 16, pad 28×32, black border; footer = black, pad 52×36.
- **Elevation:** flat → 1px hairline → canvas-soft fill → 4px-blur shadow (modals, dropdowns).

Known inconsistencies in the source spec (resolve these when applying it):
- The font list says IBM Plex Mono, but the type tokens say `system-ui, sans-serif`. Prefer IBM Plex Mono.
- "Don't use pure white/black" conflicts with canvas `#ffffff` and ink `#000000`. Use the hex values as given.
- `{typography.button-md}` is referenced but never defined. Use body-sm (20/25) for buttons.
- body-lg … caption are all weight 700, which contradicts "heavy weights only for emphasis". Use 400 for body text.
- The hairline border uses `mute` (`#ff3b30`, red). That is probably an extraction error, so use `#aaaaaa`.

Sample motion: `samples/kit.js` holds the maths (`keys` monotone cubic, `spring` exact critically damped follow, `through` with `data-pace`); check it with `node samples/kit.test.js`. After changing a scroll story's camera, captions or height, run `node samples/pace.js <key>` to spread its scroll again.

Openings: every sample does one thing by itself when it's first seen, with `const op = opening(seconds, {need, text})` from `kit.js`. `op()` is the time since it began (99 once it's over, with reduced motion, or when the page opens scrolled), and the motions are solved from that time: `slide` (friction), `settle` (spring), `drop` (gravity and bounces), `enter` (words or letters). Use these, not easing curves, for anything that falls, spins or swings, and keep velocities per second, never per frame.

Weight: scrolling is handled once, in `kit.js`. The wheel moves the page on a spring (`heave`; touch, keys and slow machines stay native), scenes follow with `glide(start, section)` (soft, and never faster than about 2.2 screens a second unless far behind) instead of a bare `spring`, and `rush` (-1 to 1) is the page's speed on a sprung mount: cameras (`lean`), sideways rows (`hang`) and framed pictures react to it. Captions from `story` wait until the page slows. Use these for anything new that follows the scroll.

Endings: the last heading of every sample has `data-end="how"` (see `ENDS` in `kit.js`): it is set as large as its room allows and its letters arrive on springs in a way that suits the business. The rules for its size are in `base.css`.

Image-led samples (the newest 25) use `samples/motion.js` and `motion.css` on top of `kit.js`: `pin`, `sideways`, `mixer` (two pictures blended in a small shader), `sheet` (turntable), `data-par`, `data-in`, `data-words`; check it with `node samples/motion.test.js`. `pin` reads `data-pace` too, so no scene change takes less than about three wheel notches; sections that must stay linear (a clock, a true-scale distance, sideways rows) have none. Pictures in `samples/img/` are public domain (CC0): Poly Haven and the Cleveland Museum of Art.
