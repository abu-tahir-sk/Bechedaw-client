"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CreditCard, Lock, ShieldCheck, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

/**
 * /checkout/mock — simulated payment gateway, used only when no Stripe key
 * is configured. It still posts to the server, which verifies the order,
 * amount and duplicate-payment rules before marking anything as paid.
 */
function MockGateway() {
  const router = useRouter();
  const sp = useSearchParams();
  const orderId = sp.get("orderId") ?? "";
  const txn = sp.get("txn") ?? "";
  const [busy, setBusy] = useState<"pay" | "fail" | null>(null);
  const [done, setDone] = useState(false);

  const complete = async (success: boolean) => {
    if (!orderId) return toast.error("Missing order reference");
    setBusy(success ? "pay" : "fail");
    try {
      await api("/api/payments/mock/complete", {
        method: "POST",
        body: { orderId, success },
      });
      setDone(true);
      router.push(
        success
          ? `/checkout/success?orderId=${orderId}`
          : `/checkout/cancel?orderId=${orderId}&reason=declined`
      );
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-ink-100 bg-white p-7 shadow-card">
      <div className="flex items-center gap-3 border-b border-ink-100 pb-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <CreditCard size={20} />
        </span>
        <div>
          <p className="font-display text-base font-bold text-ink-950">Simulated Gateway</p>
          <p className="text-[11px] uppercase tracking-wide text-ink-400">Demo environment</p>
        </div>
        <span className="ml-auto chip bg-amber-100 text-amber-800">Test mode</span>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-ink-50 p-4 text-xs text-ink-500">
        <p className="flex justify-between">
          <span>Order</span>
          <span className="font-mono font-bold text-ink-800">#{orderId.slice(-8).toUpperCase()}</span>
        </p>
        <p className="flex justify-between">
          <span>Transaction</span>
          <span className="truncate font-mono font-bold text-ink-800">{txn || "—"}</span>
        </p>
        <p className="flex justify-between">
          <span>Card</span>
          <span className="font-mono font-bold text-ink-800">4242 4242 4242 4242</span>
        </p>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-500">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-brand-600" />
        This is a simulated gateway for local development. The server re-checks the order, the
        amount and that no payment already exists before confirming.
      </p>

      <div className="mt-5 space-y-2.5">
        <button
          onClick={() => complete(true)}
          disabled={!!busy || done}
          className="btn-primary h-12 w-full text-base"
        >
          <Lock size={16} /> {busy === "pay" ? "Processing…" : "Pay now"}
        </button>
        <button
          onClick={() => complete(false)}
          disabled={!!busy || done}
          className="btn-ghost h-11 w-full text-rose-600"
        >
          <XCircle size={16} /> Simulate a declined card
        </button>
      </div>

      <p className="mt-4 text-center text-[11px] text-ink-400">
        Set <code className="font-mono">STRIPE_SECRET_KEY</code> to use real Stripe Checkout instead.
      </p>
    </div>
  );
}

export default function MockCheckoutPage() {
  return (
    <div className="container-x py-12">
      <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-md rounded-3xl" />}>
        <MockGateway />
      </Suspense>
    </div>
  );
}
