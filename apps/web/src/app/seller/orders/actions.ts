"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";

const ALLOWED = ["ACCEPTED", "REJECTED", "DISPATCHED", "DELIVERED"];

/** UC-13: seller progresses an order through its lifecycle. */
export async function setOrderStatus(formData: FormData) {
  const user = await requireUser();
  const orderId = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "");
  if (!ALLOWED.includes(status)) return;

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || (order.sellerId !== user.id && user.role !== "ADMIN")) return;

  await prisma.order.update({ where: { id: orderId }, data: { status } });

  revalidatePath("/seller/orders");
  revalidatePath("/dashboard");
}
