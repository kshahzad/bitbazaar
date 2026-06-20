import { prisma } from "@bidbazaar/db";
import { json, preflight } from "@/lib/api";

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

/** Public product listing for the mobile app: GET /api/products?q=&cat= */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? undefined;
  const cat = searchParams.get("cat") ?? undefined;

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(cat ? { category: { slug: cat } } : {}),
      ...(q ? { title: { contains: q } } : {}),
    },
    include: { seller: true, category: true },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return json(
    products.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      currency: p.currency,
      deliveryDays: p.deliveryDays,
      region: p.region,
      sellerName: p.seller.companyName || p.seller.name,
      sellerRating: p.seller.rating,
      categoryName: p.category?.name ?? null,
    })),
  );
}
