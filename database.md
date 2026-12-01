# Database

Greenly's catalog lives in SQLite (Node's built-in `node:sqlite`), file `data/greenly.db`. The schema is the `SCHEMA` string in [`lib/db.ts`](lib/db.ts); on first use the file is created and seeded from [`lib/catalog.ts`](lib/catalog.ts). `npm run db:reset` deletes it so the next request reseeds. Reads go through [`lib/queries.ts`](lib/queries.ts).

Connection pragmas: `busy_timeout = 5000`, `journal_mode = WAL`, `foreign_keys = ON`.

## ER diagram

Paste the block below into <https://mermaid.live/> to edit it, or open `/mermaid.html` on the dev server (`public/mermaid.html`) to view it rendered.

```mermaid
erDiagram
  categories ||--o{ products : "contains"

  categories {
    TEXT key PK "slug, e.g. fruits"
    TEXT name
    TEXT icon "emoji"
    INTEGER position "display order"
  }

  products {
    INTEGER id PK
    TEXT section "saver | best | new"
    TEXT category FK "categories.key"
    TEXT brand "free text, not linked to brands"
    TEXT title
    TEXT icon "emoji"
    TEXT bg "CSS color"
    INTEGER rating "0 to 5"
    INTEGER reviews "default 0"
    TEXT unit "e.g. 500g"
    INTEGER price "cents"
    INTEGER old_price "cents, nullable"
    INTEGER sale "percent, nullable"
    INTEGER sold "nullable"
    INTEGER stock "deal allocation, NULL = untracked"
    INTEGER featured "0 or 1"
  }

  brands {
    INTEGER id PK
    TEXT label
    TEXT title
    TEXT icon "emoji"
    TEXT bg "CSS gradient"
    TEXT href "nullable"
    INTEGER position "display order"
  }

  banners {
    TEXT id PK
    TEXT placement "main | side"
    TEXT title
    TEXT text "nullable"
    TEXT icons "JSON array of emoji"
    TEXT cta_label
    TEXT cta_href
    INTEGER position "display order"
  }
```

**Relationships**

| From | To | Cardinality | Enforced |
| --- | --- | --- | --- |
| `products.category` | `categories.key` | each product has exactly one category; a category has zero or more products | Yes, `REFERENCES categories (key)` with `foreign_keys = ON` |

`brands` and `banners` stand alone. `products.brand` is a display name, not a foreign key: most seeded products use brands that have no row in `brands` (13 of 20), so the diagram draws no line between them.

## Tables

### `categories`

Product categories shown in the header menu and used as a search filter. 9 seed rows.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `key` | TEXT | no | | Primary key, slug such as `fruits` |
| `name` | TEXT | no | | Display name |
| `icon` | TEXT | no | | Emoji |
| `position` | INTEGER | no | | Sort order |

### `products`

The catalog. 20 seed rows.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | no | | Primary key |
| `section` | TEXT | no | | `CHECK (section IN ('saver', 'best', 'new'))` |
| `category` | TEXT | no | | FK → `categories.key` |
| `brand` | TEXT | no | | Brand display name (not a FK) |
| `title` | TEXT | no | | |
| `icon` | TEXT | no | | Emoji |
| `bg` | TEXT | no | | CSS background colour for the card |
| `rating` | INTEGER | no | | `CHECK (rating BETWEEN 0 AND 5)` |
| `reviews` | INTEGER | no | `0` | Review count |
| `unit` | TEXT | no | | Pack size, e.g. `500g` |
| `price` | INTEGER | no | | Cents |
| `old_price` | INTEGER | yes | | Cents, price before discount |
| `sale` | INTEGER | yes | | Discount percent |
| `sold` | INTEGER | yes | | Units sold from the deal allocation |
| `stock` | INTEGER | yes | | Deal allocation; `NULL` = untracked. Remaining = `stock - sold` |
| `featured` | INTEGER | no | `0` | Boolean, `0` or `1` |

Indexes: `products_section (section)`, `products_category (category)`.

### `brands`

Brand promo tiles on the home page. 5 seed rows.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | no | | Primary key (rowid, assigned on insert) |
| `label` | TEXT | no | | Brand name |
| `title` | TEXT | no | | Promo headline |
| `icon` | TEXT | no | | Emoji |
| `bg` | TEXT | no | | CSS gradient |
| `href` | TEXT | yes | | Link target |
| `position` | INTEGER | no | | Sort order |

### `banners`

Hero banners on the home page. 2 seed rows.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | TEXT | no | | Primary key |
| `placement` | TEXT | no | | `CHECK (placement IN ('main', 'side'))` |
| `title` | TEXT | no | | |
| `text` | TEXT | yes | | Sub-heading |
| `icons` | TEXT | no | `'[]'` | JSON array of emoji |
| `cta_label` | TEXT | no | | Button label |
| `cta_href` | TEXT | no | | Button link |
| `position` | INTEGER | no | | Sort order |

## Keeping this file current

When `SCHEMA` in `lib/db.ts` changes, update the diagram and tables here and the copy of the diagram in `public/mermaid.html`.
