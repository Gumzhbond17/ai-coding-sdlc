# G-Mart — Online Grocery Store

## Business Goals
- Increase online sales
- Drive repeat purchases via membership
- Reduce in-store workload

## Tech Stack
- Plain HTML / CSS / JavaScript (no build step, open `index.html` directly)
- Product data in a local `products.js` / JSON file (mock catalog)
- Cart + member state in `localStorage`

---

## Phase 1: Product Discovery & Browsing

### Category Navigation
- [ ] Define product categories: ผัก, ผลไม้, เนื้อสัตว์, นมและผลิตภัณฑ์, เครื่องดื่ม, ของใช้
- [ ] Build category sidebar/bar on homepage
- [ ] Category filter + breadcrumb on listing page
- [ ] Implement search with keyword + category filter

### Product Data
- [ ] Define product schema: id, name, category, price, salePrice/discount %, rating, reviewCount, image, unit, stock
- [ ] Create mock catalog (≥ 5 items per category)
- [ ] Mark flags: `bestSeller`, `onPromotion`, `topSaver`

### Listing Page
- [ ] Product grid with image, name, price, discount badge, rating stars
- [ ] Sort: ราคาต่ำ→สูง, ราคาสูง→ต่ำ, rating, ลดราคามากสุด
- [ ] Empty state when search/filter returns nothing
- [ ] Pagination or "load more"

---

## Phase 2: Homepage & Promotions

### Hero & Promotions
- [ ] Hero banner with current promotion + CTA
- [ ] "ของลดราคา" section (products where `onPromotion`)
- [ ] Category shortcuts (icon tiles) linking to listing page
- [ ] Header: logo, search bar, cart icon with item count, login/signup

### Layout & UX
- [ ] Responsive layout (mobile / tablet / desktop)
- [ ] Footer: contact, store info, policies
- [ ] Thai-language copy, ฿ price formatting

---

## Phase 3: Product Card & Purchase Decision

### Product Card
- [ ] Show original price (strikethrough), sale price, discount % badge
- [ ] Show rating (stars + score + review count)
- [ ] "หยิบใส่ตะกร้า" button — adds in one click
- [ ] Feedback on add: toast / cart badge animation
- [ ] Out-of-stock state (disabled button)

### Product Detail (optional)
- [ ] Detail view/modal: description, unit, reviews summary
- [ ] Quantity selector before adding

---

## Phase 4: Sales Boosters & Membership

### Sales Zones
- [ ] Best Seller section
- [ ] Top Saver section (highest discount / savings)
- [ ] Section titles + "ดูทั้งหมด" links

### Membership
- [ ] Signup banner: "สมัครสมาชิกรับส่วนลด 15% สำหรับสมาชิกใหม่"
- [ ] Signup form (name, email/phone, password) with validation
- [ ] Store member state; show member badge in header
- [ ] Apply 15% new-member discount in cart totals
- [ ] Login / logout
- [ ] Repeat-purchase hooks (order history, reorder, member-only deals) — nice-to-have

---

## Phase 5: Shopping Cart

### Cart Management
- [ ] Cart page / drawer listing items
- [ ] Increase / decrease quantity, minimum 1
- [ ] Remove item
- [ ] Persist cart in `localStorage`
- [ ] Empty cart state with link back to shop

### Totals
- [ ] Subtotal, product discounts, member discount, grand total
- [ ] Live update on every change
- [ ] "สั่งซื้อ" (checkout) button → order summary (mock)

---

## Phase 6: Quality & Launch

### Testing
- [ ] Manual test of main flow: browse → search → add to cart → edit cart → signup → checkout
- [ ] Unit tests for price / discount / cart-total calculations
- [ ] Cross-browser + mobile checks

### Non-functional
- [ ] Accessibility: alt text, keyboard navigation, contrast
- [ ] Image optimization / lazy loading
- [ ] Basic SEO: title, meta description, semantic HTML

### Future (out of scope for now)
- [ ] Backend API + real database
- [ ] Payment gateway & delivery scheduling
- [ ] Admin panel for products/promotions
- [ ] Online order → in-store workload reporting

---

## Requirement Traceability

| Requirement | Phase |
|---|---|
| Search + browse by category, no store visit | 1 |
| Attractive homepage: promotions + categories | 2 |
| Price, discount, rating visible + add to cart instantly | 3 |
| Best Seller / Top Saver + member signup (15%) | 4 |
| Cart: add / remove / total before ordering | 5 |
| Goal: more sales, repeat purchases, less in-store load | 4, 5, Future |

จงสร้างหน้า product detail โดย follow ตาม design system และใช้ component จาก design system (หากไม่มี component ไหนจงสร้าง component เพิ่มขึ้นมาด้วย)