"use client";

import { useEffect, useState } from "react";
import { Calendar, Search, Undo2 } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type Row = any;

const STATUSES = ["", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
const PAYMENT_STATUSES = ["", "unpaid", "paid", "failed", "refunded"];

export default function AdminOrdersPage() {
  const [data, setData] = useState<Paginated<Row> | null>(null);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [detail, setDetail] = useState<Row | null>(null);

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15" });
    if (status) qs.set("status", status);
    if (paymentStatus) qs.set("paymentStatus", paymentStatus);
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    if (q.trim()) qs.set("q", q.trim());
    api<Paginated<Row>>(`/api/admin/orders?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [status, paymentStatus, from, to, page, q]);

  const refund = async (o: Row) => {
    if (!(await confirmToast(`Refund ${formatBDT(o.amount)} for order ${orderShortId(o._id)}?`, "Refund"))) return;
    setBusyId(o._id);
    try {
      await api(`/api/admin/orders/${o._id}/refund`, { method: "PATCH", body: {} });
      toast.success("Refund recorded and both parties notified");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={
              status === s
                ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold capitalize text-white"
                : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold capitalize text-ink-600 transition hover:bg-ink-50"
            }
          >
            {s || "All"}
          </button>
        ))}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by payment status"
            className="input h-9 w-40"
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
          >
            {PAYMENT_STATUSES.map((p) => (
              <option key={p || "any"} value={p}>
                {p ? `Payment: ${p}` : "Any payment status"}
              </option>
            ))}
          </select>
          <label className="flex h-9 items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-2.5 text-xs text-ink-500">
            <Calendar size={13} className="text-ink-400" />
            <input
              type="date"
              aria-label="Orders from date"
              className="bg-transparent text-xs text-ink-700 outline-none"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
            <span className="text-ink-300">→</span>
            <input
              type="date"
              aria-label="Orders to date"
              className="bg-transparent text-xs text-ink-700 outline-none"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              load();
            }}
            className="relative"
          >
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              className="input h-9 w-64 pl-9"
              placeholder="Order ID, buyer or seller…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search orders"
            />
          </form>
        </div>
      </div>

      <Panel title="All orders" description={`${data?.total ?? 0} order(s) match`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState title="No orders match" />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Order</Th>
                    <Th>Item</Th>
                    <Th>Buyer</Th>
                    <Th>Seller</Th>
                    <Th>Amount</Th>
                    <Th>Payment</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                    <Th className="text-right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((o: Row) => (
                    <tr key={o._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="font-mono text-xs font-bold">{orderShortId(o._id)}</Td>
                      <Td className="max-w-44">
                        <span className="block truncate font-semibold text-ink-900">
                          {o.listing?.title ?? "Listing"}
                        </span>
                      </Td>
                      <Td className="max-w-28 truncate text-xs">{o.buyer?.name ?? "—"}</Td>
                      <Td className="max-w-28 truncate text-xs">
                        {o.seller?.businessName || o.seller?.name || "—"}
                      </Td>
                      <Td className="font-bold text-ink-900">{formatBDT(o.amount)}</Td>
                      <Td>
                        <StatusBadge status={o.paymentStatus} />
                      </Td>
                      <Td>
                        <StatusBadge status={o.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(o.createdAt)}
                      </Td>
                      <Td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            title="View order details"
                            onClick={() => setDetail(o)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
                          >
                            Details
                          </button>
                          {o.paymentStatus === "paid" && o.status !== "refunded" ? (
                            <button
                              disabled={busyId === o._id}
                              onClick={() => refund(o)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <Undo2 size={13} /> Refund
                            </button>
                          ) : (
                            <span className="text-[11px] italic text-ink-400">—</span>
                          )}
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </Panel>

      {data && data.pages > 1 && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-ink-100 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink-950">
                  Order {orderShortId(detail._id)}
                </h3>
                <p className="mt-0.5 text-xs text-ink-500">Placed {formatDate(detail.createdAt)}</p>
              </div>
              <button
                onClick={() => setDetail(null)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 text-ink-500 transition hover:bg-ink-50"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge status={detail.status} />
              <StatusBadge status={detail.paymentStatus} />
            </div>

            <div className="mt-4 rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
              <div className="flex items-center gap-3">
                {detail.listing?.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={detail.listing.images[0]}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-900">
                    {detail.listing?.title ?? "Listing removed"}
                  </p>
                  <p className="text-sm font-bold text-ember-600">{formatBDT(detail.amount)}</p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-ink-100 pt-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-ink-400">Buyer</dt>
                  <dd className="text-ink-800">
                    {detail.buyer?.name ?? "—"}
                    {detail.buyer?.email && (
                      <span className="block text-ink-500">{detail.buyer.email}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink-400">Seller</dt>
                  <dd className="text-ink-800">
                    {detail.seller?.name ?? "—"}
                    {detail.seller?.email && (
                      <span className="block text-ink-500">{detail.seller.email}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            {detail.shippingAddress && (
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink-400">
                  Shipping address
                </h4>
                <p className="mt-1.5 text-sm text-ink-700">
                  {detail.shippingAddress.fullName && (
                    <>{detail.shippingAddress.fullName}, </>
                  )}
                  {detail.shippingAddress.line1}
                  {detail.shippingAddress.city && <>, {detail.shippingAddress.city}</>}
                  {detail.shippingAddress.postalCode && (
                    <> — {detail.shippingAddress.postalCode}</>
                  )}
                </p>
                {detail.shippingAddress.phone && (
                  <p className="text-sm text-ink-500">☎ {detail.shippingAddress.phone}</p>
                )}
                {detail.shippingAddress.note && (
                  <p className="mt-1 text-sm italic text-ink-500">
                    “{detail.shippingAddress.note}”
                  </p>
                )}
              </div>
            )}

            {(detail.cancelReason || detail.timeline?.length) && (
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink-400">Timeline</h4>
                {detail.cancelReason && (
                  <p className="mt-1.5 text-sm text-rose-600">Reason: {detail.cancelReason}</p>
                )}
                <ol className="mt-2 space-y-2 border-l-2 border-ink-100 pl-4">
                  {(detail.timeline ?? []).map((t: any, i: number) => (
                    <li key={i} className="relative text-xs">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600" />
                      <span className="font-bold capitalize text-ink-800">{t.status}</span>
                      <span className="ml-2 text-ink-400">{formatDate(t.at)}</span>
                      {t.note && <p className="text-ink-500">{t.note}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              {detail.paymentStatus === "paid" && detail.status !== "refunded" && (
                <button
                  disabled={busyId === detail._id}
                  onClick={() => {
                    refund(detail);
                    setDetail(null);
                  }}
                  className="btn h-10 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  <Undo2 size={15} /> Refund order
                </button>
              )}
              <button onClick={() => setDetail(null)} className="btn-ghost h-10">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
