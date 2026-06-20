import { prisma } from "@bidbazaar/db";
import { json, preflight } from "@/lib/api";

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

/** Public open service requests for the mobile app: GET /api/services?cat=&city= */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("cat") ?? undefined;
  const city = searchParams.get("city") ?? undefined;

  const requests = await prisma.serviceRequest.findMany({
    where: {
      status: { in: ["OPEN", "MATCHING", "IN_PROGRESS"] },
      ...(cat ? { category: { slug: cat } } : {}),
      ...(city ? { city } : {}),
    },
    include: { category: true, _count: { select: { bids: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return json(
    requests.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      city: r.city,
      budget: r.budget,
      currency: r.currency,
      status: r.status,
      categoryName: r.category?.name ?? null,
      bidCount: r._count.bids,
      createdAt: r.createdAt,
    })),
  );
}
