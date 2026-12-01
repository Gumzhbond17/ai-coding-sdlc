---
version: alpha
name: Greenly Grocery
description: >-
  Warm, product-dense grocery storefront. A single honey-yellow accent on a
  white / light-grey canvas, rounded Quicksand headings over Google Sans text, emoji-as-product imagery,
  and horizontal carousels that keep every shelf one swipe away.
colors:
  # Brand & accent
  primary: "#f6b31b"
  primary-dark: "#e29d00"
  primary-soft: "#fff6e0"
  primary-border: "#f3d48a"
  on-primary: "#ffffff"
  on-primary-soft: "#4b3600"
  # Surface
  canvas: "#ffffff"
  surface: "#f5f5f5"
  card: "#ffffff"
  line: "#ececec"
  divider: "#dddddd"
  hero-start: "#e8edf1"
  hero-end: "#d6dee4"
  footer: "#1f1f1f"
  footer-line: "#333333"
  scrim: "rgba(31, 31, 31, 0.5)"
  # Text
  ink: "#1f1f1f"
  ink-2: "#4a4a4a"
  muted: "#8d8d8d"
  hero-ink: "#2e3a43"
  footer-text: "#bdbdbd"
  # Semantic
  link: "#2b6cd4"
  sale: "#e8412f"
  sale-dark: "#c4301f"
  success: "#2e9e5b"
  star: "#f6b31b"
  wish-idle: "#c9c9c9"
typography:
  display-lg:
    fontFamily: "Quicksand, Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.2
  display-md:
    fontFamily: "Quicksand, Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.2
  heading-lg:
    fontFamily: "Quicksand, Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.2px
  logo:
    fontFamily: "Quicksand, Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.3px
  heading-sm:
    fontFamily: "Quicksand, Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.3px
  body:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.5
  body-sm:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  nav:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.5
  caption:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.35
  button:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.5
  label:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.5
  label-caps:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0.3px
  micro:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0.8px
  micro-bold:
    fontFamily: "Google Sans, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: 10px
    fontWeight: 700
    lineHeight: 1.5
rounded:
  xs: 2px
  sm: 3px
  md: 4px
  lg: 6px
  xl: 8px
  full: 9999px
spacing:
  xxs: 4px
  xs: 6px
  sm: 8px
  md: 12px
  base: 16px
  lg: 22px
  xl: 24px
  section: 36px
  section-lg: 40px
  wrap: 1200px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  button-primary-added:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  button-primary-disabled:
    backgroundColor: "{colors.line}"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 32px
  button-category:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.md}"
    height: 34px
    padding: 0 18px
  button-light:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 9px 18px
  button-light-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 9px 18px
  arrow-button:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.md}"
    size: 24px
  arrow-button-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    size: 24px
  search-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: 42px
    padding: 0 12px
  qty-stepper:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-2}"
    borderColor: "{colors.line}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    height: 30px
    padding: 0 8px
  qty-stepper-lg:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.line}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 12px
  text-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px 0 34px
  badge-sale:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-primary}"
    typography: "{typography.micro-bold}"
    rounded: "{rounded.sm}"
    padding: 2px 6px
  badge-count:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.micro-bold}"
    rounded: "{rounded.xl}"
    height: 16px
    padding: 0 4px
  countdown-pill:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 5px 12px
  tab:
    textColor: "{colors.muted}"
    typography: "{typography.caption}"
    padding: 4px 0
  tab-active:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    padding: 4px 0
  breadcrumb:
    textColor: "{colors.muted}"
    typography: "{typography.body-sm}"
    padding: 18px 0
  gallery-thumb:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.surface}"
    rounded: "{rounded.md}"
    size: 72px
  gallery-thumb-active:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.primary}"
    rounded: "{rounded.md}"
    size: 72px
  perk-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 10px 14px
  category-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.lg}"
    padding: 10px
  product-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.lg}"
    padding: 16px
  promo-card:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 28px 22px
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 10px 18px
  button-outline:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.line}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 18px
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    borderColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 18px
  button-danger:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  button-danger-hover:
    backgroundColor: "{colors.sale-dark}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 26px
  dialog-overlay:
    backgroundColor: "{colors.scrim}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    padding: 16px 24px
  dialog-surface:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    width: 440px
  dialog-close:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    borderColor: "{colors.line}"
    rounded: "{rounded.md}"
    size: 28px
  footer:
    backgroundColor: "{colors.footer}"
    textColor: "{colors.footer-text}"
    typography: "{typography.body-sm}"
    padding: 40px 0 24px
---

# Greenly Grocery — DESIGN.md

## 1. Visual Theme & Atmosphere

Greenly is a **friendly, high-density grocery storefront**. The page reads like a well-stocked shelf: many products visible at once, each in a small, calm card, with one warm accent guiding the eye to what can be clicked or bought.

- **Canvas:** pure white (`{colors.canvas}` — #ffffff) for content, broken into bands of light grey (`{colors.surface}` — #f5f5f5) for the hero and alternating product sections.
- **Accent:** a single honey yellow (`{colors.primary}` — #f6b31b). It marks buttons, counters, active states and progress — never body text.
- **Urgency:** red (`{colors.sale}` — #e8412f) is reserved for discounts and expiring deals.
- **Imagery:** large emoji on soft pastel tiles stand in for product photography; they are decorative and always `aria-hidden`.
- **Density:** compact type (14px body, 11–13px metadata), 16px gaps, horizontal scroll-snap carousels instead of long vertical grids.
- **Mood:** fresh, approachable, practical — closer to a busy market stall than a luxury boutique.

## 2. Color Palette & Roles

### Brand & Accent
- **Primary** (`{colors.primary}` — #f6b31b): Primary CTAs (Add To Cart, Register Now, Shop by category), counter badges, active arrows, tab underline, progress fill, star rating.
- **Primary Dark** (`{colors.primary-dark}` — #e29d00): Hover state of primary buttons; nav-link hover; focus ring; promo headline.
- **Primary Soft** (`{colors.primary-soft}` — #fff6e0): Background of the membership promo card.
- **Primary Border** (`{colors.primary-border}` — #f3d48a): Dashed outline of the promo card.
- **On Primary** (`{colors.on-primary}` — #ffffff): Text and icons placed on primary, sale or ink fills. ⚠ White on `primary` is ~1.9:1 contrast — below WCAG AA. Labels on yellow stay bold and short; switch to `ink` if accessibility review requires it.
- **On Primary Soft** (`{colors.on-primary-soft}` — #4b3600): Body copy placed on the yellow side banner.

### Surface
- **Canvas** (`{colors.canvas}` — #ffffff): Default page background, header, nav, inputs.
- **Surface** (`{colors.surface}` — #f5f5f5): Hero band, alternate sections, search bar, category tiles.
- **Card** (`{colors.card}` — #ffffff): Product cards — they sit on surface bands so white reads as "lifted".
- **Line** (`{colors.line}` — #ececec): Hairline borders, header dividers, progress track, quantity stepper.
- **Divider** (`{colors.divider}` — #dddddd): The vertical divider inside the search bar.
- **Hero Start / End** (`{colors.hero-start}` → `{colors.hero-end}`): 110° gradient of the main hero banner.
- **Footer** (`{colors.footer}` — #1f1f1f) with **Footer Line** (`{colors.footer-line}` — #333333): The only dark surface on the page.
- **Scrim** (`{colors.scrim}` — ink at 50%): Backdrop behind an open dialog; dims the page without hiding it.

### Text
- **Ink** (`{colors.ink}` — #1f1f1f): Headings, prices, primary text.
- **Ink 2** (`{colors.ink-2}` — #4a4a4a): Navigation links, secondary copy, icons.
- **Muted** (`{colors.muted}` — #8d8d8d): Metadata — units, review counts, "sold" counts, inactive tabs, placeholder icons.
- **Hero Ink** (`{colors.hero-ink}` — #2e3a43): Hero headline on the cool grey gradient.
- **Footer Text** (`{colors.footer-text}` — #bdbdbd): Body text on the dark footer.

### Semantic
- **Link** (`{colors.link}` — #2b6cd4): Product titles (the only blue on the page) — signals "open product".
- **Sale** (`{colors.sale}` — #e8412f): "Save x%" badges, discounted price, countdown pill, form errors, active wishlist heart, destructive confirm button.
- **Sale Dark** (`{colors.sale-dark}` — #c4301f): Hover state of the danger button.
- **Success** (`{colors.success}` — #2e9e5b): "Added ✓" button state and form success message.
- **Star** (`{colors.star}` — #f6b31b): Rating stars (same value as primary, separate role).
- **Wish Idle** (`{colors.wish-idle}` — #c9c9c9): Un-pressed wishlist heart.

## 3. Typography Rules

### Font Family
Two Google Fonts, from `https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Quicksand:wght@300..700&display=swap`:

- **Quicksand** (variable 300–700) — `display-lg`, `display-md`, `heading-lg`, `logo`, `heading-sm`: headings, the wordmark, the hotline and the big detail-page price. Its rounded terminals carry the friendly market-stall mood.
- **Google Sans** (variable 400–700, italic, optical size 17–18) — every other token: body, nav, captions, buttons, labels, badges, card prices.
- Both fall back to the system stack (`-apple-system, Segoe UI, Roboto, Arial, sans-serif`).
- In the app they are self-hosted with `next/font/google` (`app/layout.tsx`) — no runtime request to Google, `display: swap`; Quicksand gets a size-adjusted fallback, Google Sans falls back to the system stack unadjusted. CSS reads them through `--font` (Google Sans) and `--font-heading` (Quicksand).

### Hierarchy

| Token | Size | Weight | Line height | Letter spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-lg}` | 30px | 700 | 1.2 | 0 | Hero headline, promo "15% OFF" |
| `{typography.display-md}` | 26px | 700 | 1.2 | 0 | Side banner headline |
| `{typography.heading-lg}` | 20px | 700 | 1.2 | -0.2px | Section titles ("Top Saver Today") |
| `{typography.logo}` | 20px | 700 | 1 | -0.3px | Wordmark |
| `{typography.heading-sm}` | 18px | 700 | 1.2 | 0.3px | Hotline number |
| `{typography.body}` | 14px | 400 | 1.5 | 0 | Default body |
| `{typography.body-strong}` | 14px | 700 | 1.5 | 0 | Prices, footer headings |
| `{typography.body-sm}` | 13px | 400 | 1.5 | 0 | Search input, banner copy, toast, footer |
| `{typography.nav}` | 13px | 600 | 1.5 | 0 | Main navigation links |
| `{typography.caption}` | 12px | 400 | 1.35 | 0 | Product titles, section links, tabs, inputs |
| `{typography.button}` | 12px | 700 | 1.5 | 0 | Button labels, active tab |
| `{typography.label}` | 11px | 400 | 1.5 | 0 | Unit, reviews, sold count, countdown |
| `{typography.label-caps}` | 11px | 700 | 1.5 | 0.3px | UPPERCASE: category button, search select |
| `{typography.micro}` | 10px | 400 | 1.5 | 0.8px | UPPERCASE brand eyebrow on brand cards |
| `{typography.micro-bold}` | 10px | 700 | 1.5 | 0 | Sale badge, counter badge |

### Principles
- Weight does the work: **700 for anything that is a price, a heading or a button**; 400 for everything else; 600 only for nav.
- Uppercase is limited to `label-caps` and `micro` and always paired with positive letter spacing.
- Large headings get slightly negative tracking (-0.2 to -0.3px); small caps get positive tracking.
- Numbers that tick (countdown) use `font-variant-numeric: tabular-nums`.

## 4. Component Stylings

### Buttons
- **Primary** (`button-primary`): yellow fill, white 12px/700 label, 4px radius, 36px tall, full-width inside cards. Hover → `primary-dark`. After adding to cart → `success` with "Added ✓" for 1.2s.
- **Large** (`button-primary-lg`): 44px tall with a 14px/700 label — only for the single main action of a page (Add To Cart on product detail). Same colours and states as primary.
- **Disabled** (`button-primary-disabled`): `line` fill with `muted` label, no hover, `cursor: not-allowed`, native `disabled` attribute. Used for "Out of stock" — the label says why it is disabled.
- **Category** (`button-category`): yellow, 34px tall, UPPERCASE `label-caps`, hamburger icon on the left.
- **Light** (`button-light`): white pill-ish block on hero banners with a soft shadow; hover inverts to ink background / white text.
- **Arrow** (`arrow-button`): 24×24 white square with hairline border; hover and active → yellow fill.
- **Outline** (`button-outline`): white, hairline `line` border, ink 12px/700 label, 36px tall. The secondary action next to a primary or danger button (Cancel); hover inverts to ink.
- **Danger** (`button-danger`): same shape as primary in `sale` red, hover `sale-dark`. Only for destructive confirmations, never as a general CTA.

### Cards & Containers
- **Product card** (`product-card`): white, 16px padding, 6px radius, transparent 1px border. Hover / featured → `line` border + card shadow, and the quantity stepper + Add To Cart button are revealed.
  - Image tile: 1:1, pastel background, 72px emoji.
  - Order: brand (11px/700) → title (`link` blue, 12px) → stars → unit → price → optional progress + "Sold x/y".
- **Category tile** (`category-tile`): grey tile, ratio 1:1.1, 38px emoji over a 12px/600 label. Hover / active → white + shadow + lift 3px.
- **Brand card**: 16:10 gradient thumb with 72px emoji, `micro` eyebrow, 13px/700 title.
- **Product gallery** (`gallery-thumb`): main image tile (pastel, hairline `line` border, `rounded.lg`, 16:10) above a row of 72px thumbnail buttons on `surface`; the selected thumb turns white with a `primary` border (`aria-pressed`). Thumbs are buttons with `aria-label="Show …"`; the emoji inside stays `aria-hidden`.
- **Promo card** (`promo-card`): soft-yellow, dashed `primary-border` outline, centered, holds the signup form.

### Inputs & Forms
- **Search bar** (`search-bar`): grey 42px capsule = category `<select>` (label-caps) | divider | input | icon button.
- **Text input** (`text-input`): white, 1px `line` border, 40px tall, 34px left padding for a 14px leading icon. Focus → border `primary`, no outline glow.
- **Quantity stepper** (`qty-stepper`): 30px tall, `line` border, − / input / + with 26px buttons. Value is clamped to 1–99 (and to stock when known) on blur and on every step.
- **Large stepper** (`qty-stepper-lg`): 44px tall version with 36px buttons and a 14px/700 value; always sits next to `button-primary-lg` so both share one height.
- **Form message**: 12px, `sale` for errors, `success` for confirmation.

### Badges & Indicators
- **Sale badge** (`badge-sale`): red, 10px/700 "Save 15%", 3px radius, pinned top-left of the card.
- **Counter badge** (`badge-count`): yellow 16px pill on header icons.
- **Countdown pill** (`countdown-pill`): red, tabular numbers, `⏱ Expires in: HH : MM : SS`.
- **Progress bar**: 4px track in `line`, fill in `primary`.
- **Wishlist heart**: `wish-idle` → `sale` when pressed (`aria-pressed`).

### Tabs
- `tab`: muted 12px text with a transparent 2px bottom border. `tab-active`: ink, 700, `primary` underline.

### Navigation
- Top bar 76px: logo · search · hotline · account / wishlist / cart.
- Main nav 50px: Category button · scrollable link row (13px/600, chevron) · "Recently Viewed" right-aligned.
- **Breadcrumb** (`breadcrumb`): muted 13px trail with `/` separators, links `ink-2` (hover `primary-dark`), current page `ink` 600 (it is navigation) with `aria-current="page"`, wrapped in `<nav aria-label="Breadcrumb">`. Truncates the last item with an ellipsis instead of wrapping.

### Lists
- **Perk row** (`perk-row`): grey rounded row with a 16px leading emoji and `body-sm` copy (e.g. "🚚 Same-day delivery before 2 PM"). Stacked with 8px gaps; informational only, never clickable.

### Feedback
- **Toast** (`toast`): ink background, white 13px, bottom-center, slides up 120px over 0.3s, auto-hides after 1.8s.
- **Loading placeholder**: while a section fetches its data, its track shows flat blocks the size of the real tiles (product card, category tile, brand card) in `surface` on white bands and white on `surface` bands. No shimmer or animation; the blocks are `aria-hidden` with one visually hidden "Loading …" status. The hero keeps its two empty banners so the layout never jumps.
- **Load error**: a muted 13px "Couldn't load …" line with an outline "Try again" button in place of the section's tiles; the rest of the page keeps working.

### Dialog / Modal
- **Overlay** (`dialog-overlay`): full-viewport layer filled with `{colors.scrim}` (ink at 50%) that centers the surface. Clicking it dismisses the D; it has no close affordance of its own.
- **Surface** (`dialog-surface`): white `{colors.card}` card, `{rounded.lg}` (6px, the same radius as every other card — a dialog is not a special shape), `{spacing.xl}` (24px) padding, max-width 440px. Carries the Overlay shadow — the one place elevation means "above everything else" rather than hover.
- **Header**: flex row — title in `{typography.heading-lg}` (20px/700) on the left, the close button on the right, `{spacing.md}` (12px) below.
- **Close** (`dialog-close`): 28px white square with a hairline `line` border and a muted ✕ — the same shape as `arrow-button`, reused rather than a new icon-button style. Always has `aria-label="Close"`.
- **Body**: main copy in `{typography.body}` / `ink`; an optional supporting line in `{typography.body-sm}` / `muted`, 8px below.
- **Footer**: flex row, right-aligned, `{spacing.sm}` (8px) gap, `{spacing.xl}` (24px) above. Standard = `button-outline` (Cancel) + `button-primary` (Confirm, rightmost). Never two filled buttons in one dialog.
- **Danger variant**: for destructive confirmations ("Remove item", "Clear cart") the confirm button becomes `button-danger` (`sale` red, hover `sale-dark`). Everything else stays the same — the red button alone signals the risk.
- **Behaviour**: native `<dialog>` opened with `showModal()` — focus moves inside and is trapped, `Esc`, ✕ or an overlay click closes it, focus returns to the trigger, the page behind stops scrolling. The title is linked with `aria-labelledby`.
- **Motion**: surface rises 8px and fades in, overlay fades in, both over 0.2s; disabled under `prefers-reduced-motion`.
- **Use for** confirmations and short tasks that block the flow (save address, remove item). Use a toast for non-blocking feedback.

## 5. Layout Principles

### Spacing System
Base unit is loose (4px family) but the working scale is:

| Token | Value | Typical use |
|---|---|---|
| `{spacing.xxs}` | 4px | Icon–text gaps, arrow group gap |
| `{spacing.xs}` | 6px | Arrow spacing, small inline gaps |
| `{spacing.sm}` | 8px | Logo gap, footer list gap |
| `{spacing.md}` | 12px | Input padding, card inner gaps |
| `{spacing.base}` | 16px | Grid gap, card padding, page gutter |
| `{spacing.lg}` | 22px | Nav link gap, section-head margin |
| `{spacing.xl}` | 24px | Hero / saver / footer column gap |
| `{spacing.section}` | 36px | Vertical section padding |
| `{spacing.section-lg}` | 40px | Hero bottom, footer top |
| `{spacing.wrap}` | 1200px | Max content width |

### Grid & Container
- `.wrap`: max 1200px, centered, 16px side gutter.
- Hero: 2fr / 1fr. Top Saver: carousel + 270px promo column.
- Carousels are CSS grid with `grid-auto-flow: column`, scroll-snap, hidden scrollbars. Visible columns: categories 8, brands 4, products 4 (Top Saver) or 6 (Best Seller / Just Landing).

### Whitespace Philosophy
Dense inside, generous between. Cards and tiles are tight; separation comes from **36px section bands** and alternating white / grey backgrounds rather than large margins.

## 6. Depth & Elevation

| Level | Value | Use |
|---|---|---|
| Flat | none | Default cards, tiles, sections |
| Hairline | `1px solid {colors.line}` | Header, nav, inputs, arrows |
| Raised | `0 2px 6px rgba(0,0,0,.06)` | Light buttons on hero banners |
| Card | `0 10px 30px rgba(0,0,0,.08)` | Hovered / featured product card, active category tile |
| Floating art | `drop-shadow(0 22px 24px rgba(0,0,0,.18))` | Hero emoji illustrations |
| Overlay | `0 20px 50px rgba(0,0,0,.18)` | Open dialog above the scrim |

Elevation is **interactive feedback**, not decoration: a surface only gains the card shadow when it is hovered, focused or featured.

### Shapes
| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 2px | Progress bar |
| `{rounded.sm}` | 3px | Sale badge |
| `{rounded.md}` | 4px | Buttons, inputs, arrows, image tiles |
| `{rounded.lg}` | 6px | Cards, banners, search bar, toast, dialog |
| `{rounded.xl}` | 8px | Logo mark, counter pill |
| `{rounded.full}` | 9999px | Reserved for circular avatars / dots |

## 7. Do's and Don'ts

### Do
- Use `primary` for exactly one action per card or block.
- Keep product titles in `link` blue so they read as "open detail".
- Put prices in 700 weight; show the old price as `<del>` in `muted` next to a `sale`-red price.
- Hide decorative emoji from assistive tech (`aria-hidden`) and give icon-only buttons an `aria-label`.
- Use white cards on `surface` bands so they read as lifted without a shadow.
- Respect `prefers-reduced-motion` — disable transitions and smooth scroll.

### Don't
- Don't use yellow for body text — #f6b31b on white fails contrast; it is a fill colour.
- Don't introduce a second accent hue; green is only for success feedback.
- Don't add shadows to static elements; shadow means "interactive right now".
- Don't use radii above 8px on rectangular UI — the system is soft, not bubbly.
- Don't add font families beyond Quicksand and Google Sans, and don't load them from a runtime `<link>` / `@import` in the app — use `next/font` so they stay self-hosted.
- Don't use red for anything other than discounts, urgency, errors or destructive confirmations.

## 8. Responsive Behavior

### Breakpoints
| Name | Width | Changes |
|---|---|---|
| Desktop | > 1024px | Full layout, 8 category / 6 product columns |
| Tablet | ≤ 1024px | Hotline hidden; 6 category / 4 product columns; promo drops below carousel |
| Mobile | ≤ 768px | Search wraps to its own row; cart text + Recently Viewed hidden; hero stacks; 4 category / 2 product columns; brand cards 70% wide; footer 2 columns |
| Small | ≤ 420px | 3 category columns; search category select hidden; dialog actions stack full width |

### Touch Targets
Icon buttons are at least 28px; primary buttons 36px tall; quantity buttons 26×30px. On mobile, carousels are swipeable — arrows remain for pointer users.

### Collapsing Strategy
Never wrap product grids vertically — carousels shrink their visible column count and stay horizontally scrollable. The one exception is the paged Search Results grid (§10). Navigation links scroll horizontally instead of collapsing into a menu.

## 9. Agent Prompt Guide

### Quick Color Reference
- Accent / CTA: `#f6b31b` (hover `#e29d00`)
- Text: `#1f1f1f` / `#4a4a4a` / `#8d8d8d`
- Surfaces: `#ffffff` / `#f5f5f5`, hairline `#ececec`
- Sale: `#e8412f` · Success: `#2e9e5b` · Link: `#2b6cd4`

### Example Prompts
- "Build a product card using Greenly DESIGN.md: white card on `surface`, 1:1 pastel emoji tile, brand 11px/700, blue 12px title, stars, unit, bold price, and a hover-revealed quantity stepper + full-width `button-primary`."
- "Add a 'Flash Deals' section: `heading-lg` title, muted section link, red `countdown-pill`, arrow buttons on the right, and a 4-column scroll-snap carousel of product cards."
- "Create a checkout summary panel in Greenly style: white card, hairline rows, `body` labels, `body-strong` totals, discount line in `sale`, and a full-width primary 'Place order' button."
- "Add a 'Remove item?' confirmation using the Greenly Dialog / Modal spec: `dialog-surface` over `dialog-overlay`, `heading-lg` title + `dialog-close`, `body` copy with a `muted` supporting line, and a footer of `button-outline` Cancel + `button-danger` Remove, opened with `showModal()`."
- "Build the product detail page from DESIGN.md §10: breadcrumb, product gallery with thumbnails + purchase info with a large buy row, Description / Details / Reviews tabs, and a 'You may also like' product carousel — reuse existing components and spec any new one here first."

## 10. Page Patterns

### Product Detail
- **Route**: `/products/[id]` inside the storefront chrome (header, main nav, footer); every product title on a card links here.
- **Breadcrumb**: Home / Category / Product, using `breadcrumb`, directly under the main nav.
- **Top area**: on the white canvas (no band), two columns 1fr / 1fr with a 40px gap — gallery left, purchase info right, aligned to the top. The gallery's hairline border separates it; the info column has no card.
- **Gallery**: product gallery with a 160px emoji in the main tile, `badge-sale` pinned top-left, and 4 thumbnails (product, packaging, label, serving suggestion). No wishlist heart on the image — it lives in the buy row.
- **Purchase info**: brand (11px/700) → title in `display-md` `ink` (not link blue — the user is already on the detail) → stars (16px) + "4.0 · 8 reviews" → price row → short description in `body` / `ink-2` → sold progress → buy row → hairline divider → facts list → optional perk rows.
- **Price row**: price in `display-md`; when discounted it is `sale` red with the old price as `<del>` in `muted`, a `badge-sale`, and a `countdown-pill` below for the deal.
- **Sold progress**: "Sold: x/y" in `label` with "— almost gone" from 75%, over a 4px progress bar, max 370px wide; hidden for untracked stock.
- **Buy row**: `qty-stepper-lg` + `button-primary-lg` (up to 300px) + a 44px borderless wishlist heart, on one line, with a `label` line total under it.
- **Facts list**: SKU, Category (link to the category), Unit, Availability — key in `body-strong` `ink`, value in `body` `ink-2`, 8px apart.
- **Availability**: "In stock"; `sale` "Only N left" when 5 or fewer (urgency); "Out of stock" in `sale` turns Add To Cart into `button-primary-disabled` and shows a `button-outline` "Notify me" that opens a Dialog with an email `text-input`.
- **Info tabs**: Description / Details / Reviews with `tab` / `tab-active` (arrow keys move between tabs) on the white canvas, panel framed by a hairline `line` border. Details is a hairline-row key/value table; Reviews shows the average in `display-lg`, stars, count, and one 4px bar per star level in the progress-bar style.
- **Related**: "You may also like" — a `heading-lg` carousel of product cards from the same category first, then the same section, 6 columns, on a `surface` band so the white cards read as lifted.
- **Responsive**: ≤ 768px the columns stack (gallery first), the emoji drops to 120px, thumbnails to 60px, and Add To Cart fills the row between stepper and heart.

### Search Results
- **Route**: `/search` inside the storefront chrome. The header search bar submits here as a GET form (`q`, `category`); category tiles, section "All Offers" links and banner CTAs link here with `category`, `section` or `sort`.
- **Breadcrumb**: Home / Search, using `breadcrumb`, directly under the main nav.
- **Head**: `heading-lg` title — `Results for "q"` when there is a keyword, otherwise the category or section name, else "All products" — followed by a muted `label` count ("12 products").
- **Refine bar**: one row on the white canvas — keyword `text-input` with a search icon, category select, sort select (Relevance, Price: low to high, Price: high to low, Top rated, Biggest discount) and a `button-primary` "Search", the only yellow action on the page. Selects share the `text-input` look (40px, hairline `line` border, `primary` border on focus). Wraps to two rows at ≤ 768px.
- **Results grid**: product cards on a `surface` band, 6 columns (4 at ≤ 1024px, 2 at ≤ 768px), 16px gaps. Unlike carousels the grid wraps rows, because results are paged rather than scrolled sideways. 12 results per page.
- **Pagination**: centered row under the grid of `arrow-button`-shaped page links (‹ 1 2 3 ›); the current page uses the active yellow fill with `aria-current="page"`; prev/next are omitted at the ends; the row is hidden when there is one page.
- **Empty state**: centered muted `body` line "No products match your search." with a `button-outline` "Clear filters" link to `/search`.
- **Loading**: the page is a static shell; results are fetched from `GET /api/products` in the browser. Until they arrive the count reads "Searching…" and the grid shows 12 loading placeholders.
