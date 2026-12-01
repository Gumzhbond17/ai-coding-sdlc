import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { GET as getJson } from "@/app/docs/openapi.json/route";
import { GET as getYaml } from "@/app/docs/openapi.yaml/route";

const source = readFileSync("openapi.yaml", "utf8");

describe("GET /docs/openapi.yaml", () => {
  it("serves openapi.yaml unchanged as YAML", async () => {
    const res = getYaml();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/yaml; charset=utf-8");
    expect(await res.text()).toBe(source);
  });
});

describe("GET /docs/openapi.json", () => {
  it("serves the same document as JSON", async () => {
    const res = getJson();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/^application\/json/);
    expect(await res.json()).toEqual(parse(source));
  });

  it("is an OpenAPI 3.1 document listing the implemented routes", async () => {
    const doc = await getJson().json();
    expect(doc.openapi).toBe("3.1.0");
    expect(Object.keys(doc.paths)).toEqual(
      expect.arrayContaining(["/api/categories", "/api/brands", "/api/banners", "/api/products", "/api/hello"]),
    );
  });
});
