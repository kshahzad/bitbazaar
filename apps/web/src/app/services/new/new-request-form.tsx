"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Sparkles, Loader2, MessageCircle, Check, ArrowRight } from "lucide-react";
import { createRequest, type CreateRequestResult } from "../actions";

export function NewRequestForm({ initialTitle }: { initialTitle?: string }) {
  const [title, setTitle] = useState(initialTitle ?? "");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [result, setResult] = useState<CreateRequestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit() {
    if (!title.trim() || !description.trim()) {
      setError("Add a title and description.");
      return;
    }
    setError(null);
    start(async () => {
      try {
        const r = await createRequest({
          title,
          description,
          city: city || undefined,
          budget: budget ? parseFloat(budget) : undefined,
        });
        setResult(r);
      } catch {
        setError("Could not post the request. Make sure you're logged in as a requester.");
      }
    });
  }

  if (result) {
    return (
      <div className="space-y-4">
        <div className="card bg-emerald-50 p-5 ring-emerald-200">
          <div className="flex items-center gap-2 font-semibold text-emerald-800">
            <Check className="h-5 w-5" /> Request posted
          </div>
          <p className="mt-1 text-sm text-emerald-700">
            AI categorized this as <b>{result.categoryName}</b> and matched{" "}
            {result.notifications.length} professional(s).
          </p>
        </div>

        {result.notifications.length > 0 && (
          <div className="card p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Sparkles className="h-4 w-4 text-brand-600" /> Notify matched professionals
            </div>
            <div className="mt-3 space-y-2">
              {result.notifications.map((n, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl ring-1 ring-slate-200 p-3">
                  <span className="text-sm font-medium text-slate-800">{n.proName}</span>
                  <a href={n.link} target="_blank" rel="noreferrer" className="btn-accent">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        <Link href={`/services/${result.requestId}`} className="btn-primary">
          View request &amp; bids <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="card space-y-4 p-6">
      <div>
        <label className="label">What do you need?</label>
        <input
          className="input"
          placeholder="e.g. Need AC repair for office"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Describe the task</label>
        <textarea
          className="input min-h-28"
          placeholder="Two split AC units not cooling. Need diagnosis and repair in Gulberg, Lahore."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
          <Sparkles className="h-3 w-3" /> AI will pick the right profession automatically.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">City</label>
          <input className="input" placeholder="Lahore" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div>
          <label className="label">Budget (PKR, optional)</label>
          <input
            className="input"
            type="number"
            placeholder="15000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button onClick={submit} disabled={pending} className="btn-primary w-full">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Post request &amp; match pros
      </button>
    </div>
  );
}
