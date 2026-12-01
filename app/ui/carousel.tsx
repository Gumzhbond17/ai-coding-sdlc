"use client";

import { useEffect, useRef } from "react";

type Props = {
  head: React.ReactNode; // rendered in .sec-head before the arrows
  label: string; // used in arrow aria-labels, e.g. "categories"
  trackClass: string;
  trackId?: string;
  trackRole?: string;
  aside?: React.ReactNode; // optional right column (Top Saver promo)
  resetKey?: string; // scroll back to start when this changes (tab switch)
  children: React.ReactNode;
};

// Horizontal scroll track whose arrow buttons scroll by one viewport.
export default function Carousel({ head, label, trackClass, trackId, trackRole, aside, resetKey, children }: Props) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (track.current) track.current.scrollLeft = 0;
  }, [resetKey]);

  const scroll = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9 });
  };

  const trackEl = (
    <div ref={track} className={`track ${trackClass}`} id={trackId} role={trackRole}>
      {children}
    </div>
  );

  return (
    <>
      <div className="sec-head">
        {head}
        <div className="arrows">
          <button type="button" className="arrow" onClick={() => scroll(-1)} aria-label={`Scroll ${label} left`}>‹</button>
          <button type="button" className="arrow" onClick={() => scroll(1)} aria-label={`Scroll ${label} right`}>›</button>
        </div>
      </div>
      {aside ? (
        <div className="saver-grid">
          {trackEl}
          {aside}
        </div>
      ) : (
        trackEl
      )}
    </>
  );
}
