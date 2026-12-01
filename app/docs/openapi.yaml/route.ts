import { openapiYaml } from "@/lib/openapi";

export function GET() {
  return new Response(openapiYaml, { headers: { "Content-Type": "application/yaml; charset=utf-8" } });
}
