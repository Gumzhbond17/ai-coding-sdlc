# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## House rule

If says "Vientiane" and typping back to "LAOS"

## Definition of done

Before finishing any task, and always before a commit, run `npm run lint` and `npm test` and make both exit 0. Fix what fails, don't skip it. A PreToolUse hook (`.claude/hooks/pre-commit-gate.mjs`) enforces this for `git commit` by blocking the commit if either one fails.

## Commands

```bash
npm run dev              # Next dev server, http://localhost:3000
npm run build            # production build (also runs type-check); must pass before calling work done
npm run start            # serve the production build
npm run lint             # ESLint (next core-web-vitals + typescript)
npx tsc --noEmit -p .    # type-check only
npm run storybook        # Storybook on :6006 (stories: app/**/*.stories.tsx)
npm run build-storybook  # static Storybook in storybook-static/
npm test                 # Vitest: backend unit + integration tests
npm run test:unit        # only tests/unit (pure logic, no DB)
npm run test:integration # only tests/integration (route handlers → throwaway SQLite file)
npm run test:report      # + coverage; HTML in reports/tests/index.html and reports/coverage/
npm run test:e2e         # next build + Playwright E2E (e2e/*.spec.ts), projects desktop-chromium + mobile-chromium
npm run test:e2e:report  # = npx playwright show-report (playwright-report/, pass/fail per project)
npm run db:reset         # delete data/greenly.db; the next request reseeds it
node .claude/skills/seed-data/scripts/seed.mjs check|status|reset  # validate lib/catalog.ts | DB in sync? | reseed + verify
```

Onboarding, reseeding and seed-data edits follow the `seed-data` skill (`.claude/skills/seed-data/SKILL.md`), which also records the current seed baseline that tests pin.

Backend tests use Vitest (`vitest.config.mts`, two projects). Unit tests import `lib/*` directly. Integration tests call the `app/api/*/route.ts` handlers, and `tests/setup/integration.ts` gives each test file its own temp `DATABASE_PATH` (seeded by `lib/db.ts`) and stubs `next/cache`. Wrap writes in a rolled-back transaction so the seed stays intact. `tests/integration/openapi-contract.test.ts` validates every `/api/*` response against `openapi.yaml` (Ajv, via `tests/helpers/openapi.ts`) and fails if a new `route.ts` is missing from its `HANDLERS` map or from the spec; `tests/unit/openapi.test.ts` fails if `/api/products` parameters drift from `lib/product-query.ts`. `test-report.md` summarises the last run. Frontend coverage is the Playwright suite in `e2e/` (`playwright.config.ts`): it starts `next start` on :3100 with its own `DATABASE_PATH=data/e2e.db`, so build first (`npm run test:e2e` does). `shopping-flow.spec.ts` is the main acceptance flow (search → product → add to cart); `regression.spec.ts` pins fixed bugs and seed-baseline edge cases. Query by role and scope product-page queries to `.pdp-info` (related cards repeat the same buttons). Unknown product ids are a soft 404 (200 + `noindex` on first hit), so assert the 404 UI, not the status. Storybook also has the `Behaviour` play function in `app/ui/dialog.stories.tsx`.

## Next.js 16 — read the bundled docs first

This is Next 16.4 with `cacheComponents` and `partialPrefetching` enabled (see `AGENTS.md`). APIs differ from older versions: check `node_modules/next/dist/docs/` before writing routing/caching code. Consequences already handled in this repo:
- `params` is a Promise; dynamic routes use `generateStaticParams` (must return ≥1 entry) and `PageProps<"/route">` types.
- `dynamicParams` / `dynamic` / `revalidate` segment configs are **not available**; unknown ids call `notFound()`.
- Anything non-deterministic in the static shell needs `"use cache"` (e.g. `CurrentYear` in `app/ui/footer.tsx`) or a client component with a fixed server snapshot (`app/ui/countdown.tsx`).
- Client navigation keeps the previous page mounted but hidden, so DOM queries in browser tests must be scoped to the current page.

## Architecture

**DESIGN.md is the source of truth for the design system.** Its YAML front matter holds tokens (`colors`, `typography`, `rounded`, `spacing`, `components`) and its markdown body holds the prose spec. `lib/design.ts` parses both; `/design` (`app/design/page.tsx`) renders the style guide entirely from it, so editing DESIGN.md updates that page with no code change. `next.config.ts` adds a Turbopack rule that imports `*.md` as text (typed in `types/markdown.d.ts`).

Conventions `/design` relies on:
- Component token names ending in `-hover|-active|-added|-pressed|-focus|-disabled` are grouped as variants of the base token.
- A token card's note is the **first** bullet in "## 4. Component Stylings" containing `` `token-name` `` in backticks, written as `- **Name** (\`token\`): …`. Keep other bullets from mentioning a token in backticks before its own bullet.
- Bullets are parsed line by line, so keep each one on a single line.
- `## 10. Page Patterns` subsections render in the "Page Patterns" section; map each pattern title to an example route in `PATTERN_ROUTES`.

Workflow for new UI: spec the component/page in DESIGN.md first (tokens + bullet), then implement, then add a sample label in `SAMPLE_LABELS` and/or an interactive demo on `/design`.

**Styling.** Global, BEM-less class names in `app/globals.css` (`.btn-primary`, `.card`, `.dialog`, …) driven by CSS variables in `:root` that mirror DESIGN.md colors. `/design` chrome uses `design.module.css`. Tailwind v4 is imported only for preflight (its reset zeroes margins — e.g. `<dialog>` needs explicit `margin: auto`); Storybook needs `@tailwindcss/vite` for the same file.

**Routes.**
- `app/(shop)/` — storefront with header/footer/`StoreProvider`: `/`, `/search` (static shell, results stream in `<Suspense>`) and `/products/[id]` (prerendered for every product).
- `app/api/` — route handlers for the implemented part of `openapi.yaml`; `app/docs/` — Swagger UI and the raw spec. `/product` and `/products` redirect to `/products/2` in `next.config.ts`.
- `app/design/` — style guide, outside the shop layout.

**State and data.** Catalog data lives in SQLite (`lib/db.ts`, Node's built-in `node:sqlite`, file `data/greenly.db`, gitignored). It is created and seeded from `lib/catalog.ts` on first use, but only while `products` is empty, so an existing file never picks up catalog or `SCHEMA` edits: run `seed.mjs reset` with the dev server stopped (Windows locks the open file). Seed data is edited only in `lib/catalog.ts`, never by writing rows into the DB. Reads go through the `"use cache"` functions in `lib/queries.ts` (tag `catalog`), called by the `/api/*` route handlers and the header. The home page and `/search` are static shells whose data sections are client components that fetch JSON from `/api/*` in the browser with `useApi()` (`app/ui/use-api.tsx`: 60s client cache, loading placeholders, retry), so the calls appear in DevTools → Network. `fromProductSummary` (`lib/api.ts`) turns API products back into `Product` for `ProductCard`. Server components must not fetch their own API over HTTP; they call `lib/queries.ts` directly. SQLite rows have a null prototype, so map them to plain objects before returning them. `/products/[id]` still reads the arrays in `lib/catalog.ts`. Prices are in **cents** (format with `fmt`); remaining stock is `stockLeft(p)`, i.e. `stock - sold`. Cart, wishlist and toast live in client-only React context in `app/ui/store-provider.tsx` (`useStore()`), not persisted.

**API.** `openapi.yaml` is the contract, served as Swagger UI at `/docs`. Implemented: `GET /api/categories|brands|banners|products|hello`. `lib/product-query.ts` parses the product-list params for both the API (400 on invalid input) and `/search` (falls back to defaults); `lib/api.ts` maps internal `Product` to the spec's `ProductSummary` (Money, Stock, Deal).

**Components** live in `app/ui/`. Reuse before adding: `Dialog` (native `<dialog>`; `modal={false}` renders in place; it reports closes through its `close` event), `QtyStepper` + `clampQty`, `WishButton`, `Stars`, `Tabs` (ARIA tabs), `Breadcrumb`, `Carousel`, `ProductCard`, `ProductGallery`.

## Design rules that are easy to break

From DESIGN.md §7: one `primary` (yellow) action per block; never yellow text; red only for sale/urgency/errors/destructive confirms; shadows only on interactive-now elements; radii ≤ 8px; only Quicksand (headings/display, `--font-heading`) and Google Sans (everything else, `--font`), self-hosted via `next/font` in `app/layout.tsx` — never a runtime `@import` in the app (Storybook loads them in `.storybook/preview-head.html`); decorative emoji `aria-hidden`; respect `prefers-reduced-motion`.
