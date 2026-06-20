"use client";

import { useState, useTransition } from "react";
import { KeyRound, Phone, ArrowRight, ShieldCheck } from "lucide-react";
import { requestOtp, verifyOtp } from "./actions";

export function LoginForm({ signup }: { signup: boolean }) {
  const [step, setStep] = useState<"identity" | "code">("identity");
  const [identity, setIdentity] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function sendCode() {
    setError(null);
    start(async () => {
      const res = await requestOtp(identity);
      if (!res.ok) return setError(res.error ?? "Could not send code.");
      setDevCode(res.devCode ?? null);
      setStep("code");
    });
  }

  function confirm() {
    setError(null);
    start(async () => {
      const res = await verifyOtp({ identity, code, name });
      // On success the server action redirects; we only get here on failure.
      if (res && !res.ok) setError(res.error ?? "Verification failed.");
    });
  }

  return (
    <div className="card p-6">
      {step === "identity" ? (
        <>
          <label className="label">Phone number or email</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="+92 300 1234567"
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendCode()}
              autoFocus
            />
          </div>

          {signup && (
            <div className="mt-4">
              <label className="label">Your name</label>
              <input
                className="input"
                placeholder="e.g. Ayesha Khan"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

          <button onClick={sendCode} disabled={pending} className="btn-primary mt-5 w-full">
            {pending ? "Sending…" : "Send code"} <ArrowRight className="h-4 w-4" />
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => setStep("identity")}
            className="mb-3 text-sm text-slate-500 hover:text-slate-800"
          >
            ← {identity}
          </button>

          {devCode && (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span>
                Dev mode — your code is <b className="tracking-widest">{devCode}</b>
              </span>
            </div>
          )}

          <label className="label">Enter 6-digit code</label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              className="input pl-9 tracking-[0.5em]"
              placeholder="••••••"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && confirm()}
              autoFocus
            />
          </div>

          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

          <button onClick={confirm} disabled={pending} className="btn-primary mt-5 w-full">
            {pending ? "Verifying…" : "Verify & continue"} <ArrowRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}
