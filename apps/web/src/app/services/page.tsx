import Link from "next/link";
import { MapPin, Users, Wallet, Gavel, Plus } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { getSessionUser } from "@/lib/auth";
import { money, timeAgo } from "@/lib/format";
import { Badge, StatusBadge, EmptyState, SectionHeader } from "@/components/ui";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; city?: string }>;
}) {
  const { cat, city } = await searchParams;
  const user = await getSessionUser();

  const categories = await prisma.category.findMany({
    where: { type: "SERVICE", approved: true },
    orderBy: { name: "asc" },
  });

  const requests = await prisma.serviceRequest.findMany({
    where: {
      status: { in: ["OPEN", "MATCHING", "IN_PROGRESS"] },
      ...(cat ? { category: { slug: cat } } : {}),
      ...(city ? { city } : {}),
    },
    include: { category: true, requester: true, _count: { select: { bids: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Service requests"
        subtitle="Browse open jobs to bid on, or post your own request."
        action={
          user ? (
            <Link href="/services/new" className="btn-primary">
              <Plus className="h-4 w-4" /> Post a request
            </Link>
          ) : undefined
        }
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href="/services"
          className={`chip ${!cat ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/services?cat=${c.slug}`}
            className={`chip ${cat === c.slug ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {c.icon && <span>{c.icon}</span>} {c.name}
          </Link>
        ))}
      </div>

      {requests.length === 0 ? (
        <EmptyState title="No open requests" hint="Check back soon, or post your own request." icon={<Gavel className="h-8 w-8" />} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((r) => (
            <Link key={r.id} href={`/services/${r.id}`} className="card block p-5 hover:ring-brand-300">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{r.title}</h3>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{r.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {r.category && <Badge color="brand">{r.category.name}</Badge>}
                {r.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {r.city}
                  </span>
                )}
                {r.budget != null && (
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5" /> Budget {money(r.budget)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {r._count.bids} bid(s)
                </span>
                <span>· {timeAgo(r.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
