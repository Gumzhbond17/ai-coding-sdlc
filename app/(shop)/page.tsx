import Link from "next/link";
import { searchHref } from "@/lib/product-query";
import Countdown from "@/app/ui/countdown";
import { BrandCarousel, CategoryCarousel, HomeHero, SaverCarousel } from "@/app/ui/home-sections";
import ProductTabs from "@/app/ui/product-tabs";
import SignupForm from "@/app/ui/signup-form";

// Static shell; every data section fetches its JSON from /api/* in the browser (see app/ui/home-sections.tsx).
export default function Home() {
  return (
    <main>
      {/* ======================= HERO ======================= */}
      <section className="hero">
        <HomeHero />
      </section>

      {/* ======================= CATEGORIES ======================= */}
      <section className="section" id="categories">
        <div className="wrap">
          <CategoryCarousel />
        </div>
      </section>

      {/* ======================= FEATURED BRANDS ======================= */}
      <section className="section">
        <div className="wrap">
          <BrandCarousel />
        </div>
      </section>

      {/* ======================= TOP SAVER ======================= */}
      <section className="section">
        <div className="wrap">
          <SaverCarousel
            head={
              <>
                <h2>Top Saver Today</h2>
                <Link href={searchHref({ section: "saver" })} className="sec-link">All Offers</Link>
                <span className="countdown" aria-live="off">⏱ Expires in: <Countdown /></span>
              </>
            }
            aside={
              <aside className="promo" aria-labelledby="promoTitle">
                <h3 id="promoTitle">15% OFF</h3>
                <p>For new member sign up<br />at the first time</p>
                <SignupForm />
              </aside>
            }
          />
        </div>
      </section>

      {/* ======================= BEST SELLER ======================= */}
      <section className="section alt">
        <div className="wrap">
          <ProductTabs title="Best Seller" label="best sellers" trackId="bestTrack" section="best" />
        </div>
      </section>

      {/* ======================= JUST LANDING ======================= */}
      <section className="section alt" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ProductTabs title="Just Landing" label="new arrivals" trackId="newTrack" section="new" />
        </div>
      </section>
    </main>
  );
}
