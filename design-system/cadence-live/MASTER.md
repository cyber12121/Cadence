# Cadence Live Design System (`MASTER.md`)

> Derived using the **UI/UX Pro Max** skill (`material-you-md3-mobile` + UX Guidelines + Pro Rules) while preserving Cadence Live's calm adult brand identity, offline CSP (system/Roboto only, inline SVGs only), and WCAG AA/AAA light & dark contrast parity.

## Brand & Style Direction
- **Style:** Material 3 Expressive (Mobile) — calm tonal surfaces, contrasting rounded shapes (`12 / 16 / 28 / pill`), zero harsh drop shadows except floating sheets/toasts.
- **Typography:** System / Roboto (no external fonts per CSP). Base `16px` / `1.5` line-height, headings `1.25` with `text-wrap: balance`, tabular numerals (`font-variant-numeric: tabular-nums`) on clocks/counts/metrics.
- **Scale:** `--t12` (12px), `--t14` (14px), `--t16` (16px), `--t20` (20px), `--t24` (24px), `--t32` (32px). Weights: `400`, `500`, `700`.
- **Spacing:** 4/8dp rhythm (`--s4`, `--s8`, `--s12`, `--s16`, `--s24`, `--s32`). Minimum tap target `48×48px`.
- **Motion:** M3 emphasized easing `cubic-bezier(0.2, 0, 0, 1)` (`--press: 120ms`, `--enter: 220ms`), stable tonal state layers (no layout-jitter scaling), explicit `transition` properties (no `transition: all`), disabled completely under `prefers-reduced-motion: reduce`.

## Semantic Color Tokens (Verified Light & Dark Contrast ≥ 4.5:1 for Text)
- **Surfaces:** `--paper`, `--white` (cards/nav), `--surface` (recessed/inputs/hover).
- **Text:** `--ink`, `--gray`, `--on-dark`, `--on-dark-muted`.
- **Brand & Accents:** `--primary` / `--on-primary`, `--teal`, `--pale`, `--dark`, `--lime`, `--secondary` / `--on-secondary`, `--accent-dot`.
- **Semantic & States:** `--danger` / `--danger-fill` / `--on-danger` / `--error`, `--warn`, `--focus`, `--scrim`, `--spin-track`, `--outline-subtle`, `--state-speaking`, `--state-muted`, `--state-thinking` (brand-harmonized mint, no stray purple).
- **Hero Progress:** `--hero-sheen`, `--hero-track`, `--hero-partial`.

## Layout, Safe Areas & Accessibility
- **Safe Areas:** All fixed/edge surfaces (`main`, `nav`, `.sessionActions`, `.sheet`, `#toast`, `#reader`) respect `env(safe-area-inset-*)`.
- **Focus Not Obscured (WCAG 2.2 AA):** `scroll-padding-bottom` on `html` clears the bottom navigation bar; `scroll-padding-top` on `.sheet` and `#reader` clears sticky headers/tabs.
- **Compact Labels:** `.pill` and `.levelchip` stay whole (`white-space: nowrap`) with `font-variant-numeric: tabular-nums`.
- **Disabled Clarity:** Global `button:disabled, input:disabled, select:disabled, textarea:disabled` dims to `0.5` with `cursor: not-allowed`.
- **Icons:** Inline SVGs only (`aria-hidden="true"` when decorative); no emojis as structural icons.
