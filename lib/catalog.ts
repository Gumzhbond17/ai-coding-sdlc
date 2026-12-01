// Seed data for the SQLite database (lib/db.ts) plus shared types and helpers.
// The home page and /search read the database; /products/[id] still reads these arrays.

export type Category = { key: string; name: string; icon: string };

export type Brand = { label: string; title: string; icon: string; bg: string; href?: string };

export type Banner = {
  id: string;
  placement: "main" | "side";
  title: string;
  text?: string; // "\n" = line break
  icons: string[];
  cta: { label: string; href: string };
};

export type Section = "saver" | "best" | "new";

export type Product = {
  id: number;
  section: Section;
  cat: string;
  brand: string;
  title: string;
  icon: string;
  bg: string;
  rating: number;
  reviews: number;
  unit: string;
  price: number; // cents, to avoid floating-point rounding in totals
  old?: number; // cents
  sale?: number; // percent
  sold?: number;
  stock?: number;
  featured?: boolean;
};

export const CATEGORIES: Category[] = [
  { key: "fruits", name: "Fruits & Vegetables", icon: "🍎" },
  { key: "bread", name: "Breads & Sweets", icon: "🥖" },
  { key: "frozen", name: "Frozen Seafoods", icon: "🦀" },
  { key: "meat", name: "Raw Meats", icon: "🥩" },
  { key: "wine", name: "Wines & Alcohol Drinks", icon: "🍷" },
  { key: "coffee", name: "Coffees and Teas", icon: "☕" },
  { key: "milk", name: "Milks and Dairies", icon: "🥛" },
  { key: "pet", name: "Pet Foods", icon: "🦴" },
  { key: "snack", name: "Snacks", icon: "🍪" },
];

export const BRANDS: Brand[] = [
  { label: "Snackhouse", title: "New Snacks Release", icon: "🍿", bg: "linear-gradient(135deg,#6d3fa8,#a679e0)", href: "/search?category=snack" },
  { label: "Tea Leaf", title: "Happy Tea 100% Organic, From $29.9", icon: "🍵", bg: "linear-gradient(135deg,#efe3cf,#d9c4a2)", href: "/search?category=coffee" },
  { label: "Fizz Co", title: "Soda Can Box 24 Pieces – 30% OFF", icon: "🥤", bg: "linear-gradient(135deg,#dbe6ee,#b9ccd9)", href: "/search?sort=discount" },
  { label: "Greenly", title: "Fresh Meat Sausage, BUY 2 GET 1", icon: "🌭", bg: "linear-gradient(135deg,#d7e8d2,#b5d2ab)", href: "/search?q=greenly" },
  { label: "Daily Farm", title: "Farm Eggs – Pack of 12, $4.99", icon: "🥚", bg: "linear-gradient(135deg,#fdf0d2,#f7d98e)", href: "/search?q=daily+farm" },
];

export const BANNERS: Banner[] = [
  {
    id: "summer-juice", placement: "main", title: "Active Summer With Juice Milk 300ml",
    text: "New arrivals with natural fruits, juice milks, essential for summer.",
    icons: ["🧃", "🥛"], cta: { label: "Shop Now", href: "/search?section=new" },
  },
  {
    id: "seeds-sale", placement: "side", title: "20% SALE OFF", text: "Synthetic seeds\nNet 2.0 OZ",
    icons: ["📦"], cta: { label: "Shop Now", href: "/search?sort=discount" },
  },
];

export const PRODUCTS: Product[] = [
  { id: 1, section: "saver", cat: "frozen", brand: "Brand Name", title: "Ice Beer Sodas 350ml × 24 Pieces", icon: "🧊", bg: "#eef5f8", rating: 4, reviews: 12, unit: "24 pieces", price: 4900, sold: 18, stock: 25, featured: true },
  { id: 2, section: "saver", cat: "meat", brand: "Meat Brand", title: "British Beef Mince (10% Fat)", icon: "🥩", bg: "#fbefef", rating: 5, reviews: 8, unit: "500g", price: 3500, old: 4200, sold: 15, stock: 20, sale: 15 },
  { id: 3, section: "saver", cat: "bread", brand: "Greenly", title: "Farmhouse Soft White Loaf", icon: "🍞", bg: "#fbf5ea", rating: 4, reviews: 21, unit: "800g", price: 1270, sold: 9, stock: 30 },
  { id: 4, section: "saver", cat: "fruits", brand: "Brand Name", title: "Blood Oranges × 6 Pieces", icon: "🍊", bg: "#fff1e6", rating: 4, reviews: 5, unit: "1kg", price: 1225, sold: 22, stock: 40 },
  { id: 5, section: "saver", cat: "milk", brand: "Daily Farm", title: "Whole Milk Fresh 2L", icon: "🥛", bg: "#f1f5fb", rating: 5, reviews: 33, unit: "2L", price: 399, sold: 41, stock: 60 },

  { id: 6, section: "best", cat: "fruits", brand: "Brand Name", title: "Asia Green Bananas", icon: "🍌", bg: "#f6f8e8", rating: 4, reviews: 4, unit: "1kg", price: 1820, sold: 0, stock: 0, featured: true },
  { id: 7, section: "best", cat: "meat", brand: "Greenly", title: "British Beef Mince (Typically 20% Fat)", icon: "🥩", bg: "#fbefef", rating: 4, reviews: 9, unit: "500g", price: 6699 },
  { id: 8, section: "best", cat: "fruits", brand: "Sunfield", title: "Yellow Melon Whole", icon: "🍈", bg: "#fcf9e3", rating: 5, reviews: 2, unit: "1 piece", price: 550, old: 700, sale: 15 },
  { id: 9, section: "best", cat: "snack", brand: "Greenly", title: "Spicy Snacks & Rolls Party Pack", icon: "🍟", bg: "#fcecec", rating: 4, reviews: 18, unit: "6 packs", price: 2210, old: 2600, sale: 15 },
  { id: 10, section: "best", cat: "milk", brand: "Greenly", title: "Vanilla Oatmeal Cookie Ice Cream", icon: "🍨", bg: "#f8f1e7", rating: 4, reviews: 7, unit: "Tub", price: 2940 },
  { id: 11, section: "best", cat: "frozen", brand: "Brand Name", title: "Canned Shrimp with Tofu", icon: "🍤", bg: "#f1f5fb", rating: 3, reviews: 3, unit: "Can", price: 2299, old: 2560, sale: 10 },
  { id: 12, section: "best", cat: "coffee", brand: "Bean & Co", title: "Dark Roast Coffee Beans 1kg", icon: "☕", bg: "#f3ece6", rating: 5, reviews: 52, unit: "1kg", price: 1890 },
  { id: 13, section: "best", cat: "pet", brand: "Pawly", title: "Grain-free Dog Treats", icon: "🦴", bg: "#f4f1ea", rating: 4, reviews: 11, unit: "300g", price: 799 },

  { id: 14, section: "new", cat: "meat", brand: "Greenly", title: "Grill Platter Chicken & Beef", icon: "🍗", bg: "#fbefef", rating: 5, reviews: 3, unit: "1.2kg", price: 3450, featured: true },
  { id: 15, section: "new", cat: "frozen", brand: "Sea Fresh", title: "Frozen Salmon Fillet Box", icon: "🐟", bg: "#eef5f8", rating: 4, reviews: 6, unit: "600g", price: 2890 },
  { id: 16, section: "new", cat: "coffee", brand: "Bean & Co", title: "Cold Brew Bottle 300ml", icon: "🧋", bg: "#f3ece6", rating: 4, reviews: 9, unit: "300ml", price: 450 },
  { id: 17, section: "new", cat: "fruits", brand: "Sunfield", title: "Honey Pear Jam Jar", icon: "🍯", bg: "#fcf4e0", rating: 5, reviews: 14, unit: "250g", price: 690, old: 820, sale: 15 },
  { id: 18, section: "new", cat: "pet", brand: "Pawly", title: "Cat Food Gourmet Box", icon: "🐟", bg: "#eef3fb", rating: 4, reviews: 2, unit: "12 pouches", price: 1599 },
  { id: 19, section: "new", cat: "milk", brand: "Daily Farm", title: "Greek Yogurt Tub", icon: "🥣", bg: "#f1f5fb", rating: 4, reviews: 8, unit: "500g", price: 375 },
  { id: 20, section: "new", cat: "fruits", brand: "Sunfield", title: "Organic Avocado × 4", icon: "🥑", bg: "#eef6e8", rating: 5, reviews: 19, unit: "4 pieces", price: 799 },
];

export const TABS = [
  { key: "all", label: "All" },
  { key: "fruits", label: "Fruits & Vegetables" },
  { key: "frozen", label: "Frozen Seafoods" },
  { key: "meat", label: "Raw Meats" },
  { key: "coffee", label: "Coffes & Teas" },
  { key: "pet", label: "Pet Foods" },
  { key: "milk", label: "Milks & Dairies" },
];

export const productsIn = (section: Section) => PRODUCTS.filter((p) => p.section === section);

export const productById = (id: number) => PRODUCTS.find((p) => p.id === id);

/** Units still available (`stock` is the deal allocation, `sold` how much of it is gone); undefined = untracked. */
export const stockLeft = (p: Product) => (p.stock === undefined ? undefined : Math.max(0, p.stock - (p.sold ?? 0)));
export const categoryOf = (p: Product) => CATEGORIES.find((c) => c.key === p.cat);

/** Same category first, then same section — never the product itself. */
export function relatedTo(p: Product, limit = 8): Product[] {
  const others = PRODUCTS.filter((x) => x.id !== p.id);
  const sameCat = others.filter((x) => x.cat === p.cat);
  const sameSection = others.filter((x) => x.cat !== p.cat && x.section === p.section);
  return [...sameCat, ...sameSection].slice(0, limit);
}

// Per-category copy for the detail page until products carry their own.
export const CATEGORY_INFO: Record<string, { copy: string; storage: string }> = {
  fruits: { copy: "Picked ripe and packed the same day, so it arrives fresh and ready to enjoy.", storage: "Store in a cool, dry place; refrigerate once cut." },
  bread: { copy: "Baked every morning with simple ingredients and no artificial preservatives.", storage: "Keep in its bag at room temperature; best within 3 days." },
  frozen: { copy: "Frozen at peak freshness to lock in flavour and texture.", storage: "Keep frozen at -18°C; do not refreeze once thawed." },
  meat: { copy: "Sourced from trusted farms and cut fresh for every order.", storage: "Keep refrigerated at 0–4°C; use by the date on pack." },
  wine: { copy: "Selected by our cellar team for everyday drinking.", storage: "Store upright away from light; serve chilled." },
  coffee: { copy: "Roasted in small batches for a rich, balanced cup.", storage: "Keep sealed in a cool, dry place away from light." },
  milk: { copy: "From local dairy farms, delivered cold from farm to door.", storage: "Keep refrigerated; consume within 3 days of opening." },
  pet: { copy: "Complete nutrition made with real ingredients pets love.", storage: "Reseal after opening and store in a dry place." },
  snack: { copy: "Crunchy, shareable and made for parties or a quick bite.", storage: "Store in a cool, dry place; reseal after opening." },
};

export type GalleryView = { icon: string; label: string };

const SERVING: Record<string, string> = {
  fruits: "🥗", bread: "🥪", frozen: "🍽️", meat: "🍳", wine: "🥂", coffee: "🫖", milk: "🥣", pet: "🐾", snack: "🎉",
};

/** Mock gallery: product shot, packaging, label, serving suggestion. */
export const galleryOf = (p: Product): GalleryView[] => [
  { icon: p.icon, label: "product" },
  { icon: "📦", label: "packaging" },
  { icon: "🏷️", label: "label" },
  { icon: SERVING[p.cat] ?? "🍽️", label: "serving suggestion" },
];

/** Mock 5→1 star counts that add up to `reviews` and peak at `rating`. */
export function ratingBreakdown(p: Product): { stars: number; count: number }[] {
  const weights = [5, 4, 3, 2, 1].map((s) => (s === p.rating ? 6 : Math.abs(s - p.rating) === 1 ? 2 : 0.5));
  const total = weights.reduce((a, b) => a + b, 0);
  const counts = weights.map((w) => Math.floor((p.reviews * w) / total));
  counts[5 - p.rating] += p.reviews - counts.reduce((a, b) => a + b, 0);
  return counts.map((count, i) => ({ stars: 5 - i, count }));
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const fmt = (cents: number) => money.format(cents / 100);
