"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { XCircle, RefreshCw, ArrowRight } from "lucide-react";

function CancelContent() {
  const sp = useSearchParams();
  const orderId = sp.get("orderId") ?? "";
  const reason = sp.get("reason");

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <XCircle size={32} />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold text-ink-950">
        {reason === "declined" ? "Payment declined" : "Payment cancelled"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">
        {reason === "declined"
          ? "The simulated gateway declined this card. Your order is still reserved — try again with a different result."
          : "No money was taken. Your order is still waiting for payment whenever you're ready."}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {orderId && (
          <Link href={`/checkout/pay/${orderId}`} className="btn-primary">
            <RefreshCw size={16} /> Try payment again
          </Link>
        )}
        <Link
          href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"}
          className="btn-ghost"
        >
          My orders <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <div className="container-x py-14">
      <Suspense fallback={<div className="skeleton mx-auto h-72 max-w-md rounded-3xl" />}>
        <CancelContent />
      </Suspense>
    </div>
  );
}
