"use client";

import type { Product } from "@/lib/catalog";
import { useStore } from "./store-provider";

// "wish" = bare heart pinned to an image tile; "btn-wish" = 36px bordered square next to a button.
export default function WishButton({ p, className = "wish" }: { p: Product; className?: "wish" | "btn-wish" }) {
  const { toggleWish, wishlist, toast } = useStore();

  return (
    <button
      type="button"
      className={className}
      aria-pressed={wishlist.has(p.id)}
      aria-label={`Add ${p.title} to wishlist`}
      onClick={() => toast(toggleWish(p.id) ? "Added to wishlist" : "Removed from wishlist")}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
    </button>
  );
}
