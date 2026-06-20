import Link from "next/link";
import { Search, Truck, MapPin, ShoppingCart } from "lucide-react";
import { prisma } from "@bidbazaar/db";
import { getSessionUser } from "@/lib/auth";
import { money } from "@/lib/format";
import { Stars, Badge, EmptyState, SectionHeader } from "@/components/ui";
import { quickOrder } from "./actions";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q, cat } = await searchParams;
  const user = await getSessionUser();
  const isBuyer = !!user;

  const categories = await prisma.category.findMany({
    where: { type: "PRODUCT", approved: true },
    orderBy: { name: "asc" },
  });

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(cat ? { category: { slug: cat } } : {}),
      ...(q ? { title: { contains: q } } : {}),
    },
    include: { seller: true, category: true },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  const qs = (next: { cat?: string }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (next.cat) p.set("cat", next.cat);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Marketplace"
        subtitle="Browse products from verified sellers and order in one click."
        action={
          <Link href="/shop/upload" className="btn-primary">
            <ShoppingCart className="h-4 w-4" /> Upload a list
          </Link>
        }
      />

      <form action="/shop" className="relative">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search products…"
          className="input pl-9"
        />
        {cat && <input type="hidden" name="cat" value={cat} />}
      </form>

      <div className="flex flex-wrap gap-2">
        <Link
          href={qs({})}
          className={`chip ${!cat ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={qs({ cat: c.slug })}
            className={`chip ${cat === c.slug ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {c.icon && <span>{c.icon}</span>} {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products found"
          hint="Try a different search or category, or upload a shopping list to request items."
          icon={<Search className="h-8 w-8" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{p.title}</h3>
                {p.category && <Badge color="brand">{p.category.name}</Badge>}
              </div>
              {p.description && (
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{p.description}</p>
              )}

              <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {p.seller.companyName || p.seller.name}
                  </span>
                  <Stars value={p.seller.rating} />
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5" /> {p.deliveryDays}d
                  </span>
                  {p.region && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {p.region}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                <div className="text-xl font-bold text-slate-900">{money(p.price)}</div>
                {isBuyer ? (
                  <form action={quickOrder}>
                    <input type="hidden" name="productId" value={p.id} />
                    <input type="hidden" name="quantity" value="1" />
                    <button className="btn-primary">
                      <ShoppingCart className="h-4 w-4" /> Order
                    </button>
                  </form>
                ) : (
                  <Link href="/login" className="btn-ghost">
                    Log in to order
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
