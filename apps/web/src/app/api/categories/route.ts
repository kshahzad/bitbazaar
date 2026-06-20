import { prisma } from "@bidbazaar/db";
import { json, preflight } from "@/lib/api";

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

/** Categories for filters: GET /api/categories?type=PRODUCT|SERVICE */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? undefined;

  const categories = await prisma.category.findMany({
    where: { approved: true, ...(type ? { type } : {}) },
    orderBy: { name: "asc" },
  });

  return json(
    categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, type: c.type, icon: c.icon })),
  );
}
