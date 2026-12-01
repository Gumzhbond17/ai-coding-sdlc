import type { Metadata } from "next";
import Link from "next/link";
import { openapi } from "@/lib/openapi";
import styles from "./docs.module.css";
import SwaggerView from "./swagger-view";

export const metadata: Metadata = {
  title: `API Docs · ${openapi.info.title}`,
  description: openapi.info.summary,
};

export default function DocsPage() {
  return (
    <main className={styles.root}>
      <header className={styles.head}>
        <div>
          <h1>{openapi.info.title}</h1>
          <p>OpenAPI {openapi.info.version} · generated from <code>openapi.yaml</code></p>
        </div>
        <nav aria-label="Spec downloads" className={styles.links}>
          <a href="/docs/openapi.yaml" download="openapi.yaml">openapi.yaml</a>
          <a href="/docs/openapi.json" download="openapi.json">openapi.json</a>
          <Link href="/">Storefront</Link>
        </nav>
      </header>
      <SwaggerView url="/docs/openapi.json" />
    </main>
  );
}
