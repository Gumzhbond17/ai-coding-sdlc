# Repository Guidelines

## Project Structure & Module Organization

- `app/(shop)/` — storefront routes (`/`, `/products/[id]`) sharing the header, footer and `StoreProvider` layout.
- `app/design/` — the `/design` style guide, rendered from `DESIGN.md`.
- `app/ui/` — shared components (`dialog.tsx`, `product-card.tsx`, `qty-stepper.tsx`, …) and their `*.stories.tsx`.
- `app/globals.css` — all storefront styles; `app/design/design.module.css` styles the guide only.
- `lib/catalog.ts` — mock product data (prices in cents); `lib/design.ts` — DESIGN.md parser.
- `DESIGN.md` — design tokens (YAML front matter) and component/page specs. `PLAN.md` — product roadmap.
- `public/` — static assets; `.storybook/` — Storybook config.

## Build, Test, and Development Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build` | Production build + type-check; must pass before review |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript) |
| `npm run storybook` | Component docs at http://localhost:6006 |
| `npm run build-storybook` | Static Storybook in `storybook-static/` |

## Coding Style & Naming Conventions

- TypeScript + React 19, 2-space indent, double quotes, semicolons.
- Files are kebab-case (`purchase-actions.tsx`); components are PascalCase default exports.
- Add `"use client"` only to components that need state or browser APIs.
- CSS uses short global class names (`.btn-primary`, `.dialog-actions`) and the `:root` variables; never hard-code a new colour that isn't in DESIGN.md.
- Spec a new component or page in DESIGN.md first, then build it; `/design` picks up new tokens automatically.

## Testing Guidelines

There is no unit-test runner yet. Interaction tests are Storybook play functions (see `Behaviour` in `app/ui/dialog.stories.tsx`); check them in the Interactions panel. Name stories after the state they show (`Default`, `Danger`, `SmallScreen`). For UI changes, also check the page in a browser at desktop and ≤ 420px widths.

## Commit & Pull Request Guidelines

The project has no Git history yet. Use short, imperative commit subjects (`Add product gallery thumbnails`). Pull requests should describe the change, list any DESIGN.md sections they touched, and include before/after screenshots of `/design` or the affected page.

## Agent-Specific Instructions

This repo runs Next.js 16 with Cache Components, and its APIs differ from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before writing routing or caching code, and heed its deprecation notices. `next dev` may add its own agent-rules block to this file; keep it.
