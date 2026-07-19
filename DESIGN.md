# Design System — LetMeFind

## Visual Theme

**Cartographic research desk** — late-evening graphite, mineral sea-glass accent, editorial type. Feels like a research tool for travelers, not a neon AI SaaS landing page.

Color strategy: **restrained** — tinted neutrals + one accent ≤10%.

## Color

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#0A0E12` | Page background |
| `--surface` | `#12181F` | Panels / raised surfaces |
| `--surface-2` | `#1A222B` | Nested / hover surfaces |
| `--border` | `rgba(232,236,233,0.12)` | Hairline borders |
| `--ink` | `#E8ECE9` | Primary text |
| `--muted` | `#8A9590` | Secondary text |
| `--accent` | `#4DB89A` | Primary CTA / focus (mineral, not neon) |
| `--accent-soft` | `#8FD4BF` | Links / highlights |
| `--danger` | `#E07A7A` | Errors |
| `--success` | `#5CB89A` | Confirmed tx |

Do not use purple gradients, cream/sand bodies, Tailwind-blue `#3B82F6`, neon mint glows, or multi-layer glass.

## Typography

- UI: **Bricolage Grotesque** — brand mark, nav, controls
- Display: **Instrument Serif** — section headlines, quotes, Top Match explanation
- Mono: **JetBrains Mono** — addresses, hashes, credit amounts, confidence %
- Landing brand: `clamp(3.5rem, 11vw, 6rem)`, tracking `-0.035em`
- Body: ~1rem / 1.55, max ~54ch on marketing

## Layout

- Max content width: `72rem` (6xl)
- Landing: full-bleed hero photograph; brand is the dominant first-viewport signal
- Marketing sections: **varied compositions** (split grids, quote-forward, definition rows) — not identical H2 + stripe-list stacks
- Cards only for interactive result / history items
- Search results: featured Top Match (explanation-first), then compact rows
- Radius: `0.5rem` (desk-sharp, not soft-app)

## Components

- **Primary button**: solid accent, dark ink text
- **Secondary button**: 1px border, transparent fill
- **Panel**: solid `--surface` + border (no glass stacks)
- **Search (hero)**: solid dark panel over photograph — light opacity, not heavy blur glass
- **Nav active**: underline with accent, not filled pills
- **Toast**: bottom-right, surface panel, explorer link

## Motion

- Ease: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo)
- Landing: brand + search field reveal only
- Top Match: single reveal
- Respect `prefers-reduced-motion: reduce`

## Do / Don't

Do: hero-level brand; serif for editorial moments; quiet credit ledger rows; explain why a hotel won.
Don't: accent side-stripe chip grids, `01`/`02`/`03` mono stacks, glassmorphism, gradient text, pill spam, hero metric strips, neon mint wash.
