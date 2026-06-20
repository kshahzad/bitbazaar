"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { classifyProduct, parseShoppingList } from "@bidbazaar/core/ai";
import { rankSellers } from "@bidbazaar/core/ranking";
import { buildOrderMessage, toWaLink } from "@bidbazaar/core/whatsapp";
import type { RankedSeller } from "@bidbazaar/core/types";
import { requireUser } from "@/lib/auth";

export interface AnalyzedItem {
  name: string;
  quantity?: string;
  rawLine: string;
  categoryName: string;
  isNew: boolean;
  offers: RankedSeller[];
}

export interface AnalyzeResult {
  listId: string;
  items: AnalyzedItem[];
}

function qtyMultiplier(q?: string | null): number {
  if (!q) return 1;
  const m = q.match(/\d+(\.\d+)?/);
  return m ? Math.max(1, Math.round(parseFloat(m[0]))) : 1;
}

/** UC-02 → UC-05: parse a raw list, categorize each item, match & rank sellers. */
export async function analyzeList(
  rawText: string,
  source: "TEXT" | "IMAGE" | "PDF" = "TEXT",
): Promise<AnalyzeResult> {
  const user = await requireUser();
  const parsed = await parseShoppingList(rawText);

  const existingCats = (
    await prisma.category.findMany({ where: { type: "PRODUCT" } })
  ).map((c) => ({ name: c.name, slug: c.slug, type: "PRODUCT" as const }));

  const items: AnalyzedItem[] = [];
  const itemRows: Array<{
    rawLine: string;
    name: string;
    quantity?: string;
    normalizedName: string;
    categoryId: string;
  }> = [];

  for (const item of parsed) {
    const result = await classifyProduct(item.name, existingCats);

    // Resolve (or create) the category record — classify once, reuse below.
    let category = await prisma.category.findUnique({ where: { slug: result.slug } });
    if (!category) {
      // UC-03: AI generated a new category — store it for admin review.
      category = await prisma.category.create({
        data: {
          name: result.categoryName,
          slug: result.slug,
          type: "PRODUCT",
          description: result.suggestion?.description,
          aiGenerated: true,
          approved: false,
        },
      });
      existingCats.push({ name: category.name, slug: category.slug, type: "PRODUCT" });
    }

    // Match seller products in this category (fallback: title contains the name).
    let products = await prisma.product.findMany({
      where: { active: true, categoryId: category.id },
      include: { seller: true },
    });
    if (products.length === 0) {
      products = await prisma.product.findMany({
        where: { active: true, title: { contains: item.normalizedName } },
        include: { seller: true },
      });
    }

    const offers = rankSellers(
      products.map((p) => ({
        sellerId: p.sellerId,
        sellerName: p.seller.companyName || p.seller.name,
        productId: p.id,
        productTitle: p.title,
        price: p.price,
        rating: p.seller.rating,
        deliveryDays: p.deliveryDays,
      })),
    ).slice(0, 5);

    items.push({
      name: item.name,
      quantity: item.quantity,
      rawLine: item.rawLine,
      categoryName: category.name,
      isNew: result.isNew,
      offers,
    });
    itemRows.push({
      rawLine: item.rawLine,
      name: item.name,
      quantity: item.quantity,
      normalizedName: item.normalizedName,
      categoryId: category.id,
    });
  }

  const list = await prisma.shoppingList.create({
    data: {
      buyerId: user.id,
      rawText,
      source,
      status: "MATCHED",
      items: { create: itemRows },
    },
  });

  return { listId: list.id, items };
}

async function createOrdersInternal(
  buyerId: string,
  selections: Array<{ productId: string; quantity?: string }>,
  note?: string,
) {
  const buyer = await prisma.user.findUniqueOrThrow({ where: { id: buyerId } });
  const productIds = selections.map((s) => s.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: { seller: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  // Group selections by seller.
  const bySeller = new Map<string, Array<{ productId: string; quantity?: string }>>();
  for (const sel of selections) {
    const p = byId.get(sel.productId);
    if (!p) continue;
    const arr = bySeller.get(p.sellerId) ?? [];
    arr.push(sel);
    bySeller.set(p.sellerId, arr);
  }

  const results: Array<{
    orderId: string;
    sellerName: string;
    total: number;
    whatsappLink: string;
  }> = [];

  for (const [sellerId, sels] of bySeller) {
    const seller = products.find((p) => p.sellerId === sellerId)!.seller;
    const itemsData = sels.map((s) => {
      const p = byId.get(s.productId)!;
      const mult = qtyMultiplier(s.quantity);
      return {
        productId: p.id,
        title: p.title,
        quantity: s.quantity ?? "1",
        unitPrice: p.price,
        lineTotal: p.price * mult,
      };
    });
    const total = itemsData.reduce((sum, i) => sum + i.lineTotal, 0);

    const order = await prisma.order.create({
      data: {
        buyerId,
        sellerId,
        status: "PENDING",
        total,
        note,
        items: { create: itemsData },
      },
    });

    const message = buildOrderMessage({
      sellerName: seller.companyName || seller.name,
      buyerName: buyer.name,
      orderId: order.id.slice(0, 8).toUpperCase(),
      items: itemsData.map((i) => ({ title: i.title, quantity: i.quantity })),
      note,
    });
    const whatsappLink = toWaLink(seller.phone ?? "", message);
    await prisma.order.update({ where: { id: order.id }, data: { whatsappLink } });

    results.push({
      orderId: order.id,
      sellerName: seller.companyName || seller.name,
      total,
      whatsappLink,
    });
  }

  return results;
}

/** UC-06: confirm selected offers → create orders and WhatsApp links. */
export async function createOrders(
  selections: Array<{ productId: string; quantity?: string }>,
  note?: string,
) {
  const user = await requireUser();
  return createOrdersInternal(user.id, selections, note);
}

/** One-click order from the browse grid. */
export async function quickOrder(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") || "");
  const quantity = String(formData.get("quantity") || "1");
  if (!productId) return;
  await createOrdersInternal(user.id, [{ productId, quantity }]);
  revalidatePath("/orders");
  redirect("/orders");
}
