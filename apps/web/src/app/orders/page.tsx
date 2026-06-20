import Link from "next/link";
import { MessageCircle, Package, Check } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";
import { money, timeAgo } from "@/lib/format";
import { StatusBadge, EmptyState, SectionHeader } from "@/components/ui";
import { confirmDelivery } from "./actions";

export default async function OrdersPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { buyerId: user.id },
    include: { items: true, seller: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My orders"
        subtitle="Track your purchases and confirm when they arrive."
        action={
          <Link href="/shop/upload" className="btn-primary">
            New order
          </Link>
        }
      />

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          hint="Tell us what you need or browse the marketplace to place your first order."
          icon={<Package className="h-8 w-8" />}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {o.seller.companyName || o.seller.name}
                    </span>
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    #{o.id.slice(0, 8).toUpperCase()} · {timeAgo(o.createdAt)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-slate-900">{money(o.total)}</div>
                </div>
              </div>

              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {o.items.map((it) => (
                  <li key={it.id} className="flex justify-between py-1.5">
                    <span className="text-slate-700">
                      {it.title}
                      {it.quantity ? <span className="text-slate-400"> · {it.quantity}</span> : null}
                    </span>
                    <span className="text-slate-500">{money(it.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                {o.whatsappLink && (
                  <a href={o.whatsappLink} target="_blank" rel="noreferrer" className="btn-ghost">
                    <MessageCircle className="h-4 w-4" /> Message seller
                  </a>
                )}
                {["PENDING", "ACCEPTED", "DISPATCHED", "DELIVERED"].includes(o.status) && (
                  <form action={confirmDelivery}>
                    <input type="hidden" name="orderId" value={o.id} />
                    <button className="btn-primary">
                      <Check className="h-4 w-4" /> Confirm receipt
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
