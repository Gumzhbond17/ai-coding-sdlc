"use client";

import { useEffect, useState } from "react";
import styles from "./design.module.css";

export default function CopyButton({ value, children }: { value: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (insecure origin / permissions); the value stays visible to copy by hand.
    }
  }

  return (
    <button type="button" className={styles.copy} onClick={copy} title={`Copy ${value}`}>
      {copied ? "Copied ✓" : (children ?? value)}
    </button>
  );
}
