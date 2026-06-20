"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@bidbazaar/db";
import { classifyService } from "@bidbazaar/core/ai";
import { buildProfessionalMessage, toWaLink } from "@bidbazaar/core/whatsapp";
import { requireUser } from "@/lib/auth";

export interface CreateRequestResult {
  requestId: string;
  categoryName: string;
  notifications: Array<{ proName: string; link: string }>;
}

/** UC-21 → UC-23: post a request, AI-categorize it, notify matching pros. */
export async function createRequest(input: {
  title: string;
  description: string;
  city?: string;
  budget?: number;
}): Promise<CreateRequestResult> {
  const user = await requireUser();

  const existing = (await prisma.category.findMany({ where: { type: "SERVICE" } })).map((c) => ({
    name: c.name,
    slug: c.slug,
    type: "SERVICE" as const,
  }));
  const result = await classifyService(`${input.title}. ${input.description}`, existing);

  let category = await prisma.category.findUnique({ where: { slug: result.slug } });
  if (!category) {
    category = await prisma.category.create({
      data: {
        name: result.categoryName,
        slug: result.slug,
        type: "SERVICE",
        description: result.suggestion?.description,
        aiGenerated: true,
        approved: true,
      },
    });
  }

  const request = await prisma.serviceRequest.create({
    data: {
      requesterId: user.id,
      title: input.title,
      description: input.description,
      city: input.city || null,
      budget: input.budget ?? null,
      categoryId: category.id,
      status: "MATCHING",
    },
  });

  // Find matching professionals (same category, optionally same city).
  const proLinks = await prisma.proCategory.findMany({
    where: { categoryId: category.id },
    include: { pro: true },
  });
  const notifications = proLinks
    .filter((pl) => !input.city || !pl.pro.city || pl.pro.city === input.city)
    .map((pl) => ({
      proName: pl.pro.name,
      link: toWaLink(
        pl.pro.phone ?? "",
        buildProfessionalMessage({
          proName: pl.pro.name,
          categoryName: category!.name,
          city: input.city,
          requestTitle: input.title,
          requestId: request.id.slice(0, 8).toUpperCase(),
        }),
      ),
    }));

  revalidatePath("/services");
  return { requestId: request.id, categoryName: category.name, notifications };
}

/** UC-24: a professional submits (or updates) a bid. */
export async function submitBid(formData: FormData) {
  const user = await requireUser();
  const requestId = String(formData.get("requestId") || "");
  const price = parseFloat(String(formData.get("price") || "0")) || 0;
  const durationDays = parseInt(String(formData.get("durationDays") || "1"), 10) || 1;
  const message = String(formData.get("message") || "").trim() || null;
  if (!requestId || price <= 0) return;

  await prisma.bid.upsert({
    where: { requestId_proId: { requestId, proId: user.id } },
    create: { requestId, proId: user.id, price, durationDays, message },
    update: { price, durationDays, message, status: "SUBMITTED" },
  });

  revalidatePath(`/services/${requestId}`);
}

/** UC-25 → UC-27: accept a bid → generate a contract. */
export async function acceptBid(formData: FormData) {
  const user = await requireUser();
  const bidId = String(formData.get("bidId") || "");
  const bid = await prisma.bid.findUnique({
    where: { id: bidId },
    include: { request: true, pro: true },
  });
  if (!bid || bid.request.requesterId !== user.id) return;

  await prisma.contract.create({
    data: {
      requestId: bid.requestId,
      bidId: bid.id,
      requesterId: user.id,
      proId: bid.proId,
      scope: `${bid.request.title}\n\n${bid.request.description}`,
      cost: bid.price,
      timelineDays: bid.durationDays,
      terms:
        "Work to be completed per the agreed scope and timeline. The requester approves the work upon completion.",
      status: "ACTIVE",
    },
  });

  await prisma.bid.update({ where: { id: bid.id }, data: { status: "ACCEPTED" } });
  await prisma.bid.updateMany({
    where: { requestId: bid.requestId, id: { not: bid.id } },
    data: { status: "REJECTED" },
  });
  await prisma.serviceRequest.update({
    where: { id: bid.requestId },
    data: { status: "IN_PROGRESS" },
  });

  revalidatePath(`/services/${bid.requestId}`);
  revalidatePath("/pro");
}

/** UC-29: professional marks work complete (awaits requester approval). */
export async function markWorkComplete(formData: FormData) {
  const user = await requireUser();
  const contractId = String(formData.get("contractId") || "");
  const contract = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!contract || contract.proId !== user.id) return;
  await prisma.serviceRequest.update({
    where: { id: contract.requestId },
    data: { status: "COMPLETED" },
  });
  revalidatePath(`/services/${contract.requestId}`);
  revalidatePath("/pro");
}

/** Requester approves completed work → contract is marked complete. */
export async function approveWork(formData: FormData) {
  const user = await requireUser();
  const contractId = String(formData.get("contractId") || "");
  const contract = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!contract || contract.requesterId !== user.id) return;

  await prisma.contract.update({
    where: { id: contractId },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
  revalidatePath(`/services/${contract.requestId}`);
  revalidatePath("/pro");
}
