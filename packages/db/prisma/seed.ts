/**
 * Seed script — populates BidBazaar with a realistic demo dataset.
 * Idempotent: clears core tables then recreates everything.
 * Run with:  pnpm db:seed
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function clear() {
  // Delete in FK-safe order.
  await prisma.message.deleteMany();
  await prisma.review.deleteMany();
  await prisma.escrowTransaction.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.serviceRequest.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.shoppingItem.deleteMany();
  await prisma.shoppingList.deleteMany();
  await prisma.product.deleteMany();
  await prisma.sellerCategory.deleteMany();
  await prisma.proCategory.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  console.log("🌱  Seeding BidBazaar…");
  await clear();

  // ── Categories ────────────────────────────────────────────────────────────
  async function cat(
    name: string,
    type: "PRODUCT" | "SERVICE",
    parentId?: string,
    icon?: string,
  ) {
    return prisma.category.create({
      data: { name, slug: slugify(name), type, parentId, icon },
    });
  }

  // Product taxonomy
  const grocery = await cat("Grocery", "PRODUCT", undefined, "🛒");
  const dairy = await cat("Dairy", "PRODUCT", undefined, "🥛");
  const electronics = await cat("Electronics", "PRODUCT", undefined, "📱");
  const hardware = await cat("Hardware", "PRODUCT", undefined, "🔧");
  await cat("Rice & Grains", "PRODUCT", grocery.id);
  await cat("Sugar & Sweeteners", "PRODUCT", grocery.id);
  await cat("Milk & Cream", "PRODUCT", dairy.id);

  // Service taxonomy
  const electrician = await cat("Electrician", "SERVICE", undefined, "⚡");
  const plumber = await cat("Plumber", "SERVICE", undefined, "🚰");
  const hvac = await cat("HVAC Technician", "SERVICE", undefined, "❄️");
  const lawyer = await cat("Lawyer", "SERVICE", undefined, "⚖️");
  const accountant = await cat("Accountant", "SERVICE", undefined, "🧮");
  const designer = await cat("Designer", "SERVICE", undefined, "🎨");

  // ── Users ─────────────────────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      name: "Platform Admin",
      phone: "+923000000000",
      email: "admin@bidbazaar.app",
      role: "ADMIN",
      city: "Lahore",
      verified: true,
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: "John Buyer",
      phone: "+923001234567",
      email: "buyer@bidbazaar.app",
      role: "BUYER",
      city: "Lahore",
      verified: true,
    },
  });

  const sellerA = await prisma.user.create({
    data: {
      name: "Seller A",
      companyName: "FreshMart Wholesale",
      phone: "+923009990001",
      email: "sellera@bidbazaar.app",
      role: "SELLER",
      city: "Lahore",
      rating: 4.8,
      ratingCount: 132,
      verified: true,
    },
  });

  const sellerB = await prisma.user.create({
    data: {
      name: "Seller B",
      companyName: "ValueBazaar Traders",
      phone: "+923009990002",
      email: "sellerb@bidbazaar.app",
      role: "SELLER",
      city: "Karachi",
      rating: 4.3,
      ratingCount: 88,
      verified: true,
    },
  });

  const requester = await prisma.user.create({
    data: {
      name: "Sara Requester",
      phone: "+923007654321",
      email: "requester@bidbazaar.app",
      role: "REQUESTER",
      city: "Lahore",
      verified: true,
    },
  });

  const proAli = await prisma.user.create({
    data: {
      name: "Ali Khan",
      companyName: "Ali Electric Works",
      phone: "+923008880001",
      email: "ali@bidbazaar.app",
      role: "PROFESSIONAL",
      city: "Lahore",
      rating: 4.9,
      ratingCount: 210,
      verified: true,
      kycStatus: "VERIFIED",
      bio: "Licensed electrician, 12 years experience in commercial wiring.",
    },
  });

  const proAhmed = await prisma.user.create({
    data: {
      name: "Ahmed Raza",
      companyName: "CoolAir HVAC",
      phone: "+923008880002",
      email: "ahmed@bidbazaar.app",
      role: "PROFESSIONAL",
      city: "Lahore",
      rating: 4.7,
      ratingCount: 156,
      verified: true,
      kycStatus: "VERIFIED",
      bio: "HVAC & AC repair specialist. Same-day service available.",
    },
  });

  // Seller & professional category links
  await prisma.sellerCategory.createMany({
    data: [
      { sellerId: sellerA.id, categoryId: grocery.id },
      { sellerId: sellerA.id, categoryId: dairy.id },
      { sellerId: sellerB.id, categoryId: grocery.id },
      { sellerId: sellerB.id, categoryId: electronics.id },
    ],
  });
  await prisma.proCategory.createMany({
    data: [
      { proId: proAli.id, categoryId: electrician.id },
      { proId: proAhmed.id, categoryId: hvac.id },
      { proId: proAhmed.id, categoryId: electrician.id },
    ],
  });

  // ── Products (note competing Rice offers, à la PRD UC-05) ──────────────────
  await prisma.product.createMany({
    data: [
      {
        sellerId: sellerA.id,
        categoryId: grocery.id,
        title: "Basmati Rice (per kg)",
        description: "Premium long-grain basmati rice.",
        price: 320,
        deliveryDays: 1,
        region: "Lahore, Punjab",
        stock: 500,
      },
      {
        sellerId: sellerB.id,
        categoryId: grocery.id,
        title: "Basmati Rice (per kg)",
        description: "Economy basmati rice, bulk packs.",
        price: 290,
        deliveryDays: 3,
        region: "Nationwide",
        stock: 800,
      },
      {
        sellerId: sellerA.id,
        categoryId: grocery.id,
        title: "Refined Sugar (per kg)",
        price: 150,
        deliveryDays: 1,
        region: "Lahore, Punjab",
        stock: 300,
      },
      {
        sellerId: sellerA.id,
        categoryId: dairy.id,
        title: "Fresh Milk (1L pack)",
        price: 210,
        deliveryDays: 1,
        region: "Lahore, Punjab",
        stock: 200,
      },
      {
        sellerId: sellerB.id,
        categoryId: electronics.id,
        title: "Smart Water Bottle",
        description: "Tracks hydration, glows to remind you to drink.",
        price: 4500,
        deliveryDays: 5,
        region: "Nationwide",
        stock: 40,
      },
    ],
  });

  // ── A sample shopping list (UC-02 output) ──────────────────────────────────
  const list = await prisma.shoppingList.create({
    data: {
      buyerId: buyer.id,
      rawText: "2kg Rice\n1kg Sugar\n5 Milk Packs",
      source: "TEXT",
      items: {
        create: [
          {
            rawLine: "2kg Rice",
            name: "Rice",
            quantity: "2kg",
            normalizedName: "rice",
            categoryId: grocery.id,
          },
          {
            rawLine: "1kg Sugar",
            name: "Sugar",
            quantity: "1kg",
            normalizedName: "sugar",
            categoryId: grocery.id,
          },
          {
            rawLine: "5 Milk Packs",
            name: "Milk",
            quantity: "5 packs",
            normalizedName: "milk",
            categoryId: dairy.id,
          },
        ],
      },
    },
  });

  // ── A sample service request with competing bids (UC-21 → UC-25) ───────────
  const request = await prisma.serviceRequest.create({
    data: {
      requesterId: requester.id,
      title: "Need AC repair for office",
      description:
        "Two split AC units not cooling. Need diagnosis and repair at our office in Gulberg, Lahore.",
      categoryId: hvac.id,
      city: "Lahore",
      budget: 15000,
      status: "MATCHING",
      bids: {
        create: [
          {
            proId: proAhmed.id,
            price: 12000,
            durationDays: 1,
            message: "Can start tomorrow morning. Includes gas refill.",
          },
          {
            proId: proAli.id,
            price: 10000,
            durationDays: 2,
            message: "Available this week. Parts billed separately.",
          },
        ],
      },
    },
  });

  // Reviews to back up ratings
  await prisma.review.createMany({
    data: [
      {
        authorId: requester.id,
        targetId: proAhmed.id,
        rating: 5,
        comment: "Fast and professional.",
      },
      {
        authorId: buyer.id,
        targetId: sellerA.id,
        rating: 5,
        comment: "Next-day delivery, great quality.",
      },
    ],
  });

  console.log("✅  Seed complete.");
  console.log("\nDemo accounts (log in with phone — dev OTP is shown on screen):");
  console.table([
    { role: "ADMIN", name: admin.name, phone: admin.phone },
    { role: "BUYER", name: buyer.name, phone: buyer.phone },
    { role: "SELLER", name: sellerA.name, phone: sellerA.phone },
    { role: "SELLER", name: sellerB.name, phone: sellerB.phone },
    { role: "REQUESTER", name: requester.name, phone: requester.phone },
    { role: "PROFESSIONAL", name: proAli.name, phone: proAli.phone },
    { role: "PROFESSIONAL", name: proAhmed.name, phone: proAhmed.phone },
  ]);
  console.log(
    `\nSeeded: list ${list.id.slice(0, 6)}…, request ${request.id.slice(0, 6)}…`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
