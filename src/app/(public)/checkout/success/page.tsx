"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, Package, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { formatBDT, orderShortId } from "@/lib/utils";

/**
 * /checkout/success — Stripe redirects here; the server verifies the session
 * (GET /api/payments/verify) before the order is marked paid. Mock payments
 * arrive with only an orderId, which is already verified server-side.
 */
function SuccessContent() {
  const { user } = useAuth();
  const sp = useSearchParams();
  const sessionId = sp.get("session_id") ?? "";
  const orderId = sp.get("orderId") ?? "";
  const ordersHref = user?.role === "admin" ? "/dashboard/admin/orders" : "/dashboard/user/orders";
  const trackHref = user?.role === "admin" ? "/dashboard/admin/orders" : `/dashboard/user/orders/${orderId}`;

  const [state, setState] = useState<"working" | "ok" | "already" | "error">("working");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!orderId) {
      setState("error");
      setMessage("Missing order reference.");
      return;
    }

    (async () => {
      try {
        if (sessionId) {
          // Server-side verification against Stripe.
          await api(`/api/payments/verify?session_id=${encodeURIComponent(sessionId)}&orderId=${orderId}`);
        }
        const order: any = await api(`/api/users/orders/${orderId}`);
        setAmount(order.amount);
        setState(order.paymentStatus === "paid" ? "ok" : "error");
        if (order.paymentStatus !== "paid") {
          setMessage("The payment could not be confirmed. No money was taken.");
        }
      } catch (err) {
        setState("error");
        setMessage((err as Error).message);
      }
    })();
  }, [orderId, sessionId]);

  if (state === "working") {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <div className="mx-auto h-14 w-14 animate-pulse rounded-full bg-brand-100" />
        <p className="mt-4 text-sm font-semibold text-ink-600">
          Verifying your payment with the server…
        </p>
        <p className="mt-1 text-xs text-ink-400">Never trust the browser — we re-check with the gateway.</p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldCheck size={26} />
        </span>
        <h1 className="mt-4 font-display text-xl font-extrabold text-ink-950">
          Payment not confirmed
        </h1>
        <p className="mt-2 text-sm text-ink-500">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/checkout/pay/${orderId}`} className="btn-primary">
            Try again
          </Link>
          <Link href={ordersHref} className="btn-ghost">
            My orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-brand-200 bg-white p-8 text-center shadow-card">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <CheckCircle2 size={32} />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold text-ink-950">Payment successful!</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">
        Order <span className="font-mono font-bold">{orderShortId(orderId)}</span>
        {amount !== null && <> for <strong>{formatBDT(amount)}</strong></>} is confirmed and the
        seller has been notified.
      </p>

      <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-left text-xs leading-relaxed text-brand-900">
        Next: the seller ships the item, then you confirm delivery and can leave a review.
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={trackHref} className="btn-primary">
          <Package size={16} /> Track order
        </Link>
        <Link href="/browse" className="btn-ghost">
          Keep browsing
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="container-x py-14">
      <Suspense fallback={<div className="skeleton mx-auto h-80 max-w-md rounded-3xl" />}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
