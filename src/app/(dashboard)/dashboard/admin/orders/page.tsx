"use client";

import { useEffect, useState } from "react";
import { Search, Undo2 } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type Row = any;

const STATUSES = ["", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function AdminOrdersPage() {
  const [data, setData] = useState<Paginated<Row> | null>(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15" });
    if (status) qs.set("status", status);
    if (q.trim()) qs.set("q", q.trim());
    api<Paginated<Row>>(`/api/admin/orders?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [status, page]);

  const refund = async (o: Row) => {
    if (!confirm(`Refund ${formatBDT(o.amount)} for order ${orderShortId(o._id)}?`)) return;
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
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          className="relative ml-auto"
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
