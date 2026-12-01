"use client";

import { useSyncExternalStore } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

// Time left until local midnight (deal expiry).
function remaining() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  return `${pad(Math.floor(s / 3600))} : ${pad(Math.floor(s / 60) % 60)} : ${pad(s % 60)}`;
}

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}

export default function Countdown() {
  // Server snapshot is a fixed placeholder so prerendering never reads the clock.
  const text = useSyncExternalStore(subscribe, remaining, () => "00 : 00 : 00");
  return <span>{text}</span>;
}
