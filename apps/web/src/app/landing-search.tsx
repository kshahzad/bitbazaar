"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Gavel, Search, ScanLine, Package, Wrench } from "lucide-react";

const EXAMPLES = ["2kg Rice, 1kg Sugar", "AC repair", "Logo design", "Office wiring", "Plumber for leak"];

// Lightweight client-side hint to pick a destination when the user hits Enter.
const SERVICE_HINTS = [
  "repair", "fix", "install", "service", "electric", "plumb", "leak", "wiring",
  "ac ", "a/c", "clean", "paint", "design", "logo", "lawyer", "legal", "account",
  "tax", "roof", "carpenter", "hvac", "technician", "hire", "fitting",
];
function looksLikeService(text: string) {
  const t = text.toLowerCase();
  return SERVICE_HINTS.some((h) => t.includes(h));
}

export function LandingSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();

  const goProducts = () => router.push(`/shop/upload${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  const goPro = () => router.push(`/services/new${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  const onEnter = () => (q && looksLikeService(q) ? goPro() : goProducts());

  return (
    <div className="flex min-h-[72vh] flex-col items-center justify-center text-center">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-md">
          <Gavel className="h-7 w-7" />
        </span>
        <span className="text-5xl font-extrabold tracking-tight text-slate-900">
          Bid<span className="text-brand-600">Bazaar</span>
        </span>
      </div>

      <p className="mt-4 max-w-md text-lg text-slate-600">
        Tell us what you need — sellers and pros come to you with offers and bids.
      </p>

      {/* Single search box */}
      <div className="mt-8 w-full max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onEnter()}
            placeholder="What do you need? e.g. 2kg rice or AC repair"
            autoFocus
            className="w-full rounded-full bg-white py-4 pl-14 pr-28 text-base text-slate-900 shadow-lg shadow-slate-200/70 ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            onClick={goProducts}
            title="Scan a shopping list"
            className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
          >
            <ScanLine className="h-4 w-4" /> Scan
          </button>
        </div>

        {/* Two buttons, à la a familiar search page */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button onClick={goProducts} className="btn-primary px-6 py-3 text-base">
            <Package className="h-4 w-4" /> Find products
          </button>
          <button onClick={goPro} className="btn-ghost px-6 py-3 text-base">
            <Wrench className="h-4 w-4" /> Hire a pro
          </button>
        </div>

        {/* Examples */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-slate-400">Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setQ(ex)}
              className="chip bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-12 text-sm text-slate-500">
        Are you a seller or professional?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:underline">
          Sign in to get leads →
        </Link>
      </p>
    </div>
  );
}
