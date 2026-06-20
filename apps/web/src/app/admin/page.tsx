import { Check, Trash2, Tags, Users, Sparkles } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireRole } from "@/lib/auth";
import { Badge, SectionHeader } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/format";
import { approveCategory, deleteCategory } from "./actions";

export default async function AdminPage() {
  await requireRole(["ADMIN"]);

  const [pending, categories, users] = await Promise.all([
    prisma.category.findMany({ where: { approved: false }, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] }),
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  return (
    <div className="space-y-10">
      <SectionHeader title="Admin console" subtitle="Manage categories and users." />

      {/* AI category review queue */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
          <Sparkles className="h-4 w-4 text-brand-600" /> AI category review queue
          {pending.length > 0 && <Badge color="amber">{pending.length}</Badge>}
        </h2>
        {pending.length === 0 ? (
          <div className="card p-6 text-sm text-slate-500">Nothing to review — all categories approved.</div>
        ) : (
          <div className="space-y-2">
            {pending.map((c) => (
              <div key={c.id} className="card flex items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    <Badge color={c.type === "PRODUCT" ? "brand" : "blue"}>{c.type}</Badge>
                    {c.aiGenerated && <Badge color="amber">AI</Badge>}
                  </div>
                  {c.description && <p className="text-xs text-slate-500">{c.description}</p>}
                </div>
                <div className="flex gap-2">
                  <form action={approveCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="btn-primary"><Check className="h-4 w-4" /> Approve</button>
                  </form>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="btn-ghost text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
          <Tags className="h-4 w-4 text-brand-600" /> All categories ({categories.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c.id} className="chip bg-white ring-1 ring-slate-200">
              {c.icon} {c.name}
              <span className="text-slate-400">· {c.type.toLowerCase()}</span>
              {!c.approved && <span className="text-amber-600">· pending</span>}
            </span>
          ))}
        </div>
      </section>

      {/* Users */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
          <Users className="h-4 w-4 text-brand-600" /> Users ({users.length})
        </h2>
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Role</th>
                <th className="px-4 py-2">Contact</th>
                <th className="px-4 py-2">City</th>
                <th className="px-4 py-2">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2 font-medium text-slate-800">{u.name}</td>
                  <td className="px-4 py-2"><Badge color="slate">{ROLE_LABELS[u.role] ?? u.role}</Badge></td>
                  <td className="px-4 py-2 text-slate-500">{u.phone || u.email || "—"}</td>
                  <td className="px-4 py-2 text-slate-500">{u.city || "—"}</td>
                  <td className="px-4 py-2 text-slate-500">{u.rating ? u.rating.toFixed(1) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
