---
version: alpha
name: emotion-agency-interfaces-people-remember-design-analysis
description: Emotion-agency's design language uses a near-white canvas (#ffffff) paired with near-black text (#000000) and a saturated primary accent (#7114ff). Typography centers on IBM Plex Mono with IBM Plex Mono Fallback: Courier New as a secondary face. The overall voice is clean and minimal.

colors:
  primary: "#7114ff"
  on-primary: "#ffffff"
  ink: "#000000"
  ink-soft: "#000000"
  body: "#aaaaaa"
  body-mid: "#319f43"
  mute: "#ff3b30"
  canvas: "#ffffff"
  canvas-soft: "#f5efff"

typography:
  display-xl:
    fontFamily: system-ui, sans-serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 90px
    letterSpacing: -0.03em
  display-lg:
    fontFamily: system-ui, sans-serif
    fontSize: 60px
    fontWeight: 500
    lineHeight: 75px
    letterSpacing: -0.03em
  display-md:
    fontFamily: system-ui, sans-serif
    fontSize: 50px
    fontWeight: 600
    lineHeight: 63px
    letterSpacing: -0.03em
  display-sub-lg:
    fontFamily: system-ui, sans-serif
    fontSize: 46px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: -0.03em
  display-sub-md:
    fontFamily: system-ui, sans-serif
    fontSize: 42px
    fontWeight: 700
    lineHeight: 53px
    letterSpacing: -0.03em
  display-sub-sm:
    fontFamily: system-ui, sans-serif
    fontSize: 36px
    fontWeight: 700
    lineHeight: 45px
    letterSpacing: -0.03em
  body-lg:
    fontFamily: system-ui, sans-serif
    fontSize: 28px
    fontWeight: 700
    lineHeight: 35px
  body-md:
    fontFamily: system-ui, sans-serif
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
  body-sm:
    fontFamily: system-ui, sans-serif
    fontSize: 20px
    fontWeight: 700
    lineHeight: 25px
  caption:
    fontFamily: system-ui, sans-serif
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px

rounded:
  none: 0px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 50px

spacing:
  xxs: 16px
  xs: 20px
  sm: 24px
  md: 28px
  lg: 32px
  xl: 36px
  2xl: 40px
  3xl: 52px
  4xl: 88px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "28px 36px"
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "28px 36px"
  button-tertiary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "28px 36px"
  card:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "36px"
  nav-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: "28px 36px"
  text-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: "28px 32px"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas-soft}"
    typography: "{typography.body-sm}"
    padding: "52px 36px"
---

<!-- Recorded verbatim as supplied by the user (2026-12-08). Known inconsistencies are listed in CLAUDE.md. -->

## Overview

Emotion-agency's design language uses a near-white canvas (#ffffff) paired with near-black text (#000000) and a saturated primary accent (#7114ff). Typography centers on IBM Plex Mono with IBM Plex Mono Fallback: Courier New as a secondary face. The overall voice is clean and minimal.

**Key Characteristics:**
- A `primary` color `{colors.primary}` (`#7114ff`)
- A `on-primary` color `{colors.on-primary}` (`#ffffff`)
- A `ink` color `{colors.ink}` (`#000000`)
- A `ink-soft` color `{colors.ink-soft}` (`#000000`)
- A `body` color `{colors.body}` (`#aaaaaa`)
- A `body-mid` color `{colors.body-mid}` (`#319f43`)
- A `mute` color `{colors.mute}` (`#ff3b30`)
- A `canvas` color `{colors.canvas}` (`#ffffff`)
- A `canvas-soft` color `{colors.canvas-soft}` (`#f5efff`)

## Colors

### Brand & Accent
- **primary** (`{colors.primary}` — `#7114ff`): The brand accent. Use for CTAs, links, and interactive highlights.
- **on-primary** (`{colors.on-primary}` — `#ffffff`): Text/icon color on top of the primary accent. Ensures contrast.

### Surface
- **canvas** (`{colors.canvas}` — `#ffffff`): Main page background — near-white.
- **canvas-soft** (`{colors.canvas-soft}` — `#f5efff`): Tinted card/section background — creates subtle depth.

### Text
- **ink** (`{colors.ink}` — `#000000`): Primary text color — deep near-black.
- **ink-soft** (`{colors.ink-soft}` — `#000000`): Near-ink — headings and strong emphasis.
- **body** (`{colors.body}` — `#aaaaaa`): Default body text color.
- **body-mid** (`{colors.body-mid}` — `#319f43`): Secondary body / metadata.
- **mute** (`{colors.mute}` — `#ff3b30`): Lowest-priority text — fine print, placeholders, captions.

## Typography

### Font Families
1. **IBM Plex Mono** — Primary / display face
2. **IBM Plex Mono Fallback: Courier New** — Secondary / body face
3. **IBM Plex Mono Fallback: Roboto Mono** — Tertiary face
4. **IBM Plex Mono Fallback: Noto Sans Mono** — Tertiary face
5. **PP Neue Montreal** — Tertiary face

### Type Scale

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-xl}` | 72px | 400 | 90px | -0.03em | Hero headline |
| `{typography.display-lg}` | 60px | 500 | 75px | -0.03em | Section display |
| `{typography.display-md}` | 50px | 600 | 63px | -0.03em | Sub-section heading |
| `{typography.display-sub-lg}` | 46px | 700 | 58px | -0.03em | Large sub-display |
| `{typography.display-sub-md}` | 42px | 700 | 53px | -0.03em | Card title |
| `{typography.display-sub-sm}` | 36px | 700 | 45px | -0.03em | Small card title |
| `{typography.body-lg}` | 28px | 700 | 35px | 0 | Lead paragraph |
| `{typography.body-md}` | 24px | 700 | 30px | 0 | Default body |
| `{typography.body-sm}` | 20px | 700 | 25px | 0 | Secondary body |
| `{typography.caption}` | 16px | 700 | 20px | 0 | Fine print / metadata |

### Principles
- Build hierarchy using the type scale — don't set arbitrary font sizes.
- Use heavier weights (600–700) only for buttons and emphasis, not for body text.
- Sentence-case headlines; all-caps only for eyebrow / label tokens.

## Layout

### Spacing System
`{spacing.xxs}` 16px · `{spacing.xs}` 20px · `{spacing.sm}` 24px · `{spacing.md}` 28px · `{spacing.lg}` 32px · `{spacing.xl}` 36px · `{spacing.2xl}` 40px · `{spacing.3xl}` 52px · `{spacing.4xl}` 88px

### Grid & Container
Marketing container max-width ~1280px centered with gutters. Hero sections split at desktop; grids collapse to 1-column at mobile.

### Responsive Breakpoints

| Name | Width | Key Changes |
|---|---|---|
| Mobile | < 768px | Hero stacks; grids 1-up; hamburger nav |
| Tablet | 768–1023px | 2-up grids; nav visible |
| Desktop | ≥ 1024px | Full grids; hero split; max-width container |

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| Level 0 — Flat | No shadow, no border | Hero / full-bleed bands |
| Level 1 — Hairline | 1px solid `{colors.mute}` border | Card chrome, outline buttons |
| Level 2 — Soft Card | `{colors.canvas-soft}` fill against `{colors.canvas}` page | Default content cards |
| Level 3 — Raised | Box shadow, 4px blur | Modals, dropdowns |

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.none}` | 0px | Full-bleed bands |
| `{rounded.sm}` | 16px | Inputs, inline pills |
| `{rounded.md}` | 24px | Buttons and cards |
| `{rounded.lg}` | 40px | Large surfaces |
| `{rounded.xl}` | 50px | General |

## Components

**`button-primary`**
- backgroundColor: `{colors.primary}`
- textColor: `{colors.on-primary}`
- typography: `{typography.button-md}`
- rounded: `{rounded.md}`
- padding: `28px 36px`

**`button-secondary`**
- backgroundColor: `{colors.ink}`
- textColor: `{colors.on-primary}`
- typography: `{typography.button-md}`
- rounded: `{rounded.md}`
- padding: `28px 36px`

**`button-tertiary`**
- backgroundColor: `{colors.canvas}`
- textColor: `{colors.ink}`
- borderColor: `{colors.ink}`
- typography: `{typography.button-md}`
- rounded: `{rounded.md}`
- padding: `28px 36px`

**`card`**
- backgroundColor: `{colors.canvas-soft}`
- textColor: `{colors.ink}`
- rounded: `{rounded.md}`
- padding: `36px`

**`nav-bar`**
- backgroundColor: `{colors.canvas}`
- textColor: `{colors.ink}`
- typography: `{typography.body-sm}`
- padding: `28px 36px`

**`text-input`**
- backgroundColor: `{colors.canvas}`
- textColor: `{colors.ink}`
- borderColor: `{colors.ink}`
- typography: `{typography.body-md}`
- rounded: `{rounded.sm}`
- padding: `28px 32px`

**`footer`**
- backgroundColor: `{colors.ink}`
- textColor: `{colors.canvas-soft}`
- typography: `{typography.body-sm}`
- padding: `52px 36px`

## Do's and Don'ts

### Do
- Reserve `#7114ff` for every primary CTA and conversion target
- Keep the canvas at `#ffffff` — maintain brand-accurate background temperature
- Use the defined type scale to build hierarchy — don't mix arbitrary font sizes
- Apply `24px` radius consistently to buttons and cards
- Maintain the spacing scale — don't introduce ad-hoc pixel values
- Pair primary accent with ink-dark text on light surfaces

### Don't
- Don't replace the canvas color with pure white — the exact shade is intentional
- Don't use pure black — `#000000` carries the brand's ink character
- Don't introduce a second chromatic accent color
- Don't set display headlines in weights lighter than 500
- Don't deviate from the border-radius scale
- Don't use font sizes outside the defined type scale
