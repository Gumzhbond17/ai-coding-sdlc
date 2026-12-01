import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_INFO, PRODUCTS, categoryOf, fmt, galleryOf, productById, relatedTo, stockLeft, type Product } from "@/lib/catalog";
import Breadcrumb from "@/app/ui/breadcrumb";
import Carousel from "@/app/ui/carousel";
import Countdown from "@/app/ui/countdown";
import ProductCard from "@/app/ui/product-card";
import ProductGallery from "@/app/ui/product-gallery";
import PurchaseActions from "@/app/ui/purchase-actions";
import RatingSummary from "@/app/ui/rating-summary";
import Stars from "@/app/ui/stars";
import Tabs from "@/app/ui/tabs";

// Prerender every catalog product; other ids fall through to notFound().
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: String(p.id) }));
}

const find = (id: string) => (/^\d+$/.test(id) ? productById(Number(id)) : undefined);

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const p = find((await params).id);
  if (!p) return {};
  return {
    title: `${p.title} · Greenly Grocery`,
    description: `${p.title} (${p.unit}) from ${p.brand}, ${fmt(p.price)}. ${CATEGORY_INFO[p.cat]?.copy ?? ""}`.trim(),
  };
}

function StockLine({ p }: { p: Product }) {
  const left = stockLeft(p);
  if (left === 0) return <span className="stock is-urgent">Out of stock</span>;
  if (left !== undefined && left <= 5) return <span className="stock is-urgent">Only {left} left</span>;
  return <span className="stock">In stock</span>;
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const p = find((await params).id);
  if (!p) notFound();

  const category = categoryOf(p);
  const info = CATEGORY_INFO[p.cat];
  const related = relatedTo(p);
  // Percent of the deal allocation sold; undefined when stock isn't tracked or is empty.
  const sold = p.stock ? Math.min(100, Math.round(((p.sold ?? 0) / p.stock) * 100)) : undefined;

  return (
    <main>
      <div className="wrap">
        <Breadcrumb items={[
          { label: "Home", href: "/" },
          { label: category?.name ?? "Products", href: "/#categories" },
          { label: p.title },
        ]} />
      </div>

      {/* ======================= GALLERY + PURCHASE ======================= */}
      <section className="pdp-top">
        <div className="wrap pdp-grid">
          <ProductGallery p={p} views={galleryOf(p)} />

          <div className="pdp-info">
            <div className="p-brand">{p.brand}</div>
            <h1>{p.title}</h1>
            <div className="pdp-meta">
              <Stars rating={p.rating} />
              <span>{p.rating.toFixed(1)} · {p.reviews} {p.reviews === 1 ? "review" : "reviews"}</span>
            </div>

            <div className={`pdp-price${p.old ? " is-sale" : ""}`}>
              {fmt(p.price)}
              {p.old ? <del>{fmt(p.old)}</del> : null}
              {p.sale ? <span className="sale-tag">Save {p.sale}%</span> : null}
            </div>
            {p.sale ? <span className="countdown pdp-deal" aria-live="off">⏱ Expires in: <Countdown /></span> : null}

            {info ? <p className="pdp-desc">{info.copy}</p> : null}

            {sold !== undefined ? (
              <div className="pdp-sold">
                <div className="sold">Sold: {p.sold ?? 0}/{p.stock}{sold >= 75 && sold < 100 ? " — almost gone" : ""}</div>
                <div className="progress" aria-hidden="true"><i style={{ width: `${sold}%` }} /></div>
              </div>
            ) : null}

            <PurchaseActions p={p} />

            <dl className="pdp-facts">
              <div><dt>SKU:</dt><dd>GR-{p.cat.toUpperCase()}-{String(p.id).padStart(4, "0")}</dd></div>
              <div><dt>Category:</dt><dd><Link href="/#categories">{category?.name ?? "Products"}</Link></dd></div>
              <div><dt>Unit:</dt><dd>{p.unit}</dd></div>
              <div><dt>Availability:</dt><dd><StockLine p={p} /></dd></div>
            </dl>

            <ul className="perks">
              <li className="perk-row"><span aria-hidden="true">🚚</span>Same-day delivery on orders before 2 PM</li>
              <li className="perk-row"><span aria-hidden="true">🌿</span>Freshness guaranteed or your money back</li>
              <li className="perk-row"><span aria-hidden="true">🏷</span>Members save 15% on their first order</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ======================= DETAILS ======================= */}
      <section className="section">
        <div className="wrap">
          <Tabs
            label="Product information"
            tabs={[
              {
                key: "description",
                label: "Description",
                content: (
                  <>
                    <p>{p.title} from {p.brand}, sold as {p.unit}. {info?.copy}</p>
                    {info ? <p>{info.storage}</p> : null}
                    <p>Prices include VAT; delivery is calculated at checkout.</p>
                  </>
                ),
              },
              {
                key: "details",
                label: "Details",
                content: (
                  <table className="spec-table">
                    <tbody>
                      <tr><th scope="row">Brand</th><td>{p.brand}</td></tr>
                      <tr><th scope="row">Category</th><td>{category?.name ?? "—"}</td></tr>
                      <tr><th scope="row">Unit</th><td>{p.unit}</td></tr>
                      <tr><th scope="row">Storage</th><td>{info?.storage ?? "—"}</td></tr>
                      <tr><th scope="row">SKU</th><td>GR-{p.cat.toUpperCase()}-{String(p.id).padStart(4, "0")}</td></tr>
                    </tbody>
                  </table>
                ),
              },
              { key: "reviews", label: `Reviews (${p.reviews})`, content: <RatingSummary p={p} /> },
            ]}
          />
        </div>
      </section>

      {/* ======================= RELATED ======================= */}
      {related.length ? (
        <section className="section alt">
          <div className="wrap">
            <Carousel label="related products" trackClass="product-track six" head={<h2>You may also like</h2>}>
              {related.map((r) => <ProductCard key={r.id} p={r} />)}
            </Carousel>
          </div>
        </section>
      ) : null}
    </main>
  );
}
