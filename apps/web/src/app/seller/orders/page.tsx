import { Check, X, Truck, PackageCheck, ShoppingCart } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";
import { money, timeAgo } from "@/lib/format";
import { StatusBadge, EmptyState, SectionHeader, Avatar } from "@/components/ui";
import { setOrderStatus } from "./actions";

function StatusButton({
  orderId,
  status,
  children,
  variant = "primary",
}: {
  orderId: string;
  status: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  return (
    <form action={setOrderStatus}>
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="status" value={status} />
      <button className={variant === "primary" ? "btn-primary" : "btn-ghost"}>{children}</button>
    </form>
  );
}

export default async function SellerOrdersPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { sellerId: user.id },
    include: { items: true, buyer: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <SectionHeader title="Incoming orders" subtitle="Accept, dispatch and complete buyer orders." />

      {orders.length === 0 ? (
        <EmptyState title="No orders yet" hint="Orders from buyers will appear here." icon={<ShoppingCart className="h-8 w-8" />} />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={o.buyer.name} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{o.buyer.name}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-xs text-slate-500">
                      #{o.id.slice(0, 8).toUpperCase()} · {timeAgo(o.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="text-lg font-bold text-slate-900">{money(o.total)}</div>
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
                {o.status === "PENDING" && (
                  <>
                    <StatusButton orderId={o.id} status="ACCEPTED">
                      <Check className="h-4 w-4" /> Accept
                    </StatusButton>
                    <StatusButton orderId={o.id} status="REJECTED" variant="ghost">
                      <X className="h-4 w-4" /> Reject
                    </StatusButton>
                  </>
                )}
                {o.status === "ACCEPTED" && (
                  <StatusButton orderId={o.id} status="DISPATCHED">
                    <Truck className="h-4 w-4" /> Mark dispatched
                  </StatusButton>
                )}
                {o.status === "DISPATCHED" && (
                  <StatusButton orderId={o.id} status="DELIVERED">
                    <PackageCheck className="h-4 w-4" /> Mark delivered
                  </StatusButton>
                )}
                {(o.status === "DELIVERED" || o.status === "COMPLETED") && (
                  <span className="text-sm text-slate-500">
                    {o.status === "COMPLETED"
                      ? "Completed."
                      : "Waiting for buyer to confirm receipt."}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
