import type { NextRequest } from "next/server";
import { dealEndsAt, problem, toProductSummary } from "@/lib/api";
import { parseProductQuery } from "@/lib/product-query";
import { listProducts } from "@/lib/queries";

// GET /api/products — list, filter, search, sort and page products.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const { query, errors } = parseProductQuery((key) => params.get(key) ?? undefined);
  if (errors.length) return problem(400, "bad-request", "Invalid query parameters", { detail: errors.join(" ") });

  const { items, page, limit, total } = await listProducts(query);
  const endsAt = dealEndsAt();
  return Response.json({ items: items.map((p) => toProductSummary(p, endsAt)), page, limit, total });
}
