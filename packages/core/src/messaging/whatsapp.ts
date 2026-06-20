import { config } from "../config.js";

export interface OrderMessageInput {
  sellerName: string;
  buyerName: string;
  orderId: string;
  items: Array<{ title: string; quantity?: string | null }>;
  note?: string;
}

/** UC-06: build the WhatsApp order request text. */
export function buildOrderMessage(i: OrderMessageInput): string {
  const lines = i.items
    .map((it) => `• ${it.title}${it.quantity ? ` — ${it.quantity}` : ""}`)
    .join("\n");
  return (
    `Hello ${i.sellerName},\n\n` +
    `*Order Request* (BidBazaar)\n\n` +
    `${lines}\n\n` +
    (i.note ? `Note: ${i.note}\n\n` : "") +
    `Buyer: ${i.buyerName}\n` +
    `Order ID: ${i.orderId}`
  );
}

export interface ProMessageInput {
  proName: string;
  categoryName: string;
  city?: string | null;
  requestTitle: string;
  requestId: string;
}

/** UC-23: notify a professional about a matching job. */
export function buildProfessionalMessage(i: ProMessageInput): string {
  return (
    `Hi ${i.proName},\n\n` +
    `A new *${i.categoryName}* job${i.city ? ` in ${i.city}` : ""} matches your profile:\n\n` +
    `"${i.requestTitle}"\n\n` +
    `Open BidBazaar to submit your bid.\n` +
    `Request ID: ${i.requestId}`
  );
}

/** Build a click-to-chat wa.me link with a prefilled message. */
export function toWaLink(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface SendResult {
  channel: "link" | "cloud";
  link?: string;
  ok: boolean;
  detail?: string;
}

/**
 * Send a WhatsApp message.
 *  - provider "link" (default): returns a wa.me link to open — no API, no cost.
 *  - provider "cloud": posts via the Meta WhatsApp Cloud API.
 */
export async function sendWhatsApp(to: string, message: string): Promise<SendResult> {
  if (config.whatsapp.provider === "cloud" && config.whatsapp.token && config.whatsapp.phoneId) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${config.whatsapp.phoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.whatsapp.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: to.replace(/[^\d]/g, ""),
            type: "text",
            text: { body: message },
          }),
        },
      );
      return { channel: "cloud", ok: res.ok, detail: res.ok ? "sent" : `HTTP ${res.status}` };
    } catch (e) {
      return { channel: "cloud", ok: false, detail: String(e) };
    }
  }
  return { channel: "link", ok: true, link: toWaLink(to, message) };
}
