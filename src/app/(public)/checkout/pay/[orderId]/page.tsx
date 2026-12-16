"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/session";
import type { Order } from "@/lib/types";
import { StatusBadge, ErrorState } from "@/components/ui";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

export default function PayOrderPage(props: PageProps<"/checkout/pay/[orderId]">) {
  return (
    <Suspense fallback={<div className="container-x py-12"><div className="skeleton mx-auto h-80 max-w-lg rounded-3xl" /></div>}>
      <PayOrder params={props.params} />
    </Suspense>
  );
}

/** /checkout/pay/[orderId] — resume payment for an existing unpaid order. */
function PayOrder({ params }: { params: PageProps<"/checkout/pay/[orderId]">["params"] }) {
  const { orderId } = use(params);
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Order>(`/api/users/orders/${orderId}`)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const pay = async () => {
    setBusy(true);
    try {
      const res = await api<{ mode: string; url: string }>("/api/payments/checkout", {
        method: "POST",
        body: { orderId },
      });
      router.push(res.url);
    } catch (err) {
      toast.error((err as ApiError).message);
      setBusy(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="container-x py-12">
        <div className="skeleton mx-auto h-80 max-w-lg rounded-3xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16 text-center">
        <h1 className="font-display text-xl font-extrabold text-ink-950">Sign in to pay</h1>
        <Link href={`/login?callback=/checkout/pay/${orderId}`} className="btn-primary mt-4 inline-flex">
          Sign in
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-x py-14">
        <ErrorState message={error || "Order not found"} />
      </div>
    );
  }

  const listing: any = order.listing;
  const paid = order.paymentStatus === "paid";

  return (
    <div className="container-x py-10">
      <Link
        href={`/dashboard/user/orders/${orderId}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
      >
        <ArrowLeft size={15} /> Back to order
      </Link>

      <div className="mx-auto max-w-lg rounded-3xl border border-ink-100 bg-white p-7 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Payment</p>
            <h1 className="mt-1 font-display text-xl font-extrabold text-ink-950">
              {paid ? "Already paid" : "Complete your payment"}
            </h1>
          </div>
          <span className="font-mono text-xs font-bold text-ink-400">{orderShortId(order._id)}</span>
        </div>

        <div className="mt-5 rounded-2xl border border-ink-100 p-4">
          <div className="flex gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-100">
              {listing?.images?.[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink-900">{listing?.title ?? "Order"}</p>
              <p className="mt-0.5 text-xs text-ink-400">Placed {formatDate(order.createdAt)}</p>
              <div className="mt-1.5 flex gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-4">
            <span className="text-sm font-semibold text-ink-600">Total</span>
            <span className="font-display text-2xl font-extrabold text-ember-600">
              {formatBDT(order.amount)}
            </span>
          </div>
        </div>

        {paid ? (
          <div className="mt-5 rounded-xl bg-brand-50 px-4 py-4 text-sm text-brand-900">
            This order is already paid for. Thank you! Track fulfilment from your dashboard.
            <Link href={`/dashboard/user/orders/${orderId}`} className="ml-1 font-bold underline">
              View order
            </Link>
          </div>
        ) : (
          <>
            <button onClick={pay} disabled={busy} className="btn-accent mt-5 h-12 w-full text-base">
              <CreditCard size={17} /> {busy ? "Redirecting…" : `Pay ${formatBDT(order.amount)}`}
            </button>
            <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-ink-400">
              <ShieldCheck size={13} className="mt-0.5 shrink-0 text-brand-600" />
              You&apos;ll be sent to the payment gateway. The server verifies the result — a
              browser-side “success” alone never marks an order as paid.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
