"use client";

import { useEffect, useState } from "react";
import { Search, Wallet, Banknote } from "lucide-react";
import { Panel, DashboardSkeleton, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Paginated, Payment } from "@/lib/types";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type TxnRow = Payment & {
  buyer?: { name: string; email: string } | null;
  seller?: { name: string; businessName?: string } | null;
  orderId: string;
};

const STATUSES = ["", "paid", "pending", "failed", "refunded"];
const METHODS = ["", "stripe", "mock"];

/**
 * Spec route: /dashboard/admin/transactions
 * Every payment attempt on the platform, with platform-wide revenue totals
 * (all numbers come from the server's aggregation pipeline).
 */
export default function AdminTransactionsPage() {
  const [data, setData] = useState<(Paginated<TxnRow> & { summary: any[] }) | null>(null);
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15" });
    if (status) qs.set("status", status);
    if (method) qs.set("method", method);
    if (q.trim()) qs.set("q", q.trim());
    api<Paginated<TxnRow> & { summary: any[] }>(`/api/admin/transactions?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [status, method, page, q]);

  const summary = (data?.summary ?? []).reduce(
    (acc, s) => ({ ...acc, [s._id]: s }),
    {} as Record<string, { count: number; amount: number }>
  );

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      {/* Revenue totals from the server aggregation */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Total label="Captured revenue" value={summary.paid?.amount ?? 0} hint={`${summary.paid?.count ?? 0} payments`} tone="brand" />
        <Total label="Pending" value={summary.pending?.amount ?? 0} hint={`${summary.pending?.count ?? 0} attempts`} tone="amber" />
        <Total label="Failed" value={summary.failed?.amount ?? 0} hint={`${summary.failed?.count ?? 0} attempts`} tone="rose" />
        <Total label="Refunded" value={summary.refunded?.amount ?? 0} hint={`${summary.refunded?.count ?? 0} refunds`} tone="violet" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5">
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
        </div>

        <select
          className="input h-9 w-40"
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by method"
        >
          <option value="">All gateways</option>
          <option value="stripe">Stripe</option>
          <option value="mock">Simulated gateway</option>
        </select>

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
            className="input h-9 w-60 pl-9"
            placeholder="Search transaction ID…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search transactions"
          />
        </form>
      </div>

      <Panel title="Transactions" description={`${data?.total ?? 0} payment record(s) — platform-wide`} >
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<Wallet size={24} />}
            title="No transactions match"
            description="Captured, pending and failed payment attempts all appear here."
          />
        ) : (
          !error && (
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
                  {data!.items.map((p) => (
                    <tr key={p._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="max-w-52">
                        <span className="block truncate font-mono text-xs text-ink-600">
                          {p.transactionId}
                        </span>
                      </Td>
                      <Td className="font-mono text-xs font-bold text-brand-700">
                        {orderShortId(p.orderId)}
                      </Td>
                      <Td className="max-w-32">
                        <span className="block truncate text-xs font-semibold text-ink-800">
                          {p.buyer?.name ?? "—"}
                        </span>
                        <span className="block truncate text-[11px] text-ink-400">
                          {p.buyer?.email ?? ""}
                        </span>
                      </Td>
                      <Td className="max-w-36 truncate text-xs text-ink-600">
                        {p.seller?.businessName || p.seller?.name || "—"}
                      </Td>
                      <Td className="whitespace-nowrap font-bold text-ink-900">
                        {formatBDT(p.amount)}
                      </Td>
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

      {data && data.pages > 1 && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}

function Total({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number;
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
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500">
        <Banknote size={13} /> {label}
      </p>
      <p className="mt-2 font-display text-2xl font-extrabold text-ink-950">{formatBDT(value)}</p>
      <p className="mt-1 text-[11px] text-ink-500">{hint}</p>
    </div>
  );
}
