"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type Row = Payment & {
  order?: { _id: string; status?: string; listingId?: any } | null;
  buyer?: { name: string; email: string } | null;
  seller?: { name: string; businessName?: string } | null;
};

export default function UserPaymentsPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Row[]>("/api/payments/my")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const paid = items.filter((p) => p.status === "paid").reduce((a, b) => a + (b.amount ?? 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Transactions</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-ink-950">{items.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Paid</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-700">
            {formatBDT(paid)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Failed</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-rose-600">
            {items.filter((p) => p.status === "failed").length}
          </p>
        </div>
      </div>

      <Panel title="Payment history" description="Every transaction tied to your orders">
        {error && <ErrorState message={error} />}
        {!error && items.length === 0 ? (
          <EmptyState
            icon={<CreditCard size={24} />}
            title="No payments yet"
            description="Transactions appear here as soon as you pay for an order."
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
                    <Th>Transaction</Th>
                    <Th>Order</Th>
                    <Th>Amount</Th>
                    <Th>Method</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="max-w-56">
                        <span className="block truncate font-mono text-xs text-ink-600">
                          {p.transactionId}
                        </span>
                      </Td>
                      <Td>
                        <Link
                          href={`/dashboard/user/orders/${p.order?._id}`}
                          className="font-mono text-xs font-bold text-brand-700 hover:underline"
                        >
                          {p.order ? orderShortId(p.order._id) : "—"}
                        </Link>
                      </Td>
                      <Td className="font-bold text-ink-900">{formatBDT(p.amount)}</Td>
                      <Td className="text-xs capitalize text-ink-600">{p.method}</Td>
                      <Td>
                        <StatusBadge status={p.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(p.paidAt ?? p.createdAt)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </Panel>
    </div>
  );
}
