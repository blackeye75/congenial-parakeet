# CLAUDE.md

## Layout

- `lumen-studio/`: the Lumen Studio landing page, a single self-contained HTML page (WebGL particle mark, flowmap text, night scene).
  Edit `src/tpl.html` (hero and scripts) or `src/sections.html` (lower sections), then run `./lumen-studio/build.sh` to regenerate `index.html`.
  Also published as a private claude.ai artifact: https://claude.ai/artifact/MLSmFvu2D1tkFigcvGtwtj
- `samples/`: 57 sample websites for the freelance service. `index.html` is the main page (the 12 best, Lumen in three colours, and how to get in touch), `more.html` shows the other 44. `CHECKLIST.md` lists the 20 findings of the review and what is done.
  Each concept site is `<key>.html` + `<key>.css` + a `<key>-system.html` design system page built from that stylesheet.
  Generated, so don't edit by hand: `index.html` and `more.html` (from `mk_index.py`, `sites.py` and `me.json`), `*-system.html` (from `mk_systems.py` and `systems_more.py`), `lumen.html`, and everything between the `<!-- mk_tags.py -->` marks (description, icon, share picture) plus the "Want a site like this?" line in every footer. Run `./samples/build.sh` after changing any of these. It stops when a design system page quotes a size, a button or a picture its site doesn't have, or shows a colour chip that is hard to read.
  `me.json` holds the name, contact (an email address, or a WhatsApp number that starts with + and the country code), price and web address that clients see. An empty price is left out of the pages.
  Shared code: `kit.js` (WebGL2 helpers, and `story()` for scroll stories), `kit3d.js` + `three.js` (r169, bundled with esbuild; `studio()` sets up a lit 3D scene), `base.css` (bare layout), `motion.js` + `motion.css` (sites led by photographs), `order.js` + `order.css` (order sheets and the bag), `pile.js` (things that fall and stack, `downhill()` for fruit on slopes, `jolt()` when the box itself is moved).
  `media/<key>.mp4` and `.jpg` are the films and share pictures, `media/p/` the same from a phone, `media/s/` the small pictures of `more.html`. The coastline data in `relay.html` comes from world-atlas (ISC licence, Natural Earth).
  Private claude.ai artifact: https://claude.ai/artifact/9VQwpZU3rqaCzFMWpAWKiQ
  It holds 512 files at most, so it gets a packed copy: `python3 samples/pack.py NEW_FOLDER`, then publish that folder. In it the design system pages are `system.html#slate` and so on, written by a script. There a script inside the page runs before the stylesheets have arrived, so a script that reads styles belongs in a file (`states.js`). A normal host takes `samples/` as it is.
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

Weight: scrolling is handled once, in `kit.js`. The wheel moves the page on a spring (`heave`; touch, keys and slow machines stay native), scenes follow with `glide(start, section)` (soft, and never faster than about 2.2 screens a second unless far behind) instead of a bare `spring`, and `rush` (-1 to 1) is the page's speed on a sprung mount: cameras (`lean`), sideways rows (`hang`) and framed pictures react to it. Captions from `story` wait until the page slows. Use these for anything new that follows the scroll. Where nothing moves by itself, a scene stops drawing four seconds after the last touch: `story(draw, { rest: (p) => … })`, or `awake()` in a loop of your own. `also: (t, dt) => …` in the same options runs in every frame, for what moves in the page around the story.

Endings: the last heading of every sample has `data-end="how"` (see `ENDS` in `kit.js`): it is set as large as its room allows and its letters arrive on springs in a way that suits the business. The rules for its size are in `base.css`.

Image-led samples use `samples/motion.js` and `motion.css` on top of `kit.js`: `pin`, `passing`, `sideways` (adds Back and Next buttons, which stop at each child of the row, or at each `[data-stop]` when the row is one long picture), `mixer` (two pictures blended in a small shader; all but the first `<img>` carry `data-src`, phones can get another cut with `data-small`), `sheet` (turntable), `data-par`, `data-in`, `data-words`; check it with `node samples/motion.test.js`. A page that uses it ends its script with `start();`. What grows or moves while you scroll does it with `transform` or `clip-path`, never with `left`, `top` or `width`: browsers count those as jumps (Lido's window shows how). At most one scene per page holds the page. The others have the class `flow`: they play while they pass and end when they fill the screen.

### Samples: what keeps them working

- **Test:** `node samples/pages.test.js [1/3] [page …]` opens every page like a client does, on a slow phone line and on a computer: words within 2.5 seconds, nothing blinks, jumps or covers them, no missing files, no missing web font, no button that something see-through lies on, no picture that opens too late, no sideways scroll from 320 to 2560 px, phone menu, the phone turned on its side, hover, tags, picture sizes, words cut at the side, no picture on two sites, Next in a sideways row shows every word once, and at most one scene holds the page. The 56 design-system pages are in it too. Also `kit.test.js`, `motion.test.js`, `pile.test.js`.
- **Look too:** first screens at 1366×657, 1280×640 and 1024×768, and on phones with the browser bars showing: 390×664, 375×553, 320×568, and on its side 844×390 and 750×342. Then on a big monitor, 1920×1080 and 2560×1440. A design that only fits 1440×900 is not done.
- **First screens** say what the business is and have one button, and are right before any script runs: the first caption carries class `on` in the HTML, 3D scripts load after `load`, a still picture stands first and the live scene takes over exactly on top of it, then the still is hidden. When `opening.read` is true (phones, or the page was already painted) words make no entrance: the small script `mk_tags.py` writes into the head sets `document.drawn` at the first frame, because the browser's own paint entry comes too late. An entrance takes about a second at most (`enter` starts all letters within 0.4 s), and nothing in an opening lies over the words. Every `font` list ends in `serif`, `sans-serif` or `monospace`, or a button stands in Times until its web font arrives. A headline whose letters are separate `inline-block`s needs `white-space: nowrap`, or it breaks inside a word on a wide screen. What the script will move into place on a computer stands at that place in the style sheet already, with the same measures (see `#win` in `lido.css`).
- **When a script doesn't arrive:** the same small script in the head reloads the page once. Until then `<html>` has the class `js`. If it fails again, it gets the class `plain` (`motion.css`: held scenes let go, all captions stand in a column) and `<body>` gets `nogl` (the page's own layout without 3D). A new scene must show its words in both: captions that lie on each other in a held scene stand under each other (`.plain`), and a scene that can't play is left out instead of leaving a gap. Scripts fetched after the page don't trigger it.
- **Upright or on its side:** a phone on its side gets the wide layout, in the styles and in the scene. Both ask the same question: `@media(max-width:820px) and (max-aspect-ratio:6/5)` and `vw < 821 && vw < vh*1.2`. What only a phone on its side needs is one rule at the end of the site's css, `@media(max-height:480px) and (orientation:landscape)`.
- **Scenes:** the canvas or picture of a scene is the first child of `#tour>div`, so it leaves the screen together with its words. A new caption waits .2 s, until the old one is gone. After changing how a scene moves, run `node pace.js <key>` again (it spreads the scroll evenly over the movement).
- **Scroll motion:** something follows the scroll on every screen of a site, from the first to the last, on a computer and on a phone: this is what clients look for. No stretch longer than about 0.7 screens stands still. `pages.test.js` measures it for the 12 best (it turns the page 60 px and looks what moved besides going up). When you rebuild a page, keep its motion. What only plays once when it comes into view is not enough.
- **Menu:** over a scene it has no ground. It leaves after 20 px on the way down (`away`), before a headline can get under it, and has a ground (`lid`) only when it comes back on the way up. While the keyboard is in it, it stays. A held scene keeps its words clear of the menu that comes back (76 px, 62 on phones), or the menu waits until the scene is over (Harrow and Stops on phones). In a `story()` it gets its ground when the next section comes in at the bottom (`end`, `.solid` unless told otherwise). If pictures pass behind it during a scene, `nav` itself has a soft ground.
- **Clicks:** texts of one scene that take turns on the same spot: the ones that are away need `pointer-events: none`, or they catch the click for the button under them. The same for anything that only flies past.
- **Keyboard:** the ring round what you reach with Tab has the colour of the text, and stands inside buttons and fields (`base.css`), because the ground around them can have any colour. A photo in a button gets `z-index: -1` (and the button `isolation: isolate`), or it covers the ring. A site with a bar at the bottom says its height in `html { scroll-padding-bottom }`. A frame whose content is moved by a script gets `overflow: clip`, because the browser scrolls a `hidden` one when something in it gets the focus.
- **Sliders** are styled once in `base.css`. A site shapes the knob with `--k` (paint), `--kw`, `--kh`, `--kr` (corners) and `--kc` (cut). A `<label>` with an `<output>` inside needs `for`, or it names the number and not the slider.
- **Space:** the gap between sections is about `clamp(72px,10vw,145px)`. More only when something moves in it.
- **Phones:** place a scene by the free space between the menu and the first words (`stepBack()` in `kit3d.js`), let people tap instead of drag, and never let a scene catch the scroll (`touch-action:pan-y`). Bring a panel into view before a scripted action plays in it.
- **Order sheets:** `order({title, lines, many, start, extra, ask, go, done})`, or `basket({title, extra, ask, go, done})` with a `<button id="bag">Bag <output>0</output></button>`. They ask for a name, and an email unless a `tel` field is asked; a field that starts with "Anything" is optional. Never ask for card details, and always say that nothing is sent. Shops also say what delivery and returns cost (`<dl class="ship">`). Its lines, and those of `.faq`, draw themselves (`base.css`); `--line` sets their colour.
- **Names that are taken:** `order` is a global function. These classes have a shared meaning: `full in intro row stick pic side step stack flow go what hire ship lid away ask fields many send end say sr all sum mk x`. A `hidden` button still shows, because buttons are `inline-flex`: add `[hidden]{display:none}`.
- **Format:** pages, styles and scripts are formatted with Prettier: `cd samples && npx prettier@3.10.3 --write .` (generated pages are left out). It takes a `//` inside a style for a comment and breaks the rule, so write `border-image` with all its values: `fill 0 / 1 / 0 100vw`. It may also put a line break at the start and end of a long text, so trim text before you compare or split it. In a `font:` shorthand write `calc()` with spaces around every sign: without them it turns `var(--n)/1.2` into `var (--n)`, and the browser drops the whole rule (`build.sh` stops when it finds one). It also breaks long tags over several lines, so scripts that read the pages must match `<link\s+rel=…`, not one line of text.
- **Scripts:** only one `loop()` per page. With reduced motion call `poke()` when something changes. Move things with `translate`, `transform` and `clip-path` only. A picture that opens with `clip-path` must open from its top edge: the observer only counts the part that's not cut away, so one that opens from the bottom stays shut until its last row is on the screen.
- **Voice:** each of the 12 best has its own. No jokes from the law firm, the insurer or the therapists. Businesses are made up and say so in the footer; no real people, awards or reviews.
- **Pictures** are public domain (CC0: Poly Haven, Skitterphoto, Cleveland Museum of Art) or rendered in our own scenes. No picture is on two sites. Every `<img>` has a width and a height.
- **Lettering:** a new display font also goes into `FONTS` in `sites.py`, or the main page can't set the site's name in it.
- **three.js:** flat metal only looks like metal under a painted panorama with soft strips of light; `envMapIntensity` does nothing when only `scene.environment` is set.
- **Headless pictures:** Chromium's software drawing cuts the wrong end off a full-window canvas when something solid covers its bottom. That is the test browser, not the page: add `canvas{rotate:.002deg}` in the tool, never in the site.
