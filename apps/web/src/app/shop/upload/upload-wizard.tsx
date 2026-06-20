"use client";

import { useState, useTransition, useRef } from "react";
import {
  ScanLine,
  FileText,
  Upload,
  Sparkles,
  Loader2,
  Check,
  MessageCircle,
  ShoppingCart,
  ArrowRight,
  Store,
} from "lucide-react";
import Link from "next/link";
import { money } from "@/lib/format";
import { Stars } from "@/components/ui";
import { analyzeList, createOrders, type AnalyzeResult } from "../actions";

const EXAMPLE = "2kg Rice\n1kg Sugar\n5 Milk Packs\n1 Smart Water Bottle";

function qtyMult(q?: string) {
  const m = q?.match(/\d+(\.\d+)?/);
  return m ? Math.max(1, Math.round(parseFloat(m[0]))) : 1;
}

export function UploadWizard({ initialText }: { initialText?: string }) {
  const [tab, setTab] = useState<"text" | "image">("text");
  const [text, setText] = useState(initialText?.trim() ? initialText : EXAMPLE);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [selections, setSelections] = useState<Record<number, string | undefined>>({});
  const [orders, setOrders] = useState<
    Array<{ orderId: string; sellerName: string; total: number; whatsappLink: string }> | null
  >(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setOcrBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/ocr", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OCR failed");
      setText(data.text || "");
      setTab("text");
    } catch (e) {
      setError(e instanceof Error ? e.message : "OCR failed");
    } finally {
      setOcrBusy(false);
    }
  }

  function analyze() {
    setError(null);
    start(async () => {
      try {
        const r = await analyzeList(text, "TEXT");
        const init: Record<number, string | undefined> = {};
        r.items.forEach((it, i) => {
          if (it.offers[0]) init[i] = it.offers[0].productId;
        });
        setSelections(init);
        setResult(r);
      } catch {
        setError("Could not analyze the list. Please log in as a buyer and try again.");
      }
    });
  }

  function placeOrders() {
    if (!result) return;
    const sels = result.items
      .map((it, i) => ({ productId: selections[i], quantity: it.quantity }))
      .filter(
        (s): s is { productId: string; quantity: string | undefined } =>
          Boolean(s.productId),
      );
    if (sels.length === 0) {
      setError("Select at least one offer.");
      return;
    }
    setError(null);
    start(async () => {
      const res = await createOrders(sels);
      setOrders(res);
    });
  }

  const estTotal = result
    ? result.items.reduce((sum, it, i) => {
        const offer = it.offers.find((o) => o.productId === selections[i]);
        return sum + (offer ? offer.price * qtyMult(it.quantity) : 0);
      }, 0)
    : 0;

  // ── Step 3: orders created ────────────────────────────────────────────────
  if (orders) {
    return (
      <div className="space-y-4">
        <div className="card flex items-center gap-3 bg-emerald-50 p-5 ring-emerald-200">
          <Check className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="font-semibold text-emerald-800">
              {orders.length} order{orders.length > 1 ? "s" : ""} created
            </p>
            <p className="text-sm text-emerald-700">
              Send each seller their order on WhatsApp to get started.
            </p>
          </div>
        </div>
        {orders.map((o) => (
          <div key={o.orderId} className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex items-center gap-3">
              <Store className="h-5 w-5 text-brand-600" />
              <div>
                <div className="font-semibold text-slate-900">{o.sellerName}</div>
                <div className="text-sm text-slate-500">
                  Order #{o.orderId.slice(0, 8).toUpperCase()} · {money(o.total)}
                </div>
              </div>
            </div>
            <a href={o.whatsappLink} target="_blank" rel="noreferrer" className="btn-accent">
              <MessageCircle className="h-4 w-4" /> Send on WhatsApp
            </a>
          </div>
        ))}
        <div className="flex gap-3">
          <Link href="/orders" className="btn-primary">
            View my orders <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            onClick={() => {
              setOrders(null);
              setResult(null);
              setText(EXAMPLE);
            }}
            className="btn-ghost"
          >
            Start another list
          </button>
        </div>
      </div>
    );
  }

  // ── Step 2: review matches ────────────────────────────────────────────────
  if (result) {
    return (
      <div className="space-y-4">
        {result.items.map((item, i) => (
          <div key={i} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-900">{item.name}</span>
                {item.quantity && (
                  <span className="ml-2 text-sm text-slate-500">{item.quantity}</span>
                )}
              </div>
              <span className="chip bg-brand-50 text-brand-700">
                <Sparkles className="h-3 w-3" />
                {item.categoryName}
                {item.isNew && <span className="ml-1 text-amber-600">· new</span>}
              </span>
            </div>

            {item.offers.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                No sellers offer this yet. We&apos;ve filed the category for review.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {item.offers.map((o, idx) => {
                  const selected = selections[i] === o.productId;
                  return (
                    <button
                      key={o.productId}
                      onClick={() => setSelections((s) => ({ ...s, [i]: o.productId }))}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-400"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300"
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{o.sellerName}</span>
                          {idx === 0 && (
                            <span className="chip bg-emerald-50 text-emerald-700">Best match</span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <Stars value={o.rating} />
                          <span>· {o.deliveryDays}d delivery</span>
                          <span>· score {o.score}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{money(o.price)}</div>
                        <div className="text-xs text-slate-400">/ unit</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <div className="card sticky bottom-4 flex items-center justify-between gap-4 p-4">
          <div>
            <div className="text-sm text-slate-500">Estimated total</div>
            <div className="text-xl font-bold text-slate-900">{money(estTotal)}</div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setResult(null)} className="btn-ghost">
              Back
            </button>
            <button onClick={placeOrders} disabled={pending} className="btn-primary">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              Confirm &amp; generate orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 1: input ─────────────────────────────────────────────────────────
  return (
    <div className="card p-6">
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setTab("text")}
          className={tab === "text" ? "btn-subtle" : "btn-ghost"}
        >
          <FileText className="h-4 w-4" /> Paste text
        </button>
        <button
          onClick={() => setTab("image")}
          className={tab === "image" ? "btn-subtle" : "btn-ghost"}
        >
          <ScanLine className="h-4 w-4" /> Scan image
        </button>
      </div>

      {tab === "text" ? (
        <textarea
          className="input min-h-40 font-mono"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"2kg Rice\n1kg Sugar\n5 Milk Packs"}
        />
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-6 text-center hover:border-brand-400 hover:bg-brand-50/40"
        >
          {ocrBusy ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
              <p className="text-sm text-slate-600">Reading image with OCR…</p>
            </>
          ) : (
            <>
              <Upload className="h-6 w-6 text-brand-600" />
              <p className="text-sm font-medium text-slate-700">
                Drop a photo of your list, or click to choose
              </p>
              <p className="text-xs text-slate-400">PNG/JPG · English &amp; Urdu</p>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      )}

      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

      <button onClick={analyze} disabled={pending || !text.trim()} className="btn-primary mt-4 w-full">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Analyze &amp; match sellers
      </button>
    </div>
  );
}
