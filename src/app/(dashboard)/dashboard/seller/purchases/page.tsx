"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

/** Everything this seller has bought as a buyer. */
export default function SellerPurchasesPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api<Paginated<Order>>(`/api/seller/purchases?page=${page}&limit=10`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <Panel title="My purchases" description="Orders you placed as a buyer on Bechedaw">
        {error && <ErrorState message={error} onRetry={() => setPage(1)} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={24} />}
            title="No purchases yet"
            description="Everything you buy with this account shows up here."
            action={
              <Link href="/browse" className="btn-primary">
                Browse listings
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
                        <Link
                          href={`/dashboard/user/orders/${o._id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-ink-200 bg-white px-2.5 text-xs font-bold text-ink-700 transition hover:bg-ink-50"
                        >
                          View
                        </Link>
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
