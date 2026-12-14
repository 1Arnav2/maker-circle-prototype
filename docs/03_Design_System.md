# 03 · Design system: match the Incraftibles deck

Source: the team deck (midterm v3.4 theme). Colors were sampled from the slide files. The prototype and the film must look like they come from the same project as the slides.

## 1. Color tokens (the only colors allowed)
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#EEECE1` | Page and app background (cream) |
| `--surface` | `#FAF9F5` | Normal cards (steps, helpers, options) |
| `--red` | `#C0504D` | Accent: solid highlight card, primary buttons, current step, Nudgy, "help is here" |
| `--red-deep` | `#B7423E` | Pressed state, title band, Finish screen background |
| `--ink` | `#0D0D0D` | All text, icons, outlines |
| `--ink-muted` | `#5C5A52` | Secondary text, timestamps |
| `--line` | `#D9D6C8` | Dividers, empty borders |
| `--disabled` | `#BDB9AA` | Disabled buttons, "Full tonight" helper |

Meaning rule: **red means help is here or this is the one thing to do.** Never use red for decoration or errors. (Errors are not shown in the demo; if needed, use ink text with an outline.)

## 2. Type
| Role | Font | Size / weight | Case |
|---|---|---|---|
| Wordmark ("THE INCRAFTIBLES") | Custom team wordmark, **image only**: `public/img/incraftibles-logo-{red,ink,cream}.png` (transparent, cropped from the deck title slide). Never typeset it | Height 18 px in the phone-frame footer, 40 px on Finish | n/a |
| Display (screen titles, verdict, closing line) | **Bungee** (Google Fonts, OFL), the deck's heading font | 26 to 30 px | ALL CAPS, letter-spacing 0.01em |
| Label (card headers, stepper, buttons) | **Bungee** | 13 to 15 px | ALL CAPS |
| Body (card text, Nudgy messages, recap) | **Space Mono** (Google Fonts, OFL), matching the deck's typewriter-style body text | 14 to 15 px, regular, line-height 1.45 | Sentence case |
| Meta (time, "asks left") | Space Mono | 12 px | Sentence case |

Load both with `next/font/google` (Bungee weight 400; Space Mono 400 and 700). Next.js self-hosts them at build time, so they work offline at runtime. Bungee is wide: keep display lines to 2 lines max at 390 px and shrink to 24 px if a title wraps to 3.

## 3. Layout
- **Phone frame:** 390x844, radius 36 px, 1.5 px `--ink` border, centered on `--bg`, 24 px page padding at desktop. On real phones (<500 px wide) the frame disappears and the app is full-bleed.
- **Spacing scale:** 4, 8, 12, 16, 24, 32. Screen padding 20. Card padding 16. Gap between cards 12.
- **Radius:** cards 14, buttons 12, pills 999.
- **Shadow:** none, except bottom sheets: `0 -8px 24px rgba(13,13,13,0.08)`.
- **Grid of the deck:** each slide row has one solid red card next to off-white cards. Repeat this: on any screen, **at most one solid red card is visible at a time** (the thing that matters now).

## 4. Components
| Component | Spec |
|---|---|
| Stepper | 4 segments: SCOPE · BUILD · CIRCLE · FINISH. Current: solid red, cream text. Done: red outline + check. Future: `--line` outline, muted text. Height 36 |
| Primary button | Full width, height 52, `--red` fill, cream ALL CAPS label. Disabled: `--disabled` fill |
| Secondary button | Height 44, transparent, 1.5 px `--ink` outline, ink label |
| Text button | Mono 13 px, underline, ink (used for "Reset demo", "Not yet") |
| Card | `--surface`, 1 px `--line` border, radius 14 |
| Highlight card | `--red` fill, cream text (verdict, "Yours" post when matched is outline-only) |
| Pill tag | 1.5 px `--red` outline, red mono text 12 px, matching the deck's "7 POWERS" tags |
| Nudgy card | Bottom sheet, `--surface`, left 4 px red bar, lamp icon in red at top left, mono message, two buttons |
| Lamp icon | lucide `lamp-desk`, stroke 1.75, `--red`. Used only for Nudgy and risky steps |
| Helper card | Avatar (line-art circle), name in label font, skill pills, "N asks left tonight" in meta. Full: grayed, "Full tonight" |
| Board section | Label header (NEED EYES · HEADS DOWN · UNBLOCKED) with count, stacked cards |
| Recap timeline | Vertical line in `--line`, red dots for done events, mono text |

## 5. Illustration style
- Line art in `--red` on `--bg`, same as the deck's interviewee avatars and the demo-film strip on slide 14.
- Stroke 2 px, rounded caps, no fills except cream.
- Needed assets, **drawn by Claude Code as inline SVG components** in `src/components/art/` (no external images, no AI image generation): Maya avatar, 4 helper avatars (Sam, Priya, Leo, Dana), 3 other-maker avatars (Jo, Ravi, Kim), parts illustration (pine board, hand saw, drill, wood glue bottle, screws, sandpaper), checkpoint illustration (dry-fit stool, legs clamped, standing level), "First finish" badge (a ribbon or seal with the text in Bungee).
- Avatar style: simple head-and-shoulders, 2 px red stroke, cream fill, distinct by hair shape and one accessory each (glasses, beanie, headband, earring). Faces: dots for eyes, one curved line for a smile. Keep each SVG under 40 lines.
- The film team may later swap in avatars exported from the film's character sheet. Keep every avatar behind one `<Avatar name="sam" />` component so a swap touches one file.

## 6. Motion
- Screen change: 180 ms fade + 8 px slide up.
- Nudgy sheet: 220 ms slide up, ease-out.
- Card moving columns on the board: 250 ms layout animation (Framer Motion `layout`), so the audience sees it move.
- Scope "Checking your parts..." state: three pulsing dots in red for 1.2 s.
- No confetti. The Finish badge scales from 0.9 to 1 once.

## 7. Copy rules
- Short, plain words. Max 12 words per line of body copy.
- Headings ALL CAPS; body sentence case.
- No em dashes. Use "·" to separate meta items.
- Nudgy speaks in first person, kindly, never in commands: "Want a quick check first?" not "Check this first."
