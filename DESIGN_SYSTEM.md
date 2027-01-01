# Design system

Type, backgrounds and components behind the Deepak Sharma portfolio. Dual-theme design system: White Paper in light mode, Obsidian in dark mode, crisp typography, and luminous cobalt accent. Every value is a token.

## Backgrounds and color

Neutral surfaces carry the page. Cobalt marks the one thing to look at; rose and sky only tag skills.

### Light Theme (Default: Paper & Ink)

| Name | Token | Value | Use |
|---|---|---|---|
| Paper | `--bg` | `#FFFFFF` | Page canvas, gallery stage |
| Mist | `--bg-2` | `#F4F5F7` | Panels, cards, terminal |
| Fog | `--bg-3` | `#E9EBF0` | Hover states, active fills |
| Line | `--line` | `#E3E5EA` | Borders, subtle dividers |
| Ink | `--ink` | `#111214` | Primary titles, headlines, primary buttons |
| Ink 2 | `--ink-2` | `#55585F` | Body paragraphs, descriptions |
| Ink 3 | `--ink-3` | `#9A9DA5` | Muted text, captions, links like [more] |
| Cobalt | `--cobalt` | `#2F5BFF` | Accent, surname, focus ring |
| Rose | `--rose` | `#E8244C` | Skill tag (ESP32-S3 IoT) |
| Sky | `--sky` | `#2F8DF5` | Skill tag (Agentic Systems) |

### Dark Theme (Obsidian & Silver Ink)

| Name | Token | Value | Use |
|---|---|---|---|
| Obsidian | `--bg` | `#0D0F14` | Dark page canvas, dark gallery stage |
| Slate Mist | `--bg-2` | `#151821` | Dark panels, cards, terminal, drawer |
| Slate Fog | `--bg-3` | `#1F2432` | Active chip fills, hover states |
| Line | `--line` | `#232838` | Subtle dark hairline borders |
| Silver Ink | `--ink` | `#F3F5F9` | Crisp silver-white titles & display headings |
| Ink 2 | `--ink-2` | `#9EA5B5` | Refined silver-slate body text |
| Ink 3 | `--ink-3` | `#656C7D` | Deep muted slate for timestamps & captions |
| Cobalt | `--cobalt` | `#4573FF` | Luminous cobalt accent for dark backgrounds |
| Rose | `--rose` | `#FF3864` | Luminous hardware / IoT skill tag |
| Sky | `--sky` | `#38BDF8` | Luminous agentic systems tag |

**Surfaces**

- **Page:** Paper (`#FFFFFF`) / Obsidian (`#0D0F14`). Long reading, hero, whitespace.
- **Panel:** Mist (`#F4F5F7`) / Slate Mist (`#151821`). Groups content without a heavy border.
- **Raised:** High-elevation card with shadow `0 24px 60px rgba(0, 0, 0, 0.14)` (Light) / `0 24px 60px rgba(0, 0, 0, 0.65)` (Dark). Reserved for badge and modals.

## Typography

Instrument Serif gives the voice: tall, high-contrast, editorial. Plus Jakarta Sans handles every interface label and paragraph.

**Fonts**

- Serif: `"Instrument Serif", Georgia, "Times New Roman", serif`
- Sans: `"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif`

| Style | Family | Size / line height | Weight | Notes |
|---|---|---|---|---|
| Display | Serif | `clamp(56px, 10vw, 120px)` / 0.9 | 400 | Letter spacing -0.02em; hero name is uppercase, condensed to 78% width |
| Heading 1 | Serif | 56 / 56 | 400 | Letter spacing -0.01em |
| Heading 2 | Serif | 36 / 40 | 400 | |
| Lead | Serif | 22 / 33 | 400 | Taglines such as "I design products and the stories behind them." |
| Body | Sans | 16 / 26 | 400 | Max 60 characters per line |
| UI label | Sans | 13 / 18 | 600 | Pills, buttons |
| Caption | Sans | 12 / 17 | 500 | Secondary text colour |

## Components

Pill-shaped controls echo the badge tags. Focus rings are always visible (2px cobalt, 3px offset).

**Buttons**

| Variant | Background | Text | Hover |
|---|---|---|---|
| Primary | Ink | Paper | Cobalt background, white text |
| Accent | Cobalt | White | Slightly brighter |
| Ghost | Transparent, 1px line border | Ink | Mist background |

All buttons: Sans 600 / 15px, padding 12px 22px, pill radius, press state scales to 97%.

**Input field**

Sans 500 / 15px, padding 12px 14px, Mist background, 1px line border, 12px radius, minimum width 240px. On focus: Paper background and a 2px cobalt outline.

**Skill pills**

Sans 600 / 11px, padding 7px 11px, pill radius, white text.

| Pill | Background |
|---|---|
| Full-Stack & AI | `#15161A` |
| ESP32-S3 IoT | Rose |
| Agentic Systems | Sky |

**Badge**

White card, 20px radius, 1px line border, raised shadow. Inner panel is Mist with a 14px radius. Name set in Serif 56 / 46, first name in Ink, surname in Cobalt and indented 18px. Small labels in Sans 600 / 11px, Ink 3.

## Spacing and shape

**Spacing scale (4-point):** 4 · 8 · 16 · 24 · 40 · 72 px

**Radii**

| Name | Value | Use |
|---|---|---|
| Control | 12px | Inputs, panels |
| Card | 20px | Badge, raised cards |
| Pill | 999px | Buttons, tags |

## Accessibility and motion

- Keyboard focus is always visible.
- Layout adapts to mobile widths.
- Motion respects `prefers-reduced-motion`.
