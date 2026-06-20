"use server";

import { redirect } from "next/navigation";
import { prisma } from "@bidbazaar/db";
import { createSession } from "@/lib/auth";

function isEmail(s: string) {
  return s.includes("@");
}
function normalizeIdentity(raw: string) {
  const s = raw.trim();
  if (isEmail(s)) return s.toLowerCase();
  // phone: keep a leading +, strip other non-digits
  const plus = s.startsWith("+") ? "+" : "";
  return plus + s.replace(/[^\d]/g, "");
}

export interface OtpResult {
  ok: boolean;
  identity?: string;
  devCode?: string;
  error?: string;
}

/** UC-01: request a one-time passcode. In dev the code is returned for display. */
export async function requestOtp(rawIdentity: string): Promise<OtpResult> {
  const identity = normalizeIdentity(rawIdentity || "");
  if (!identity || identity.length < 4) {
    return { ok: false, error: "Enter a valid phone number or email." };
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await prisma.otpCode.create({
    data: {
      identity,
      code,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });
  // In production: send via SMS/WhatsApp/email here.
  console.log(`[OTP] ${identity} -> ${code}`);
  return { ok: true, identity, devCode: code };
}

export interface VerifyInput {
  identity: string;
  code: string;
  name?: string;
}

/** Verify the OTP, creating the account on first login. */
export async function verifyOtp(input: VerifyInput): Promise<OtpResult> {
  const identity = normalizeIdentity(input.identity || "");
  const code = (input.code || "").trim();

  const otp = await prisma.otpCode.findFirst({
    where: { identity, code, consumed: false },
    orderBy: { createdAt: "desc" },
  });
  if (!otp || otp.expiresAt < new Date()) {
    return { ok: false, error: "Invalid or expired code." };
  }
  await prisma.otpCode.update({ where: { id: otp.id }, data: { consumed: true } });

  const where = isEmail(identity) ? { email: identity } : { phone: identity };
  let user = await prisma.user.findUnique({ where });
  if (!user) {
    // Every new account is a unified member (can buy, sell, request and bid).
    user = await prisma.user.create({
      data: {
        name: input.name?.trim() || "New User",
        role: "MEMBER",
        verified: true,
        ...(isEmail(identity) ? { email: identity } : { phone: identity }),
      },
    });
  }

  await createSession(user.id);
  redirect("/dashboard");
}

/** Dev convenience: log in directly as a seeded demo account. */
export async function demoLogin(formData: FormData) {
  const userId = String(formData.get("userId") || "");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");
  await createSession(user.id);
  redirect("/dashboard");
}
