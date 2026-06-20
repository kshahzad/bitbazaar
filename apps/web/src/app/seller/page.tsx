import { Plus, Trash2, Sparkles, Truck, Package } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/format";
import { Badge, EmptyState, SectionHeader } from "@/components/ui";
import { addProduct, deleteProduct } from "./actions";

export default async function SellerCatalogPage() {
  const user = await requireUser();

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { sellerId: user.id },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { type: "PRODUCT", approved: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      {/* Add product */}
      <div>
        <SectionHeader title="Add product" />
        <form action={addProduct} className="card space-y-3 p-5">
          <div>
            <label className="label">Product title</label>
            <input name="title" required className="input" placeholder="e.g. Basmati Rice (per kg)" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" className="input" rows={2} placeholder="Optional" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Price (PKR)</label>
              <input name="price" type="number" min="0" step="1" required className="input" placeholder="320" />
            </div>
            <div>
              <label className="label">Delivery (days)</label>
              <input name="deliveryDays" type="number" min="0" defaultValue={3} className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Stock</label>
              <input name="stock" type="number" min="0" defaultValue={100} className="input" />
            </div>
            <div>
              <label className="label">Region</label>
              <input name="region" className="input" placeholder="Lahore" />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select name="categorySlug" className="input" defaultValue="auto">
              <option value="auto">✨ Auto-detect with AI</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
              <Sparkles className="h-3 w-3" /> Leave on auto and AI assigns the best category.
            </p>
          </div>
          <button className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add product
          </button>
        </form>
      </div>

      {/* Catalog */}
      <div>
        <SectionHeader title="My catalog" subtitle={`${products.length} product(s)`} />
        {products.length === 0 ? (
          <EmptyState title="No products yet" hint="Add your first product on the left." icon={<Package className="h-8 w-8" />} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <div key={p.id} className="card p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{p.title}</h3>
                  {p.category && <Badge color="brand">{p.category.name}</Badge>}
                </div>
                {p.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{p.description}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-900">{money(p.price)}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Truck className="h-3.5 w-3.5" /> {p.deliveryDays}d · {p.stock} in stock
                  </span>
                </div>
                <form action={deleteProduct} className="mt-3">
                  <input type="hidden" name="id" value={p.id} />
                  <button className="btn-ghost w-full text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
