import { notFound } from "next/navigation";
import { MapPin, Wallet, Clock, FileText, Check, Gavel } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { getSessionUser } from "@/lib/auth";
import { money, timeAgo } from "@/lib/format";
import { Badge, StatusBadge, Stars, Avatar } from "@/components/ui";
import { acceptBid, submitBid, markWorkComplete, approveWork } from "../actions";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();

  const request = await prisma.serviceRequest.findUnique({
    where: { id },
    include: {
      category: true,
      requester: true,
      bids: { include: { pro: true }, orderBy: { price: "asc" } },
      contract: { include: { pro: true, requester: true } },
    },
  });
  if (!request) notFound();

  const isOwner = user?.id === request.requesterId;
  const canBid = !!user && !isOwner;
  const myBid = request.bids.find((b) => b.proId === user?.id);
  const cheapest = request.bids[0]?.id;
  const topRated = [...request.bids].sort((a, b) => b.pro.rating - a.pro.rating)[0]?.id;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{request.title}</h1>
          <StatusBadge status={request.status} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          {request.category && <Badge color="brand">{request.category.name}</Badge>}
          {request.city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {request.city}
            </span>
          )}
          {request.budget != null && (
            <span className="inline-flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5" /> Budget {money(request.budget)}
            </span>
          )}
          <span>· posted {timeAgo(request.createdAt)} by {request.requester.name}</span>
        </div>
      </div>

      <div className="card p-5">
        <p className="whitespace-pre-wrap text-slate-700">{request.description}</p>
      </div>

      {/* Contract panel */}
      {request.contract ? (
        <ContractPanel
          contract={request.contract}
          requestStatus={request.status}
          isOwner={isOwner}
          isPro={user?.id === request.contract.proId}
        />
      ) : (
        <>
          {/* Bid form — any signed-in member who isn't the requester can bid */}
          {canBid && (
            <div className="card p-5">
              <h2 className="mb-3 font-semibold text-slate-900">
                {myBid ? "Update your bid" : "Submit a bid"}
              </h2>
              <form action={submitBid} className="grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="requestId" value={request.id} />
                <div>
                  <label className="label">Your price (PKR)</label>
                  <input
                    name="price"
                    type="number"
                    min="1"
                    required
                    defaultValue={myBid?.price}
                    className="input"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="label">Duration (days)</label>
                  <input
                    name="durationDays"
                    type="number"
                    min="1"
                    defaultValue={myBid?.durationDays ?? 1}
                    className="input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Message</label>
                  <textarea
                    name="message"
                    className="input"
                    rows={2}
                    defaultValue={myBid?.message ?? ""}
                    placeholder="Can start tomorrow. Includes parts."
                  />
                </div>
                <div className="sm:col-span-2">
                  <button className="btn-primary w-full">
                    <Gavel className="h-4 w-4" /> {myBid ? "Update bid" : "Submit bid"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Bids comparison (UC-25) */}
          <div>
            <h2 className="mb-3 font-semibold text-slate-900">
              Bids ({request.bids.length})
            </h2>
            {request.bids.length === 0 ? (
              <div className="card p-8 text-center text-sm text-slate-500">No bids yet.</div>
            ) : (
              <div className="space-y-3">
                {request.bids.map((b) => (
                  <div key={b.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={b.pro.name} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{b.pro.name}</span>
                          {b.id === cheapest && <Badge color="green">Lowest price</Badge>}
                          {b.id === topRated && b.id !== cheapest && <Badge color="amber">Top rated</Badge>}
                        </div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-slate-500">
                          <Stars value={b.pro.rating} />
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {b.durationDays}d
                          </span>
                        </div>
                        {b.message && <p className="mt-1 text-sm text-slate-600">{b.message}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-slate-900">{money(b.price)}</span>
                      {isOwner && (
                        <form action={acceptBid}>
                          <input type="hidden" name="bidId" value={b.id} />
                          <button className="btn-primary">
                            <Check className="h-4 w-4" /> Accept
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ContractPanel({
  contract,
  requestStatus,
  isOwner,
  isPro,
}: {
  contract: {
    id: string;
    scope: string;
    cost: number;
    timelineDays: number;
    terms: string | null;
    status: string;
    pro: { name: string };
    requester: { name: string };
  };
  requestStatus: string;
  isOwner: boolean;
  isPro: boolean;
}) {
  const workSubmitted = requestStatus === "COMPLETED";
  const done = contract.status === "COMPLETED";
  return (
    <div className="card border-l-4 border-brand-500 p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900">
          <FileText className="h-5 w-5 text-brand-600" /> Contract
        </h2>
        <StatusBadge status={contract.status} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Field label="Professional" value={contract.pro.name} />
        <Field label="Cost" value={money(contract.cost)} />
        <Field label="Timeline" value={`${contract.timelineDays} day(s)`} />
      </div>

      <div className="mt-4">
        <div className="label">Scope</div>
        <p className="whitespace-pre-wrap text-sm text-slate-700">{contract.scope}</p>
      </div>
      {contract.terms && (
        <div className="mt-3">
          <div className="label">Terms</div>
          <p className="text-sm text-slate-600">{contract.terms}</p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        {!done && isPro && !workSubmitted && (
          <form action={markWorkComplete}>
            <input type="hidden" name="contractId" value={contract.id} />
            <button className="btn-primary">
              <Check className="h-4 w-4" /> Mark work complete
            </button>
          </form>
        )}
        {!done && isPro && workSubmitted && (
          <span className="text-sm text-slate-500">Awaiting requester approval.</span>
        )}
        {!done && isOwner && workSubmitted && (
          <form action={approveWork}>
            <input type="hidden" name="contractId" value={contract.id} />
            <button className="btn-primary">
              <Check className="h-4 w-4" /> Approve &amp; complete
            </button>
          </form>
        )}
        {!done && isOwner && !workSubmitted && (
          <span className="text-sm text-slate-500">Work in progress.</span>
        )}
        {done && <span className="text-sm font-medium text-emerald-600">Completed.</span>}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold text-slate-900">{value}</div>
    </div>
  );
}
