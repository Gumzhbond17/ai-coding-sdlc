import { getBanners } from "@/lib/queries";

// GET /api/banners — hero banners for the home page.
export async function GET() {
  return Response.json({ items: await getBanners() });
}
