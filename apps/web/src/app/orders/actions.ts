"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";

/** UC-08: buyer confirms the order was delivered → order completes. */
export async function confirmDelivery(formData: FormData) {
  const user = await requireUser();
  const orderId = String(formData.get("orderId") || "");
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.buyerId !== user.id) return;

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "COMPLETED" },
  });

  revalidatePath("/orders");
  revalidatePath("/dashboard");
}
