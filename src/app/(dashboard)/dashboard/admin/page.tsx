"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Banknote,
  FolderTree,
  Package,
  Receipt,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";
import { StatCard, Panel, DashboardSkeleton, ErrorState, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { TrendChart, BarChartCard, PieChartCard, monthlyRows } from "@/components/dashboard/charts";
import { StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type Stats = {
  totals: {
    users: number;
    sellers: number;
    pendingSellers: number;
    listings: number;
    listingsByStatus: Record<string, number>;
    orders: number;
    revenue: number;
    paidOrders: number;
    categories: number;
    pendingApplications: number;
    bannedUsers: number;
  };
  paymentsByMethod: { _id: string; count: number; amount: number }[];
  topCategories: { _id: string; name?: string; count: number }[];
  monthlyOrders: any[];
  recentOrders: any[];
};

type Trends = {
  listingTrends: any[];
  orderTrends: any[];
  applicationTrends: any[];
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [trends, setTrends] = useState<Trends | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([api<Stats>("/api/admin/stats"), api<Trends>("/api/admin/trends")])
      .then(([s, tr]) => {
        setStats(s);
        setTrends(tr);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const t = stats!.totals;
  const byStatus = t.listingsByStatus ?? {};

  return (
    <div className="space-y-5">
      {/* Attention banner */}
      {(t.pendingApplications > 0 || (byStatus.pending ?? 0) > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ember-200 bg-ember-50 px-5 py-4">
          <p className="text-sm font-medium text-ember-900">
            <strong>{t.pendingApplications}</strong> seller application
            {t.pendingApplications === 1 ? "" : "s"} and <strong>{byStatus.pending ?? 0}</strong>{" "}
            listing{byStatus.pending === 1 ? "" : "s"} are waiting for review.
          </p>
          <div className="flex gap-2.5">
            <Link href="/dashboard/admin/sellers" className="btn-primary h-9">
              Review sellers
            </Link>
            <Link href="/dashboard/admin/listings?status=pending" className="btn-ghost h-9">
              Review listings
            </Link>
          </div>
        </div>
      )}

      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Community members" value={t.users} icon={Users} hint={`${t.sellers} sellers · ${t.bannedUsers} banned`} href="/dashboard/admin/users" />
        <StatCard label="Live listings" value={t.listings} icon={Tag} accent="ember" hint={`${byStatus.pending ?? 0} pending approval`} href="/dashboard/admin/listings" />
        <StatCard label="Orders" value={t.orders} icon={Receipt} accent="sky" hint={`${t.paidOrders} paid`} href="/dashboard/admin/orders" />
        <StatCard label="Revenue" value={formatBDT(t.revenue)} icon={Banknote} accent="violet" hint="Captured payments" href="/dashboard/admin/analytics" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Categories" value={t.categories} icon={FolderTree} href="/dashboard/admin/categories" />
        <StatCard label="Pending sellers" value={t.pendingSellers} icon={BadgeCheck} accent="ember" href="/dashboard/admin/sellers" />
        <StatCard
          label="Approved listings"
          value={(byStatus.approved ?? 0) + (byStatus.active ?? 0)}
          icon={Package}
          accent="brand"
          hint={`${byStatus.sold ?? 0} sold · ${byStatus.rejected ?? 0} rejected`}
        />
        <StatCard label="Avg. order value" value={formatBDT(t.paidOrders ? t.revenue / t.paidOrders : 0)} icon={TrendingUp} accent="sky" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Monthly revenue" description="Value of paid orders over the last 12 months">
          <TrendChart data={monthlyRows(stats!.monthlyOrders, "revenue")} />
        </Panel>
        <Panel title="Top categories" description="Approved stock by category">
          <PieChartCard
            data={stats!.topCategories.map((c) => ({ name: c.name ?? "Uncategorised", value: c.count }))}
            height={220}
          />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Monthly orders" description="Order volume over the last 12 months">
          <TrendChart
            data={monthlyRows(trends?.orderTrends, "count")}
            format={(v) => String(v)}
            height={240}
          />
        </Panel>
        <Panel title="Monthly listings" description="New listings submitted per month">
          <BarChartCard
            data={monthlyRows(trends?.listingTrends, "count")}
            format={(v) => String(v)}
            color="#0e7159"
            height={240}
          />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Payments by method" description="How buyers are paying">
          <BarChartCard
            data={stats!.paymentsByMethod.map((p) => ({
              label: p._id?.toUpperCase() ?? "—",
              value: p.amount,
            }))}
            yKey="value"
            format={(v) => formatBDT(v, true)}
            color="#ff6810"
            height={220}
          />
          <ul className="mt-4 space-y-2">
            {stats!.paymentsByMethod.map((p) => (
              <li key={p._id} className="flex justify-between rounded-lg bg-ink-50 px-3 py-2 text-sm">
                <span className="capitalize text-ink-600">{p._id} gateway</span>
                <span className="font-bold text-ink-900">
                  {p.count} × {formatBDT(p.amount)}
                </span>
              </li>
            ))}
            {stats!.paymentsByMethod.length === 0 && (
              <li className="text-sm text-ink-400">No captured payments yet.</li>
            )}
          </ul>
        </Panel>

        <Panel
          title="Recent orders"
          description="Latest marketplace activity"
          action={
            <Link href="/dashboard/admin/orders" className="text-xs font-bold text-brand-700 hover:underline">
              All orders →
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100">
                  <Th>Order</Th>
                  <Th>Item</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody>
                {stats!.recentOrders.length === 0 ? (
                  <TableEmpty label="No orders yet." />
                ) : (
                  stats!.recentOrders.map((o: any) => (
                    <tr key={o._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="font-mono text-xs font-bold">{orderShortId(o._id)}</Td>
                      <Td className="max-w-44">
                        <span className="block truncate font-semibold text-ink-900">
                          {(o.listingId as any)?.title ?? "Listing"}
                        </span>
                      </Td>
                      <Td className="font-bold text-ink-900">{formatBDT(o.amount)}</Td>
                      <Td>
                        <StatusBadge status={o.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(o.createdAt)}
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
