# Design System — LetMeFind

## Visual Theme

**Developer console for hotel research** — near-black canvas, soft off-white ink, one green accent as a cursor.
Draws from [dev.fun](https://dev.fun/), Tinybird/Depot console systems, and dark-mode readability guidance — adapted for a travel research agent, not poker neon.

Color strategy: **restrained** — graphite neutrals + one green accent ≤12%.

## Color

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#0A0A0A` | Page canvas |
| `--surface` | `#121212` | Panels |
| `--surface-2` | `#1A1A1A` | Nested chrome |
| `--surface-3` | `#242424` | Raised cards |
| `--border` | `#2E2E2E` | Hairline edges (not soft white glow) |
| `--ink` | `#E8E8E0` | Primary text (~87% — avoids halation) |
| `--ink-bright` | `#F5F5F0` | Display / brand |
| `--muted` | `#8D8D85` | Secondary text |
| `--accent` | `#3ECF8E` | Single filled CTA / live cursor |
| `--accent-soft` | `#7AEBB0` | Links / labels |
| `--danger` | `#E07A7A` | Errors |

Elevation via **surface ladder + hairline borders**, not drop shadows. Optional inset top highlight only.

## Typography

- UI: **Geist** — body (slight +tracking on dark), controls
- Display: **Doto** — brand + section headlines (lowercase, tight tracking)
- Mono: **Geist Mono** — labels, brackets `[pipeline]`, prompts, logs
- Body line-height ~1.6–1.7; display letter-spacing ~−0.03em

## Layout & chrome

- Max width: `72rem` (6xl)
- Nav: bracket labels `[home] [concierge] [history]`; active = soft accent fill
- Section markers: `▸ the problem`
- CTAs: one filled green per view; ghosts elsewhere; arrows `→` / `↗`
- Search: **terminal frame** (chrome bar + `~/ask` + ready state)
- Radius: `0.25rem`
- Cards only for interactive results / history

## Motion

- Ease: `cubic-bezier(0.16, 1, 0.3, 1)`
- Cursor blink on brand / locked prompt
- Live status pulse on hero badge
- Respect `prefers-reduced-motion`

## Do / Don't

Do: soft off-white ink; charcoal ladder; mono tech labels; terminal frames; brand-first hero.
Don't: pure `#fff` body text, purple gradients, cream editorial stacks, glassmorphism stacks, neon glow washes, Press Start fonts.
