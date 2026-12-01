"use client";

import { useEffect, useState } from "react";

// Browser-side JSON fetches against our own /api routes (visible in DevTools → Network → Fetch/XHR).
// Responses are reused for a minute, matching the server's cacheLife, so switching tabs back and
// forth or revisiting a page doesn't refetch.
const TTL = 60_000;
const cache = new Map<string, { at: number; promise: Promise<unknown> }>();

function load<T>(url: string): Promise<T> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return hit.promise as Promise<T>;
  const promise = fetch(url, { headers: { Accept: "application/json" } }).then((res) => {
    if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
    return res.json() as Promise<T>;
  });
  promise.catch(() => cache.delete(url)); // a retry should hit the network again
  cache.set(url, { at: Date.now(), promise });
  return promise;
}

type Result<T> = { url: string; data?: T; error?: boolean };

export function useApi<T>(url: string) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    load<T>(url).then(
      (data) => { if (live) setResult({ url, data }); },
      () => { if (live) setResult({ url, error: true }); },
    );
    return () => { live = false; };
  }, [url, attempt]);

  // A result for an older URL counts as loading, so a new query never flashes stale data.
  const current = result?.url === url ? result : null;
  return {
    data: current?.data,
    error: current?.error ?? false,
    loading: !current,
    retry: () => { setResult(null); setAttempt((n) => n + 1); },
  };
}

/** Grey blocks the size of the real tiles while a section loads. */
export function Placeholders({ count, label }: { count: number; label: string }) {
  return (
    <>
      <span className="sr-only" role="status">Loading {label}…</span>
      {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton" aria-hidden="true" />)}
    </>
  );
}

export function LoadError({ what, retry }: { what: string; retry: () => void }) {
  return (
    <div className="load-error" role="alert">
      <p>Couldn&apos;t load {what}.</p>
      <button type="button" className="btn-outline" onClick={retry}>Try again</button>
    </div>
  );
}
