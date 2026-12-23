"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Send, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Order, Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

export default function SellerSalesPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) qs.set("status", status);
    api<Paginated<Order>>(`/api/seller/sales?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [status, page]);

  const transition = async (id: string, next: "shipped" | "delivered" | "cancelled") => {
    const labels = { shipped: "mark as shipped", delivered: "mark as delivered", cancelled: "cancel" };
    if (!(await confirmToast(`Really ${labels[next]}?`, "Confirm"))) return;
    setBusyId(id);
    try {
      await api(`/api/seller/orders/${id}/status`, { method: "PATCH", body: { status: next } });
      toast.success(`Order marked as ${next}`);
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
      <div className="flex flex-wrap gap-1.5">
        {[
          { value: "", label: "All" },
          { value: "confirmed", label: "To ship" },
          { value: "shipped", label: "Shipped" },
          { value: "delivered", label: "Delivered" },
          { value: "cancelled", label: "Cancelled" },
        ].map((t) => (
          <button
            key={t.label}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
            className={
              status === t.value
                ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold text-white"
                : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <Panel title="Sales orders" description={`${data?.total ?? 0} order(s) — only paid orders can be shipped`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<Package size={24} />}
            title="No sales in this view"
            description="When buyers pay for your listings, their orders appear here."
            action={
              <Link href="/dashboard/seller/listings" className="btn-primary">
                Manage listings
              </Link>
            }
          />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Order</Th>
                    <Th>Item</Th>
                    <Th>Buyer</Th>
                    <Th>Amount</Th>
                    <Th>Status</Th>
                    <Th>Placed</Th>
                    <Th className="text-right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((o) => (
                    <tr key={o._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="font-mono text-xs font-bold">{orderShortId(o._id)}</Td>
                      <Td className="max-w-48">
                        <span className="block truncate font-semibold text-ink-900">
                          {o.listing?.title ?? "Listing"}
                        </span>
                      </Td>
                      <Td className="max-w-36 truncate text-xs text-ink-500">
                        {(o.buyer as any)?.name ?? "—"}
                      </Td>
                      <Td className="font-bold text-ink-900">{formatBDT(o.amount)}</Td>
                      <Td>
                        <StatusBadge status={o.status} />
                        <span className="mt-1 block">
                          <StatusBadge status={o.paymentStatus} />
                        </span>
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(o.createdAt)}
                      </Td>
                      <Td>
                        <div className="flex justify-end gap-1.5">
                          {o.status === "confirmed" && o.paymentStatus === "paid" && (
                            <button
                              disabled={busyId === o._id}
                              onClick={() => transition(o._id, "shipped")}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-700 px-2.5 text-xs font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
                            >
                              <Send size={13} /> Ship
                            </button>
                          )}
                          {o.status === "shipped" && (
                            <button
                              disabled={busyId === o._id}
                              onClick={() => transition(o._id, "delivered")}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink-950 px-2.5 text-xs font-bold text-white transition hover:bg-ink-800 disabled:opacity-60"
                            >
                              <CheckCircle2 size={13} /> Deliver
                            </button>
                          )}
                          {["confirmed", "shipped"].includes(o.status) && o.paymentStatus === "paid" && (
                            <button
                              disabled={busyId === o._id}
                              onClick={() => transition(o._id, "cancelled")}
                              title="Cancel order"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <XCircle size={14} />
                            </button>
                          )}
                          {!["confirmed", "shipped"].includes(o.status) && (
                            <span className="text-[11px] italic text-ink-400">No action</span>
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
    </div>
  );
}
