import { ratingBreakdown, type Product } from "@/lib/catalog";
import Stars from "./stars";

export default function RatingSummary({ p }: { p: Product }) {
  const rows = ratingBreakdown(p);

  return (
    <div className="rating-summary">
      <div className="rating-avg">
        <strong>{p.rating.toFixed(1)}</strong>
        <Stars rating={p.rating} />
        <small>Based on {p.reviews} {p.reviews === 1 ? "review" : "reviews"}</small>
      </div>
      <ul className="rating-bars" aria-label="Ratings breakdown">
        {rows.map((r) => (
          <li key={r.stars}>
            <span aria-hidden="true">{r.stars} ★</span>
            <div className="progress" aria-hidden="true"><i style={{ width: `${p.reviews ? (r.count / p.reviews) * 100 : 0}%` }} /></div>
            <span aria-hidden="true">{r.count}</span>
            <span className="sr-only">{r.count} {r.stars}-star reviews</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
