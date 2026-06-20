import Link from "next/link";
import { Users, Plus, Gavel } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";
import { timeAgo, money } from "@/lib/format";
import { Badge, StatusBadge, EmptyState, SectionHeader } from "@/components/ui";

export default async function MyRequestsPage() {
  const user = await requireUser();
  const requests = await prisma.serviceRequest.findMany({
    where: { requesterId: user.id },
    include: { category: true, _count: { select: { bids: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My requests"
        subtitle="Review bids and hire the right professional."
        action={
          <Link href="/services/new" className="btn-primary">
            <Plus className="h-4 w-4" /> New request
          </Link>
        }
      />
      {requests.length === 0 ? (
        <EmptyState title="No requests yet" hint="Post your first service request to receive bids." icon={<Gavel className="h-8 w-8" />} />
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Link key={r.id} href={`/services/${r.id}`} className="card flex items-center justify-between gap-3 p-4 hover:ring-brand-300">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{r.title}</span>
                  <StatusBadge status={r.status} />
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                  {r.category && <Badge color="brand">{r.category.name}</Badge>}
                  {r.budget != null && <span>Budget {money(r.budget)}</span>}
                  <span>· {timeAgo(r.createdAt)}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600">
                <Users className="h-4 w-4" /> {r._count.bids}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
