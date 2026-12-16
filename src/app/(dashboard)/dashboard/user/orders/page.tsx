"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Eye } from "lucide-react";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { EmptyState, ErrorState, Pagination, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

const STATUS_TABS = ["", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function UserOrdersPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) qs.set("status", status);
    api<Paginated<Order>>(`/api/users/orders?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, page]);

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
                      <Link
                        href={`/dashboard/user/orders/${o._id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 text-xs font-bold text-ink-700 transition hover:bg-ink-50"
                      >
                        <Eye size={13} /> View
                      </Link>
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
