import { getBrands } from "@/lib/queries";

// GET /api/brands — featured brand offers for the home page.
export async function GET() {
  return Response.json({ items: await getBrands() });
}
