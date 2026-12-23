"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CreditCard, MapPin, Package, Printer, Star, Truck, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, Td, Th, DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, Stars } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Order } from "@/lib/types";
import { cn, formatDate, formatBDT, orderShortId } from "@/lib/utils";

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailPage({ params }: PageProps<"/dashboard/user/orders/[id]">) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api<Order>(`/api/users/orders/${id}`)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(load, [load]);

  /* Receipt: open the order with ?print=1 to print/save it as PDF */
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      const t = window.setTimeout(() => window.print(), 600);
      return () => window.clearTimeout(t);
    }
  }, []);

  const act = async (fn: () => Promise<unknown>, successMsg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(successMsg);
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    act(async () => {
      await api("/api/users/reviews", {
        method: "POST",
        body: { orderId: id, rating, comment },
      });
    }, "Review submitted — thank you!");
    setComment("");
  };

  if (loading) return <DashboardSkeleton />;
  if (error)
    return (
      <div className="space-y-4">
        <ErrorState message={error} onRetry={load} />
        <Link href="/dashboard/user/orders" className="btn-ghost">
          <ArrowLeft size={15} /> Back to orders
        </Link>
      </div>
    );
  if (!order) return null;

  const stepIndex = STEPS.indexOf(order.status);
  const listing = order.listing as any;
  const seller: any = order.seller;
  const payment: any = order.payment;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700 no-print"
        >
          <ArrowLeft size={15} /> All orders
        </Link>
        <div className="flex items-center gap-2 no-print">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
          <span className="font-mono text-xs font-bold text-ink-400">{orderShortId(order._id)}</span>
          <button
            onClick={() => window.print()}
            title="Print or save this order as a PDF receipt"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 text-xs font-bold text-ink-700 transition hover:bg-ink-50"
          >
            <Printer size={13} /> Receipt
          </button>
        </div>
      </div>

      {/* Fulfilment progress */}
      <Panel title="Fulfilment progress" description={`Placed ${formatDate(order.createdAt)}`}>
        <ol className="grid gap-3 sm:grid-cols-4">
          {STEPS.map((s, i) => {
            const done = stepIndex >= i;
            const cancelled = ["cancelled", "refunded"].includes(order.status);
            return (
              <li key={s} className="relative">
                <div
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border px-3.5 py-3",
                    done && !cancelled
                      ? "border-brand-200 bg-brand-50"
                      : "border-ink-100 bg-ink-50",
                    cancelled && i > 0 && "opacity-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                      done && !cancelled ? "bg-brand-700 text-white" : "bg-white text-ink-400"
                    )}
                  >
                    {done && !cancelled ? <CheckCircle2 size={14} /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-bold uppercase tracking-wide",
                      done && !cancelled ? "text-brand-800" : "text-ink-400"
                    )}
                  >
                    {s}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {["cancelled", "refunded"].includes(order.status) && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <XCircle size={16} className="mt-0.5 shrink-0" />
            This order was {order.status}
            {order.cancelReason ? `: ${order.cancelReason}` : "."}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5 no-print">
          {order.canMarkDelivered && (
            <button
              disabled={busy}
              onClick={() =>
                act(() => api(`/api/users/orders/${id}/deliver`, { method: "POST" }), "Delivery confirmed")
              }
              className="btn-primary"
            >
              <Truck size={16} /> I received it
            </button>
          )}
          {order.paymentStatus === "unpaid" && !["cancelled", "refunded"].includes(order.status) && (
            <>
              <Link href={`/checkout/pay/${id}`} className="btn-accent">
                <CreditCard size={16} /> Complete payment
              </Link>
              <button
                disabled={busy}
                onClick={async () => {
                  if (await confirmToast("Cancel this unpaid order?", "Cancel order")) {
                    act(() => api(`/api/users/orders/${id}/cancel`, { method: "POST", body: {} }), "Order cancelled");
                  }
                }}
                className="btn-ghost text-rose-600"
              >
                Cancel order
              </button>
            </>
          )}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Item + timeline */}
        <div className="space-y-5">
          <Panel title="Item">
            {listing ? (
              <Link
                href={`/listings/${listing._id}`}
                className="flex items-center gap-4 rounded-xl border border-ink-100 p-3 transition hover:border-brand-300"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                  {listing.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-bold text-ink-950">{listing.title}</p>
                  <p className="mt-1 text-xs text-ink-500">
                    {listing.condition} · {listing.location}
                  </p>
                  <p className="mt-1.5 font-display text-lg font-extrabold text-ember-600">
                    {formatBDT(listing.price)}
                  </p>
                </div>
              </Link>
            ) : (
              <p className="text-sm text-ink-400">Listing is no longer available.</p>
            )}

            <div className="mt-4">
              <p className="label">Order timeline</p>
              <ol className="space-y-3 border-l-2 border-ink-100 pl-5">
                {(order.timeline ?? []).map((t, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[1.65rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600" />
                    <p className="text-sm font-bold capitalize text-ink-900">{t.status}</p>
                    <p className="text-xs text-ink-500">
                      {t.note} · {formatDate(t.at)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Panel>

          {/* Review */}
          <div id="review" className="scroll-mt-24">
          <Panel
            title="Review this order"
            description={
              order.review
                ? "You already reviewed this order"
                : order.status === "delivered"
                  ? "One review per delivered order — be honest and specific"
                  : "Reviews unlock once the order is delivered"
            }
          >
            {order.review ? (
              <div className="rounded-xl border border-ink-100 bg-ink-50 p-4">
                <Stars value={(order.review as any).rating} />
                <p className="mt-2 text-sm text-ink-600">{(order.review as any).comment}</p>
              </div>
            ) : order.status === "delivered" ? (
              <form onSubmit={submitReview} className="space-y-3">
                <div>
                  <span className="label">Your rating</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        aria-label={`${n} stars`}
                        className="transition hover:scale-110"
                      >
                        <Star
                          size={30}
                          className={n <= rating ? "fill-amber-400 text-amber-400" : "text-ink-200"}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="review-comment">Comment (optional)</label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    className="input resize-y"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="How was the item and the seller?"
                    maxLength={1000}
                  />
                </div>
                <button type="submit" disabled={busy} className="btn-primary">
                  <Star size={16} /> Submit review
                </button>
              </form>
            ) : (
              <p className="text-sm text-ink-400">
                {order.status === "shipped"
                  ? "Confirm delivery above to unlock the review form."
                  : "Once the seller ships and you confirm delivery, you can leave a rating."}
              </p>
            )}
          </Panel>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-5">
          <Panel title="Payment summary">
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Item price</dt>
                <dd className="font-semibold text-ink-900">{formatBDT(order.amount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Platform fee</dt>
                <dd className="font-semibold text-ink-900">৳0</dd>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-2.5">
                <dt className="font-bold text-ink-900">Total</dt>
                <dd className="font-display text-lg font-extrabold text-ember-600">
                  {formatBDT(order.amount)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-ink-100 p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                  <CreditCard size={15} /> {payment?.method === "stripe" ? "Stripe" : payment?.method === "mock" ? "Simulated gateway" : "Payment"}
                </span>
                <StatusBadge status={order.paymentStatus} />
              </div>
              {payment?.transactionId && (
                <p className="mt-2 break-all font-mono text-[11px] text-ink-400">
                  txn: {payment.transactionId}
                </p>
              )}
              {order.paymentStatus !== "paid" && (
                <Link href={`/checkout/pay/${id}`} className="btn-accent mt-3 h-9 w-full">
                  Pay {formatBDT(order.amount)}
                </Link>
              )}
            </div>
          </Panel>

          <Panel title="Shipping address">
            <div className="flex items-start gap-2.5 text-sm text-ink-600">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" />
              <div>
                <p className="font-bold text-ink-900">{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.line1}</p>
                <p>
                  {order.shippingAddress?.city}
                  {order.shippingAddress?.postalCode ? ` - ${order.shippingAddress.postalCode}` : ""}
                </p>
                <p className="mt-1 text-xs text-ink-400">{order.shippingAddress?.phone}</p>
                {order.shippingAddress?.note && (
                  <p className="mt-2 rounded-lg bg-ink-50 p-2 text-xs italic text-ink-500">
                    “{order.shippingAddress.note}”
                  </p>
                )}
              </div>
            </div>
          </Panel>

          {seller && (
            <Panel title="Seller">
              <div className="flex items-center gap-3">
                <img
                  src={seller.image || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seller.name)}`}
                  alt=""
                  className="h-11 w-11 rounded-xl object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-ink-900">
                    {seller.businessName || seller.name}
                  </p>
                  <p className="text-xs text-ink-400">Bechedaw verified seller</p>
                </div>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
