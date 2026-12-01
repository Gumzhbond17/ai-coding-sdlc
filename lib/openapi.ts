import { parse } from "yaml";
import source from "@/openapi.yaml";

// openapi.yaml at the repo root is the API contract; /docs renders it with Swagger UI.
export const openapiYaml = source;

export const openapi = parse(source) as {
  info: { title: string; version: string; summary?: string };
};
