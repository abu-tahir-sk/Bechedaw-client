"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Package, Eye, Printer, Star, Truck } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { EmptyState, ErrorState, Pagination, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Order, Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

const STATUS_TABS = ["", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function UserOrdersPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) qs.set("status", status);
    api<Paginated<Order>>(`/api/users/orders?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, page]);

  useEffect(load, [load]);

  /** Quick action: buyer confirms they received the item. */
  const deliver = async (o: Order) => {
    if (!(await confirmToast(`Confirm you received order ${orderShortId(o._id)}?`, "Confirm"))) return;
    setBusyId(o._id);
    try {
      await api(`/api/users/orders/${o._id}/deliver`, { method: "POST" });
      toast.success("Delivery confirmed — you can now leave a review");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={
              status === s
                ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold text-white shadow-[0_10px_20px_-14px_rgba(14,113,89,1)]"
                : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
            }
          >
            {s ? s[0].toUpperCase() + s.slice(1) : "All"}
          </button>
        ))}
      </div>

      <Panel title="My orders" description={`${data?.total ?? 0} order(s) matching this filter`}>
        {error && <ErrorState message={error} />}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<Package size={24} />}
            title="No orders here"
            description="Orders you place will show up with live fulfilment status."
            action={
              <Link href="/browse" className="btn-primary">
                Start shopping
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100">
                  <Th>Order</Th>
                  <Th>Item</Th>
                  <Th>Seller</Th>
                  <Th>Amount</Th>
                  <Th>Payment</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {data!.items.map((o) => (
                  <tr key={o._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                    <Td className="font-mono text-xs font-bold">{orderShortId(o._id)}</Td>
                    <Td className="max-w-52">
                      <span className="block truncate font-semibold text-ink-900">
                        {o.listing?.title ?? "Listing"}
                      </span>
                    </Td>
                    <Td className="max-w-36 truncate text-xs text-ink-500">
                      {(o.seller as any)?.businessName || (o.seller as any)?.name || "—"}
                    </Td>
                    <Td className="whitespace-nowrap font-bold text-ink-900">
                      {formatBDT(o.amount)}
                    </Td>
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
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {o.status === "shipped" && (
                          <button
                            disabled={busyId === o._id}
                            onClick={() => deliver(o)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-700 px-2.5 text-xs font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
                          >
                            <Truck size={13} /> Deliver
                          </button>
                        )}
                        {o.paymentStatus === "paid" && (
                          <Link
                            href={`/dashboard/user/orders/${o._id}?print=1`}
                            title="Download receipt"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50"
                          >
                            <Printer size={13} />
                          </Link>
                        )}
                        {o.status === "delivered" && !o.review && (
                          <Link
                            href={`/dashboard/user/orders/${o._id}#review`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ember-200 bg-ember-50 px-2.5 text-xs font-bold text-ember-700 transition hover:bg-ember-100"
                          >
                            <Star size={13} /> Review
                          </Link>
                        )}
                        <Link
                          href={`/dashboard/user/orders/${o._id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 text-xs font-bold text-ink-700 transition hover:bg-ink-50"
                        >
                          <Eye size={13} /> View
                        </Link>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {data && data.pages > 1 && (
        <Pagination page={data.page} pages={data.pages} onPage={setPage} />
      )}
    </div>
  );
}
