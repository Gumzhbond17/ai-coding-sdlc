import { openapi } from "@/lib/openapi";

// Reads no request data, so it is prerendered at build time.
export function GET() {
  return Response.json(openapi);
}
