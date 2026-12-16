"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { Panel, DashboardSkeleton, ErrorState, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { TrendChart, BarChartCard, monthlyRows } from "@/components/dashboard/charts";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Paginated, Payment } from "@/lib/types";
import { formatDate, formatBDT } from "@/lib/utils";

type Trends = {
  listingTrends: any[];
  orderTrends: any[];
  applicationTrends: any[];
};

type TxnRow = Payment & {
  buyer?: { name: string; email: string } | null;
  seller?: { name: string; businessName?: string } | null;
  orderId: string;
};

export default function AdminAnalyticsPage() {
  const [trends, setTrends] = useState<Trends | null>(null);
  const [txns, setTxns] = useState<Paginated<TxnRow> & { summary: any[] } | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api<Trends>("/api/admin/trends"),
      api<Paginated<TxnRow> & { summary: any[] }>(`/api/admin/transactions?page=${page}&limit=15`),
    ])
      .then(([tr, tx]) => {
        setTrends(tr);
        setTxns(tx);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && !trends) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} />;

  const appByStatus = (trends?.applicationTrends ?? []).reduce<
    Record<string, { label: string; pending: number; approved: number; rejected: number }>
  >((acc, row) => {
    const key = `${row._id.y}-${row._id.m}`;
    const status = String(row._id?.status ?? "pending") as "pending" | "approved" | "rejected";
    acc[key] = acc[key] ?? { label: key, pending: 0, approved: 0, rejected: 0 };
    acc[key][status] = row.count;
    return acc;
  }, {});

  const summary = (txns?.summary ?? []).reduce(
    (acc, s) => ({ ...acc, [s._id]: s }),
    {} as Record<string, { count: number; amount: number }>
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniStat label="Captured" value={formatBDT(summary.paid?.amount ?? 0)} hint={`${summary.paid?.count ?? 0} payments`} tone="brand" />
        <MiniStat label="Pending" value={formatBDT(summary.pending?.amount ?? 0)} hint={`${summary.pending?.count ?? 0} attempts`} tone="amber" />
        <MiniStat label="Failed" value={formatBDT(summary.failed?.amount ?? 0)} hint={`${summary.failed?.count ?? 0} attempts`} tone="rose" />
        <MiniStat label="Refunded" value={formatBDT(summary.refunded?.amount ?? 0)} hint={`${summary.refunded?.count ?? 0} refunds`} tone="violet" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Order volume" description="Orders created per month (12 months)">
          <TrendChart
            data={monthlyRows(trends?.orderTrends, "count")}
            format={(v) => String(v)}
            height={260}
          />
        </Panel>
        <Panel title="Listing growth" description="New listings submitted per month">
          <BarChartCard
            data={monthlyRows(trends?.listingTrends, "count")}
            format={(v) => String(v)}
            color="#0e7159"
            height={260}
          />
        </Panel>
      </div>

      <Panel title="Seller applications over time" description="Monthly decisions made by admins">
        {Object.keys(appByStatus).length === 0 ? (
          <div className="h-60">
            <EmptyState title="No applications yet" description="Decisions will chart here." />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {(["pending", "approved", "rejected"] as const).map((status) => {
              const total = Object.values(appByStatus).reduce((a, r) => a + (r[status] ?? 0), 0);
              const tone =
                status === "approved"
                  ? "text-brand-700"
                  : status === "rejected"
                    ? "text-rose-600"
                    : "text-amber-600";
              return (
                <div key={status} className="rounded-2xl border border-ink-100 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{status}</p>
                  <p className={`mt-2 font-display text-3xl font-extrabold ${tone}`}>{total}</p>
                  <p className="mt-1 text-[11px] text-ink-400">all-time applications</p>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel title="Transactions" description="Every payment attempt on the platform">
        {!txns || txns.items.length === 0 ? (
          <EmptyState icon={<Wallet size={24} />} title="No transactions yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100">
                  <Th>Transaction</Th>
                  <Th>Order</Th>
                  <Th>Buyer</Th>
                  <Th>Seller</Th>
                  <Th>Amount</Th>
                  <Th>Method</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody>
                {txns.items.map((p) => (
                  <tr key={p._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                    <Td className="max-w-48">
                      <span className="block truncate font-mono text-xs text-ink-600">
                        {p.transactionId}
                      </span>
                    </Td>
                    <Td className="font-mono text-xs font-bold text-brand-700">
                      #{p.orderId.slice(-8).toUpperCase()}
                    </Td>
                    <Td className="max-w-32 truncate text-xs">{p.buyer?.name ?? "—"}</Td>
                    <Td className="max-w-32 truncate text-xs">
                      {p.seller?.businessName || p.seller?.name || "—"}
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
        )}
      </Panel>

      {txns && txns.pages > 1 && <Pagination page={txns.page} pages={txns.pages} onPage={setPage} />}
    </div>
  );
}

function MiniStat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "amber" | "rose" | "violet";
}) {
  const tones = {
    brand: "border-brand-200 bg-brand-50",
    amber: "border-amber-200 bg-amber-50",
    rose: "border-rose-200 bg-rose-50",
    violet: "border-violet-200 bg-violet-50",
  };
  return (
    <div className={`rounded-2xl border p-5 ${tones[tone]}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-2 font-display text-2xl font-extrabold text-ink-950">{value}</p>
      <p className="mt-1 text-[11px] text-ink-500">{hint}</p>
    </div>
  );
}
