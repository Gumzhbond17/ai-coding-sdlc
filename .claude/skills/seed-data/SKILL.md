---
name: seed-data
description: Onboard a developer and set up the Greenly SQLite seed data so they can start developing. Covers first-time setup (install, create and seed data/greenly.db, verify the app and tests), resetting or reseeding the database, checking that the DB is in sync with lib/catalog.ts, and adding or changing seed products, categories, brands or banners safely. Use when someone says onboard, setup, seed, reseed, reset db, the DB is stale or empty, new product or category in the seed, or in Thai เริ่มโปรเจกต์, ตั้งค่าโปรเจกต์, seed ข้อมูล, ข้อมูลตั้งต้น, รีเซ็ตฐานข้อมูล.
---

# Seed data & onboarding

Greenly has **one seed source**: the arrays in `lib/catalog.ts` (`CATEGORIES`, `BRANDS`, `BANNERS`, `PRODUCTS`). `lib/db.ts` creates `data/greenly.db` (gitignored) and inserts those arrays **only when the `products` table is empty**. As a result:

- A fresh clone needs no seed step. The first request or build creates the file.
- An existing file **never** picks up catalog edits or `SCHEMA` changes (`CREATE TABLE IF NOT EXISTS` doesn't migrate). You have to reset it.
- `/products/[id]` reads the arrays directly, not the DB. If the DB is stale, the home page and `/search` disagree with product pages.

Helper script (run from the repo root; `DATABASE_PATH` overrides the file, as in `lib/db.ts`):

```bash
node .claude/skills/seed-data/scripts/seed.mjs check   # validate lib/catalog.ts, no DB access
node .claude/skills/seed-data/scripts/seed.mjs status  # row counts; is the DB in sync with the catalog?
node .claude/skills/seed-data/scripts/seed.mjs reset   # check, delete DB + WAL/SHM, reseed via lib/db.ts, status
```

`check` exits 1 on errors (FK, cents, enum, duplicate id, missing product 2…). Warnings don't fail it. `status` exits 1 when the file is missing or out of sync. `reset` refuses to run if `check` has errors.

## Workflow A: onboard (first-time setup)

Run these in order and report each result to the user. Stop at the first failure and diagnose it.

1. **Node**: `node -v`. The DB uses built-in `node:sqlite`, and the script relies on Node stripping TypeScript types and on `module.registerHooks`, so Node 24+ is needed (the repo is developed on 25.x). If it's older, ask the user to upgrade. Don't add a SQLite npm package.
2. **Dependencies**: `npm install` (skip it if `node_modules/` exists and is newer than `package-lock.json`).
3. **Catalog**: `seed.mjs check`. Today it should report only `categories["wine"]: has no products` (expected, see baseline).
4. **Database**: `seed.mjs status`. If the file is missing or out of sync, run `seed.mjs reset`. If reset says the file is in use, the user must stop `npm run dev` / `npm run start` (Windows locks open SQLite files). Ask them; don't kill processes yourself.
5. **Tests**: `npm test`. Integration tests use their own temp DB, so they verify the catalog, not `data/greenly.db`.
6. **App**: `npm run dev`. Then confirm that `http://localhost:3000/api/products?limit=1` returns `"total": 20` and that `/`, `/search`, `/products/2`, `/design` and `/docs` render. Use the `run` skill if available.
7. Finish with a short summary: Node version, seeded counts, test result, URLs. Point the user to `CLAUDE.md`, `DESIGN.md` and `database.md` as next reading.

## Workflow B: reset / reseed

Use it when the data looks wrong, after editing `lib/catalog.ts`, after a `SCHEMA` change, or after manual SQL experiments.

1. Ask the user to stop any running dev/prod server. Then run `seed.mjs reset` (equivalent to `npm run db:reset` followed by a first request, but it verifies the result).
2. Restart `npm run dev`. `"use cache"` entries (tag `catalog`, `cacheLife("minutes")`) live in the server process, so a restart guarantees fresh reads.

## Workflow C: add or change seed data

Edit **only `lib/catalog.ts`**. Never write rows into `data/greenly.db` and treat that as seed data: the next reset loses them.

Rules the schema and app enforce (`check` verifies them):

| Field | Rule |
| --- | --- |
| `id` | unique positive integer; append new products with the next id (21, 22, …) so pinned test ids stay valid |
| `section` | `saver` (deal row, usually with `stock`/`sold`) · `best` · `new` |
| `cat` | an existing `CATEGORIES[].key` (FK; a bad key rolls back the whole seed) |
| `price`, `old` | integer **cents** (`3500` = $35.00); `old` > `price`, set together with `sale` |
| `sale` | integer percent 1–99 |
| `rating` | integer 0–5; `reviews` ≥ 0 |
| `stock` / `sold` | deal allocation / units gone; leave both out for untracked stock; remaining = `stockLeft(p)` |
| `icon` | one emoji (rendered `aria-hidden`); `bg` a soft pastel CSS colour, never sale-red |

Adding a **category** also means adding entries to `CATEGORY_INFO` and `SERVING` in `lib/catalog.ts` (product page copy and gallery). Add a `TABS` entry too if it should appear as a home tab.

After the edit:

1. `seed.mjs check`, then `seed.mjs reset`.
2. `npm test`. Expect failures in tests that pin the baseline. Update the expected values only after confirming the new output is right. Never loosen a test to make it pass:
   - `tests/integration/products-route.test.ts` pins totals (`20`, `17`, `8`) and exact id orders for paging, filters, search and every sort.
   - `tests/unit/catalog.test.ts` pins product 2's title, `relatedTo(product 6)` length and product 5's gallery.
   - `tests/integration/openapi-contract.test.ts` validates every response against `openapi.yaml`, so new field shapes need the spec too.
3. Update the seed row counts in `database.md` ("9 seed rows", "20 seed rows", "13 of 20" brands without a row).
4. If `SCHEMA` changed, also update `seed()` in `lib/db.ts`, `toProduct`/getters in `lib/queries.ts`, `expectedRows()` in this skill's `scripts/seed.mjs`, the ER diagram in `database.md` and `public/mermaid.html`, and `openapi.yaml` if the API exposes the field.
5. `npm run build` must pass before the work counts as done (it prerenders every product page from the arrays).

## Baseline: the seed as it is today

Use it to sanity-check `status` and the running app, and to know what tests depend on.

- **categories (9)**: `fruits` 5 products · `meat` 3 · `frozen` 3 · `milk` 3 · `coffee` 2 · `pet` 2 · `bread` 1 · `snack` 1 · `wine` **0** (intentionally empty: it shows in the menu and returns no search results)
- **brands (5)**: Snackhouse, Tea Leaf, Fizz Co, Greenly, Daily Farm (promo tiles). `products.brand` is free text: 13 of 20 products use a brand with no row here.
- **banners (2)**: `summer-juice` (main), `seeds-sale` (side)
- **products (20)**: `saver` ids 1–5 · `best` 6–13 · `new` 14–20
  - featured: 1, 6, 14
  - on sale (`old` + `sale`): 2, 8, 9, 17 (15%), 11 (10%)
  - stock tracked: 1–6. Product **2** has 5 left (low stock) and is the target of the `/product` and `/products` redirects in `next.config.ts`. Product **6** has stock 0 (out of stock).
  - cheapest: 19 ($3.75) · most expensive: 7 ($66.99)

If `status` shows these counts as "in sync", the environment is ready.
