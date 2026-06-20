import Link from "next/link";
import { Gavel, FileText, Clock } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";
import { money, timeAgo } from "@/lib/format";
import { StatusBadge, EmptyState, SectionHeader, Badge } from "@/components/ui";

export default async function ProWorkspacePage() {
  const user = await requireUser();

  const [bids, contracts] = await Promise.all([
    prisma.bid.findMany({
      where: { proId: user.id },
      include: { request: { include: { category: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contract.findMany({
      where: { proId: user.id },
      include: { request: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <SectionHeader title="My contracts" subtitle="Active and completed work." />
        {contracts.length === 0 ? (
          <EmptyState title="No contracts yet" hint="Win a bid to start a contract." icon={<FileText className="h-8 w-8" />} />
        ) : (
          <div className="space-y-3">
            {contracts.map((c) => (
              <Link key={c.id} href={`/services/${c.requestId}`} className="card flex items-center justify-between gap-3 p-4 hover:ring-brand-300">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{c.request.title}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {money(c.cost)} · {c.timelineDays}d
                  </div>
                </div>
                <FileText className="h-5 w-5 text-brand-500" />
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader title="My bids" subtitle="Track the jobs you've bid on." />
        {bids.length === 0 ? (
          <EmptyState title="No bids yet" hint="Find a job and place your first bid." icon={<Gavel className="h-8 w-8" />} />
        ) : (
          <div className="space-y-3">
            {bids.map((b) => (
              <Link key={b.id} href={`/services/${b.requestId}`} className="card flex items-center justify-between gap-3 p-4 hover:ring-brand-300">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{b.request.title}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                    {b.request.category && <Badge color="brand">{b.request.category.name}</Badge>}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {b.durationDays}d
                    </span>
                    <span>· {timeAgo(b.createdAt)}</span>
                  </div>
                </div>
                <span className="text-lg font-bold text-slate-900">{money(b.price)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
