"use client";

import { useState } from "react";
import type { GalleryView, Product } from "@/lib/catalog";

export default function ProductGallery({ p, views }: { p: Product; views: GalleryView[] }) {
  const [current, setCurrent] = useState(0);

  return (
    <div className="gallery">
      <div className="gallery-main" style={{ background: p.bg }}>
        {p.sale ? <span className="sale-tag">Save {p.sale}%</span> : null}
        <span aria-hidden="true">{views[current]?.icon}</span>
        <span className="sr-only">{p.title} — {views[current]?.label}</span>
      </div>
      {views.length > 1 ? (
        <div className="gallery-thumbs">
          {views.map((v, i) => (
            <button
              key={v.label}
              type="button"
              aria-label={`Show ${v.label}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            >
              <span aria-hidden="true">{v.icon}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
