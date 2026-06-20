"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { requireRole } from "@/lib/auth";

export async function approveCategory(formData: FormData) {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") || "");
  await prisma.category.update({ where: { id }, data: { approved: true } });
  revalidatePath("/admin");
}

export async function deleteCategory(formData: FormData) {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") || "");
  // Detach references first so the delete can't orphan rows.
  await prisma.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
  await prisma.shoppingItem.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
  await prisma.serviceRequest.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
  await prisma.category.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin");
}
