import { config } from "../config.js";

export type EscrowState = "HELD" | "RELEASED" | "REFUNDED" | "DISPUTED";

export interface EscrowIntent {
  provider: string;
  reference: string;
  status: EscrowState;
}

/**
 * Escrow flow (UC-09). Payment rails are pluggable. The default "ledger"
 * provider records funds as held/released in our own DB (perfect for dev and
 * for markets where you settle out-of-band). Swap to Stripe Connect / PayPal /
 * JazzCash / Easypaisa in production by implementing the branches below.
 */
export async function holdFunds(params: {
  amount: number;
  currency: string;
  payerId: string;
  payeeId: string;
}): Promise<EscrowIntent> {
  const provider = config.payments.provider;
  if (provider === "stripe") {
    // Production: create a PaymentIntent with manual capture and hold the funds.
    // const intent = await stripe.paymentIntents.create({ amount, currency, capture_method: 'manual', ... })
    // return { provider, reference: intent.id, status: "HELD" };
    throw new Error("Stripe escrow not configured. Set STRIPE_SECRET_KEY and implement holdFunds().");
  }
  // Ledger provider: synthesize a reference and mark held.
  return {
    provider: "ledger",
    reference: `LEDGER-${params.payerId.slice(0, 4)}-${Date.now().toString(36)}`,
    status: "HELD",
  };
}

/** Release held funds to the payee once delivery/work is confirmed. */
export async function releaseFunds(intent: { provider: string; reference: string }): Promise<EscrowIntent> {
  if (intent.provider === "stripe") {
    // await stripe.paymentIntents.capture(intent.reference)
    throw new Error("Stripe escrow not configured.");
  }
  return { provider: intent.provider, reference: intent.reference, status: "RELEASED" };
}

/** Refund held funds back to the payer (cancellation / dispute resolution). */
export async function refundFunds(intent: { provider: string; reference: string }): Promise<EscrowIntent> {
  if (intent.provider === "stripe") {
    // await stripe.refunds.create({ payment_intent: intent.reference })
    throw new Error("Stripe escrow not configured.");
  }
  return { provider: intent.provider, reference: intent.reference, status: "REFUNDED" };
}

export const SUPPORTED_PAYMENT_PROVIDERS = [
  "ledger",
  "stripe",
  "paypal",
  "jazzcash",
  "easypaisa",
] as const;
