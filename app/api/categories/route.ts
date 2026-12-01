import { getCategories } from "@/lib/queries";

// GET /api/categories — prerendered from the cached query, refreshed with the "catalog" tag.
export async function GET() {
  return Response.json({ items: await getCategories() });
}
