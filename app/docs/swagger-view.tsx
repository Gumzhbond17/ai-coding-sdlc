"use client";

import { useEffect, useRef, useState } from "react";
import "swagger-ui-dist/swagger-ui.css";

// Uses Swagger UI's prebuilt bundle: swagger-ui-react ships apidom as loose ES modules whose
// side-effect registration Turbopack drops ("OpenApi3_1Element.refract is not a function").
// Only the catalog GETs are implemented so far, so "Try it out" is limited to GET.
export default function SwaggerView({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let cancelled = false;
    // Swagger UI touches `window` on import, so load it only in the browser.
    import("swagger-ui-dist/swagger-ui-es-bundle.js")
      .then(({ default: SwaggerUI }) => {
        if (cancelled) return;
        SwaggerUI({
          domNode: node,
          url,
          supportedSubmitMethods: ["get"],
          docExpansion: "list",
          defaultModelsExpandDepth: 0,
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      node.replaceChildren();
    };
  }, [url]);

  return (
    <>
      {status === "loading" ? <p>Loading API reference…</p> : null}
      {status === "error" ? <p role="alert">Couldn&apos;t load the API reference. Download the spec above instead.</p> : null}
      {/* Swagger UI owns this node's children; keep React content out of it. */}
      <div ref={ref} />
    </>
  );
}
