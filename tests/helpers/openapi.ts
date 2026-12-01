import Ajv2020, { type ValidateFunction } from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { expect } from "vitest";
import { openapi } from "@/lib/openapi";

// openapi.yaml (OpenAPI 3.1) as a JSON Schema 2020-12 validator, so tests can check real responses
// against the contract instead of re-stating it field by field.

export type Schema = Record<string, unknown>;
type Ref = { $ref: string };
type Media = { schema: Schema };
type SpecResponse = { description: string; content?: Record<string, Media> };
type Parameter = { name: string; in: string; required?: boolean; schema: Schema };
type Operation = { operationId: string; parameters?: (Parameter | Ref)[]; responses: Record<string, SpecResponse | Ref> };

export type Spec = {
  openapi: string;
  info: { title: string; version: string };
  paths: Record<string, Record<string, Operation | (Parameter | Ref)[]>>;
  components: { schemas: Record<string, Schema>; parameters: Record<string, Parameter>; responses: Record<string, SpecResponse> };
};

export const spec = openapi as unknown as Spec;

export const BASE = "https://greenly.example/openapi.json";

// Component refs are relative to the spec document; point them at the copy registered under BASE.
const rebase = (schema: unknown): Schema =>
  JSON.parse(JSON.stringify(schema).replaceAll('"#/components/schemas/', `"${BASE}#/$defs/`));

export const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
addFormats(ajv);
ajv.addKeyword("example"); // OpenAPI annotation, not JSON Schema
ajv.addFormat("password", true); // OpenAPI UI hint, accepts any string
ajv.addSchema({ $id: BASE, $defs: rebase(spec.components.schemas) });

const isRef = (x: object): x is Ref => "$ref" in x;

/** Follows a local `#/components/...` ref. */
export function resolve<T>(node: T | Ref): T {
  if (!isRef(node as object)) return node as T;
  const parts = (node as Ref).$ref.replace(/^#\//, "").split("/");
  return parts.reduce<unknown>((at, key) => (at as Record<string, unknown>)?.[key], spec) as T;
}

export function operation(path: string, method = "get") {
  const op = spec.paths[path]?.[method] as Operation | undefined;
  if (!op) throw new Error(`openapi.yaml has no ${method.toUpperCase()} ${path}`);
  return op;
}

export const parameters = (path: string, method = "get") =>
  (operation(path, method).parameters ?? []).map((p) => resolve<Parameter>(p));

const validators = new Map<string, { contentType: string; validate: ValidateFunction }>();

/** The documented content type and a schema validator for one response of one operation. */
export function contract(path: string, method: string, status: number) {
  const key = `${method} ${path} ${status}`;
  let entry = validators.get(key);
  if (!entry) {
    const raw = operation(path, method).responses[String(status)];
    if (!raw) throw new Error(`openapi.yaml has no ${status} response for ${method.toUpperCase()} ${path}`);
    const [[contentType, media]] = Object.entries(resolve<SpecResponse>(raw).content ?? {});
    entry = { contentType, validate: ajv.compile(rebase(media.schema)) };
    validators.set(key, entry);
  }
  return entry;
}

/** Asserts a real Response has the documented status, content type and body schema. */
export async function expectContract(res: Response, path: string, status: number, method = "get") {
  const { contentType, validate } = contract(path, method, status);
  expect(res.status).toBe(status);
  expect(res.headers.get("content-type")?.split(";")[0]).toBe(contentType);
  const body = await res.json();
  validate(body);
  // An empty list reads better in a failure than `false`: Ajv says which field broke which rule.
  expect(validate.errors?.map((e) => `${e.instancePath || "/"} ${e.message}`) ?? []).toEqual([]);
  return body;
}
