"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

export default function SellerPaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Payment[]>("/api/seller/payments")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const earned = items.filter((p) => p.status === "paid").reduce((a, b) => a + (b.amount ?? 0), 0);
  const pending = items.filter((p) => p.status === "pending").reduce((a, b) => a + (b.amount ?? 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Collected</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-700">{formatBDT(earned)}</p>
          <p className="mt-1 text-[11px] text-ink-400">From confirmed payments</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">In gateway</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-amber-600">{formatBDT(pending)}</p>
          <p className="mt-1 text-[11px] text-ink-400">Pending transactions</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Transactions</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-ink-950">{items.length}</p>
          <p className="mt-1 text-[11px] text-ink-400">Last 50 payments</p>
        </div>
      </div>

      <Panel title="Payout ledger" description="Every payment captured for your sales">
        {error && <ErrorState message={error} />}
        {!error && items.length === 0 ? (
          <EmptyState
            icon={<Wallet size={24} />}
            title="No transactions yet"
            description="Once buyers pay for your listings, the captured amounts appear here."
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
                      <Td className="font-mono text-xs font-bold text-brand-700">
                        {p.orderId ? orderShortId(String(p.orderId)) : "—"}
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
