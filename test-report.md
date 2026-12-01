# Backend Test Report

**Run:** 2026-10-19 · Vitest 5.0.5 · Node 25.9.0 · Windows 11
**Result:** ✅ 263 / 263 passed (11 files, ~4.5 s) · Coverage 100 % statements, 98.0 % branches, 100 % functions

Generated reports (run `npm run test:report` to refresh them):

- Test results: `reports/tests/index.html` (self-contained; opens straight from disk)
- Coverage: `reports/coverage/index.html` (also linked from the test report's Coverage tab)

## Scope

| Layer | Under test | How |
| --- | --- | --- |
| Business logic | `lib/product-query.ts` (query parsing/validation, URL builders), `lib/api.ts` (`ProductSummary` mapping, stock status, deal end time, problem+json), `lib/catalog.ts` (stock, price format, related products, rating breakdown, seed integrity) | **Unit** tests, no database |
| API contract | `openapi.yaml` via `lib/openapi.ts`: well-formed, all `$ref`s resolve, every schema compiles, parameters match the parser's constants | **Unit** tests |
| Data access | `lib/db.ts` (schema, seed, pragmas, constraints, seed-failure rollback, concurrent first open across processes), `lib/queries.ts` (filter / search / sort / paging SQL) | **Integration**, real SQLite |
| HTTP handlers | `GET /api/products`, `/api/categories`, `/api/brands`, `/api/banners`, `/api/hello`, `/docs/openapi.json`, `/docs/openapi.yaml` | **Integration**: handler → `lib/queries.ts` → SQLite |
| Contract conformance | Every `/api/*` response (200 and 400) checked against its `openapi.yaml` schema with Ajv (JSON Schema 2020-12) | **Integration** |

Integration tests call the route handlers with a real `NextRequest`. Each test file gets its own SQLite file in the OS temp folder, which `lib/db.ts` creates and seeds from `lib/catalog.ts`, so `data/greenly.db` is never touched. Tests that write data run inside a transaction that is rolled back. `next/cache` (`cacheLife`, `cacheTag`) is stubbed because those helpers need the Next runtime. `*.yaml`/`*.md` are imported as text, mirroring the Turbopack rule in `next.config.ts`.

## Results

| Project | File | Tests | Covers |
| --- | --- | ---: | --- |
| unit | `tests/unit/product-query.test.ts` | 32 | defaults, every valid param, trimming, each invalid value → error + default kept, page/limit boundaries, prototype-key rejection, `q` length, error ordering, `apiProductsHref` key order/encoding/round-trip, `searchHref` |
| unit | `tests/unit/api.test.ts` | 42 | `money`, `dealEndsAt` (midnight, ms before midnight, month/year rollover, no mutation), `toProductSummary` optional fields, 9 stock-status cases (untracked, low ≤ 5, sold out, oversold), round-trip of all 20 seed products, `problem()` |
| unit | `tests/unit/catalog.test.ts` | 42 | `stockLeft`, `fmt`, lookups, `relatedTo` ordering/limit, `galleryOf`, `ratingBreakdown` for every seed product, seed integrity (unique ids, valid categories, ratings in range, compare-at > price) |
| unit | `tests/unit/openapi.test.ts` | 32 | `lib/openapi` exports the file verbatim and parsed; every `$ref` resolves; unique `operationId`s; all 21 component schemas compile in strict mode; `/api/products` parameters (names, `sort`/`section` enums, `q` max length, `page`/`limit` bounds and defaults) equal the constants in `lib/product-query.ts` |
| integration | `tests/integration/products-route.test.ts` | 46 | paging and totals, 8 filter combinations, search (title/brand/category, case, AND, literal `%` and `_`), relevance ranking, all 5 sorts, response shape, 11 × 400 problem+json cases |
| integration | `tests/integration/catalog-routes.test.ts` | 10 | categories/brands/banners match seed order, no internal columns leak, NULL `href`/`text` omitted, JSON `icons` decoded, `hello` |
| integration | `tests/integration/db.test.ts` | 17 | seed counts, NULL storage, singleton connection, no reseed on reopen, `foreign_keys`/WAL, indexes, FK on insert and delete, CHECK (section, rating, placement), NOT NULL, UNIQUE, defaults |
| integration | `tests/integration/db-seed.test.ts` | 3 | seed that fails on its last insert (mocked catalog) leaves the file empty (schema rolled back too), the connection isn't cached, the next call retries and fails the same way, and seeds cleanly once the data is valid |
| integration | `tests/integration/db-concurrency.test.ts` | 2 | 6 Node processes (`tests/helpers/open-db.mjs`) open a fresh file at the same instant, like parallel `next build` workers: each sees exactly one seed; reopening later doesn't reseed |
| integration | `tests/integration/openapi-contract.test.ts` | 34 | every `app/api/**/route.ts` is found and each exported method is documented; 4 catalog endpoints + 14 `/api/products` queries validated against their 200 schema (also with NULL optional columns); 9 invalid queries validated against `BadRequest` (problem+json) |
| integration | `tests/integration/docs-routes.test.ts` | 3 | `/docs/openapi.yaml` serves the file unchanged as `application/yaml`; `/docs/openapi.json` serves the same document as JSON |
| | **Total** | **263** | |

## Coverage

| File | Stmts | Branch | Funcs | Lines | Uncovered |
| --- | ---: | ---: | ---: | ---: | --- |
| `app/api/*/route.ts` (5 files) | 100 | 100 | 100 | 100 | |
| `app/docs/openapi.{json,yaml}/route.ts` | 100 | 100 | 100 | 100 | |
| `lib/api.ts` | 100 | 100 | 100 | 100 | |
| `lib/catalog.ts` | 100 | 100 | 100 | 100 | |
| `lib/openapi.ts` | 100 | 100 | 100 | 100 | |
| `lib/product-query.ts` | 100 | 100 | 100 | 100 | |
| `lib/queries.ts` | 100 | 100 | 100 | 100 | |
| `lib/db.ts` | 100 | 83.3 | 100 | 100 | branches only: default `data/greenly.db` path (tests always set `DATABASE_PATH`), `?? null` for seed fields that are always present |
| **All** | **100** | **98.0** | **100** | **100** | |

## Findings

### 1. Fixed: `sort`/`section` accepted `Object.prototype` names (500 error)

`isSort`/`isSection` used `v in SORTS`, which is also true for inherited names like `constructor`, `__proto__` and `toString`.

| Request | Before | After |
| --- | --- | --- |
| `GET /api/products?sort=constructor` | **500**: `ORDER BY function Object() { [native code] }` → SQLite `near "Object": syntax error` | 400 problem+json |
| `GET /api/products?sort=__proto__` | **500**: `no such column: object Object` | 400 |
| `GET /api/products?section=toString` | 200 with an empty list (silently wrong) | 400 |

The same parser backs `/search`, so those URLs could also break the search page. This was not SQL injection: the `ORDER BY` text comes from `Object.prototype` values, not from the request. **Fix:** `lib/product-query.ts` now checks own keys with `Object.hasOwn`. Eight tests failed before the fix (5 unit, 3 integration) and pass after it.

### 2. Fixed: `page` upper bound missing from the contract, misleading error

The parser rejects `page > 10000`, but `openapi.yaml` documented `page` with no maximum, and the 400 detail said "page must be an integer ≥ 1.", which doesn't explain why `page=10001` was rejected. The drift test failed. **Fix:** the bound is now the constant `MAX_PAGE` in `lib/product-query.ts`, the message reads "page must be an integer from 1 to 10000.", and `openapi.yaml` has `maximum: 10000` on the `Page` parameter.

### 3. Fixed: a failed seed leaked its SQLite connection

When seeding threw, `open()` in `lib/db.ts` rolled back but never closed the connection. It is not cached either, so every retry (e.g. every request in a dev server) leaked another file handle, and on Windows the database file stayed locked (`EPERM` when deleting it). `tests/integration/db-seed.test.ts` failed on exactly that during cleanup. **Fix:** `open()` now calls `db.close()` after the rollback.

### 4. Confirmed: concurrent first open seeds once

With 6 processes opening a fresh file at once, each sees 20 products and no errors. A mutation check confirms the test catches the race: with the transaction around check-then-seed removed, it fails with `UNIQUE constraint failed: categories.key`. (A deferred `BEGIN` would also pass here, because the first statement, `CREATE TABLE`, already takes the write lock on a fresh file. `BEGIN IMMEDIATE` makes that explicit.)

### 5. Confirmed: implemented responses match the contract

All 18 success responses and 9 error responses validated against `openapi.yaml` with no schema errors. This includes rows whose optional columns are NULL and a product with rating 0.

### 6. Not fixed: other observations

- **`page`/`limit` accept hex and exponent forms.** `Number()` parses `page=0x10` as 16 and `limit=1e1` as 10. This is harmless but looser than "integer" in `openapi.yaml`. A `/^\d+$/` check would make it strict.
- **`ratingBreakdown` and rating 0.** The DB `CHECK` allows `rating = 0`, but `ratingBreakdown` (used by `/products/[id]`) indexes `counts[5 - rating]`, which is out of range for 0. It would return a sixth row with `count: NaN`. No seed product has rating 0, so this can't happen today.

## Not covered

- **Next's cache layer.** `"use cache"`, `cacheLife` and `cacheTag("catalog")` are stubbed, so revalidation behaviour is not tested.
- **The real HTTP stack.** Handlers are called directly, so the `next.config.ts` redirects (`/product` → `/products/2`) and the dev server are not exercised.
- **Endpoints in `openapi.yaml` that are not implemented yet** (cart, wishlist, product detail/related/reviews, stock alerts, account). Their schemas are compile-checked only.
- **Frontend components.** Out of scope here; Storybook covers `Dialog` only.

## How to run

```bash
npm test                  # all 263 tests
npm run test:unit         # unit only
npm run test:integration  # integration only
npm run test:coverage     # + coverage table in the terminal
npm run test:report       # + HTML reports in reports/
```
