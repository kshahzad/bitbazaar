// Quick offline smoke test of the core AI/ranking/WhatsApp logic (no DB/auth).
import { parseShoppingList, classifyProduct, classifyService } from "../packages/core/src/ai/index.js";
import { rankSellers } from "../packages/core/src/ranking.js";
import { buildOrderMessage, toWaLink } from "../packages/core/src/messaging/whatsapp.js";

const existing = [
  { name: "Grocery", slug: "grocery", type: "PRODUCT" as const },
  { name: "Dairy", slug: "dairy", type: "PRODUCT" as const },
];

async function main() {
  const items = await parseShoppingList("2kg Rice\n1kg Sugar\n5 Milk Packs");
  console.log("UC-02 parsed:", items.map((i) => `${i.name}[${i.quantity ?? "-"}]`).join(", "));

  console.log("UC-03 Milk ->", (await classifyProduct("Milk", existing)).categoryName);
  console.log("UC-03 Smart Water Bottle ->", (await classifyProduct("Smart Water Bottle", existing)).categoryName);
  console.log("UC-22 'Need AC repair' ->", (await classifyService("Need AC repair", [])).categoryName);
  console.log("UC-22 'roof leak fix' ->", (await classifyService("roof leak fix", [])).categoryName);

  const ranked = rankSellers([
    { sellerId: "A", sellerName: "Seller A", productId: "p1", productTitle: "Rice", price: 10, rating: 4.8, deliveryDays: 1 },
    { sellerId: "B", sellerName: "Seller B", productId: "p2", productTitle: "Rice", price: 9, rating: 4.3, deliveryDays: 3 },
  ]);
  console.log("UC-04 ranking:", ranked.map((r) => `${r.sellerName}=${r.score}`).join("  "));

  const msg = buildOrderMessage({
    sellerName: "Seller A",
    buyerName: "John",
    orderId: "12345",
    items: [{ title: "Rice", quantity: "2kg" }, { title: "Milk", quantity: "5 packs" }],
  });
  console.log("UC-06 wa.me link:", toWaLink("+923009990001", msg).slice(0, 64) + "…");
}

main();
