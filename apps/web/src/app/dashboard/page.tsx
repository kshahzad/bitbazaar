import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Gavel,
  Wrench,
  Tags,
  ScanLine,
  Store,
  Plus,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";

  const [ordersPlaced, productsListed, requestsPosted, bidsSubmitted] = await Promise.all([
    prisma.order.count({ where: { buyerId: user.id } }),
    prisma.product.count({ where: { sellerId: user.id } }),
    prisma.serviceRequest.count({ where: { requesterId: user.id } }),
    prisma.bid.count({ where: { proId: user.id } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-brand-600">{isAdmin ? "Admin" : "Member"}</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Hello, {user.name.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-slate-600">
          Buy products, sell your own, hire professionals, or bid for work — all from one account.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={ShoppingCart} label="Orders placed" value={ordersPlaced} />
        <Stat icon={Package} label="Products listed" value={productsListed} />
        <Stat icon={Gavel} label="Requests posted" value={requestsPosted} />
        <Stat icon={Wrench} label="Bids submitted" value={bidsSubmitted} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          I want to…
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickAction href="/shop/upload" icon={ScanLine} title="Tell us what you need" desc="Type or scan a list — get matched with sellers" />
          <QuickAction href="/shop" icon={Package} title="Browse products" desc="Explore the catalog and compare offers" />
          <QuickAction href="/seller" icon={Store} title="Sell a product" desc="List items — AI auto-categorizes them" />
          <QuickAction href="/services/new" icon={Plus} title="Post a service request" desc="Describe a job — pros bid for it" />
          <QuickAction href="/services" icon={Gavel} title="Find work to bid on" desc="Browse open jobs and submit bids" />
          <QuickAction href="/orders" icon={ShoppingCart} title="My orders" desc="Track purchases and confirm receipt" />
          {isAdmin && (
            <QuickAction href="/admin" icon={Tags} title="Admin console" desc="Manage users and categories" />
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
}) {
  return (
    <div className="card p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  desc: string;
}) {
  return (
    <Link href={href} className="card group flex items-center gap-4 p-5 hover:ring-brand-300">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <div className="font-semibold text-slate-900">{title}</div>
        <div className="text-sm text-slate-500">{desc}</div>
      </div>
      <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
