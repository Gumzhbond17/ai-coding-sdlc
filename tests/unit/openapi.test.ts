import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { openapi, openapiYaml } from "@/lib/openapi";
import { MAX_LIMIT, MAX_PAGE, MAX_Q, PAGE_SIZE, SECTIONS, SORTS } from "@/lib/product-query";
import { BASE, ajv, parameters, resolve, spec, type Schema } from "../helpers/openapi";

const METHODS = ["get", "post", "put", "patch", "delete"];

describe("lib/openapi", () => {
  it("exports openapi.yaml verbatim", () => {
    expect(openapiYaml).toBe(readFileSync("openapi.yaml", "utf8"));
  });

  it("parses it into the OpenAPI 3.1 document", () => {
    expect(openapi.info).toMatchObject({ title: "Greenly Grocery API", version: "0.1.0" });
    expect(spec.openapi).toBe("3.1.0");
  });
});

describe("openapi.yaml is well-formed", () => {
  it("resolves every $ref", () => {
    const refs: string[] = [];
    const walk = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === "object") {
        for (const [k, v] of Object.entries(node)) if (k === "$ref") refs.push(v as string); else walk(v);
      }
    };
    walk(spec);
    expect(refs.length).toBeGreaterThan(0);
    expect(refs.filter((ref) => resolve({ $ref: ref }) === undefined)).toEqual([]);
  });

  it("gives every operation a unique operationId", () => {
    const ids = Object.values(spec.paths).flatMap((item) =>
      Object.entries(item).filter(([m]) => METHODS.includes(m)).map(([, op]) => (op as { operationId: string }).operationId),
    );
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(Object.keys(spec.components.schemas))("compiles schema %s as strict JSON Schema 2020-12", (name) => {
    expect(ajv.getSchema(`${BASE}#/$defs/${name}`)).toBeTypeOf("function");
  });
});

describe("GET /api/products parameters match lib/product-query.ts", () => {
  const schema = Object.fromEntries(parameters("/api/products").map((p) => [p.name, resolve<Schema>(p.schema)]));

  it("documents exactly the parameters the parser reads", () => {
    expect(Object.keys(schema).sort()).toEqual(["category", "featured", "limit", "page", "q", "section", "sort"]);
  });

  it("sort: same values, same default", () => {
    expect(schema.sort).toMatchObject({ enum: Object.keys(SORTS), default: "relevance" });
  });

  it("section: same values", () => {
    expect(schema.section.enum).toEqual(Object.keys(SECTIONS));
  });

  it("q: same maximum length", () => {
    expect(schema.q).toMatchObject({ type: "string", maxLength: MAX_Q });
  });

  it("featured: boolean", () => {
    expect(schema.featured).toMatchObject({ type: "boolean" });
  });

  it("limit: same bounds and default", () => {
    expect(schema.limit).toMatchObject({ type: "integer", minimum: 1, maximum: MAX_LIMIT, default: PAGE_SIZE });
  });

  it("page: same bounds and default", () => {
    expect(schema.page).toMatchObject({ type: "integer", minimum: 1, maximum: MAX_PAGE, default: 1 });
  });
});
