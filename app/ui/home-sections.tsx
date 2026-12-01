"use client";

import Link from "next/link";
import { fromProductSummary, type ItemList, type ProductPage } from "@/lib/api";
import type { Banner, Brand, Category } from "@/lib/catalog";
import { apiProductsHref, searchHref } from "@/lib/product-query";
import Carousel from "./carousel";
import ProductCard from "./product-card";
import { LoadError, Placeholders, useApi } from "./use-api";

// Home page sections. Each one fetches its JSON from the /api routes in the browser.

const lines = (text?: string) => text?.split("\n").flatMap((line, i) => (i ? [<br key={i} />, line] : [line]));

// First icon is the large foreground art; a second one sits behind it on the main banner.
function BannerArt({ banner }: { banner: Banner }) {
  const [front, back] = banner.icons;
  return (
    <>
      {back ? <span className="banner-art second" aria-hidden="true">{back}</span> : null}
      {front ? <span className="banner-art" aria-hidden="true">{front}</span> : null}
    </>
  );
}

export function HomeHero() {
  const { data, error, loading, retry } = useApi<ItemList<Banner>>("/api/banners");
  if (error) return <div className="wrap"><LoadError what="banners" retry={retry} /></div>;
  const main = data?.items.find((b) => b.placement === "main");
  const side = data?.items.find((b) => b.placement === "side");

  return (
    <div className="wrap hero-grid" aria-busy={loading}>
      <article className="banner banner-main">
        {main ? (
          <>
            <h1>{main.title}</h1>
            <p>{lines(main.text)}</p>
            <Link href={main.cta.href} className="btn-light">{main.cta.label}</Link>
            <BannerArt banner={main} />
            <div className="banner-arrows">
              <button type="button" className="arrow" aria-label="Previous slide">‹</button>
              <button type="button" className="arrow is-active" aria-label="Next slide">›</button>
            </div>
          </>
        ) : null}
      </article>
      <article className="banner banner-side">
        {side ? (
          <>
            <h2>{side.title}</h2>
            <p>{lines(side.text)}</p>
            <Link href={side.cta.href} className="btn-light">{side.cta.label}</Link>
            <BannerArt banner={side} />
          </>
        ) : null}
      </article>
    </div>
  );
}

export function CategoryCarousel() {
  const { data, error, retry } = useApi<ItemList<Category>>("/api/categories");
  return (
    <Carousel
      label="categories"
      trackClass="cat-track"
      head={<><h2>Browse by Category</h2><Link href="/search" className="sec-link">All Categories</Link></>}
    >
      {error ? <LoadError what="categories" retry={retry} />
      : !data ? <Placeholders count={8} label="categories" />
      : data.items.map((c) => (
        <Link key={c.key} href={searchHref({ category: c.key })} className="cat">
          <span aria-hidden="true">{c.icon}</span>
          <span>{c.name}</span>
        </Link>
      ))}
    </Carousel>
  );
}

export function BrandCarousel() {
  const { data, error, retry } = useApi<ItemList<Brand>>("/api/brands");
  return (
    <Carousel
      label="brands"
      trackClass="brand-track"
      head={<><h2>Featured Brands</h2><Link href={searchHref({ sort: "discount" })} className="sec-link">All Offers</Link></>}
    >
      {error ? <LoadError what="brands" retry={retry} />
      : !data ? <Placeholders count={4} label="brands" />
      : data.items.map((b) => (
        <Link key={b.label} href={b.href ?? "/search"} className="brand-card">
          <div className="thumb" style={{ background: b.bg }} aria-hidden="true">{b.icon}</div>
          <small>{b.label}</small>
          <strong>{b.title}</strong>
        </Link>
      ))}
    </Carousel>
  );
}

type SaverProps = { head: React.ReactNode; aside: React.ReactNode };

// Top Saver Today: the deals carousel next to the sign-up promo.
export function SaverCarousel({ head, aside }: SaverProps) {
  const { data, error, retry } = useApi<ProductPage>(apiProductsHref({ section: "saver", limit: 24 }));
  return (
    <Carousel label="deals" trackClass="product-track" head={head} aside={aside}>
      {error ? <LoadError what="deals" retry={retry} />
      : !data ? <Placeholders count={4} label="deals" />
      : data.items.map((s) => <ProductCard key={s.id} p={fromProductSummary(s)} />)}
    </Carousel>
  );
}
