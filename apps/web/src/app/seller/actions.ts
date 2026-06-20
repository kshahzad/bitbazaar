"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { classifyProduct } from "@bidbazaar/core/ai";
import { requireUser } from "@/lib/auth";

/** UC-11/Catalog: add a product. Category is auto-detected by AI if not chosen. */
export async function addProduct(formData: FormData) {
  const user = await requireUser();

  const title = String(formData.get("title") || "").trim();
  if (!title) return;
  const description = String(formData.get("description") || "").trim() || null;
  const price = parseFloat(String(formData.get("price") || "0")) || 0;
  const deliveryDays = parseInt(String(formData.get("deliveryDays") || "3"), 10) || 3;
  const region = String(formData.get("region") || "").trim() || null;
  const stock = parseInt(String(formData.get("stock") || "100"), 10) || 100;
  const chosenSlug = String(formData.get("categorySlug") || "").trim();

  // Resolve category: explicit choice, else AI auto-detect (creating if new).
  let categoryId: string | null = null;
  if (chosenSlug && chosenSlug !== "auto") {
    const c = await prisma.category.findUnique({ where: { slug: chosenSlug } });
    categoryId = c?.id ?? null;
  } else {
    const existing = (await prisma.category.findMany({ where: { type: "PRODUCT" } })).map((c) => ({
      name: c.name,
      slug: c.slug,
      type: "PRODUCT" as const,
    }));
    const result = await classifyProduct(title, existing);
    let category = await prisma.category.findUnique({ where: { slug: result.slug } });
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: result.categoryName,
          slug: result.slug,
          type: "PRODUCT",
          description: result.suggestion?.description,
          aiGenerated: true,
          approved: true,
        },
      });
    }
    categoryId = category.id;
  }

  await prisma.product.create({
    data: { sellerId: user.id, title, description, price, deliveryDays, region, stock, categoryId },
  });

  if (categoryId) {
    await prisma.sellerCategory
      .create({ data: { sellerId: user.id, categoryId } })
      .catch(() => {}); // ignore duplicate links
  }

  revalidatePath("/seller");
  revalidatePath("/shop");
}

export async function deleteProduct(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const product = await prisma.product.findUnique({ where: { id } });
  if (product && (product.sellerId === user.id || user.role === "ADMIN")) {
    await prisma.product.delete({ where: { id } });
  }
  revalidatePath("/seller");
  revalidatePath("/shop");
}
