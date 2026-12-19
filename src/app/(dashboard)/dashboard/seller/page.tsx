"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Clock,
  DollarSign,
  Package,
  Plus,
  Receipt,
  Star,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";
import { StatCard, Panel, DashboardSkeleton, ErrorState, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { TrendChart, PieChartCard, monthlyRows } from "@/components/dashboard/charts";
import { StatusBadge, EmptyState } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { formatDate, formatBDT, orderShortId } from "@/lib/utils";

type Stats = {
  listings: { total: number; active: number; pending: number; sold: number; rejected: number };
  orders: Record<string, number> & { total: number };
  revenue: number;
  pendingShipments: number;
  recentOrders: any[];
  monthly: any[];
  topCategories: { _id: string; name?: string; count: number }[];
};

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    api<Stats>("/api/seller/stats")
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.sellerStatus === "approved") {
      load();
    } else if (user) {
      setLoading(false);
    }
  }, [user]);

  if (loading) return <DashboardSkeleton />;

  if (user && user.sellerStatus !== "approved") {
    const isRejected = user.sellerStatus === "rejected";
    return (
      <div className="mx-auto max-w-2xl py-6">
        <div className="card overflow-hidden">
          <div
            className={`px-6 py-8 text-center ${
              isRejected
                ? "bg-gradient-to-br from-rose-50 to-white"
                : "bg-gradient-to-br from-amber-50 to-white"
            }`}
          >
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                isRejected
                  ? "bg-rose-100 text-rose-600"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {isRejected ? <XCircle size={30} /> : <Clock size={30} />}
            </div>
            <span
              className={`chip mt-4 ${
                isRejected
                  ? "bg-rose-100 text-rose-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {isRejected ? "Application Rejected" : "Pending Admin Approval"}
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-ink-950">
              {isRejected
                ? "Your seller application was not approved"
                : "Your seller account is under review"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
              {isRejected
                ? "You can review the feedback, update your business details, and submit a new application anytime."
                : "Our moderation team is reviewing your seller application. Once approved, you will unlock listing creation, inventory management, and sales analytics."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/seller/application" className="btn-primary h-10">
                {isRejected ? "Update & Re-apply" : "View Application Status"}
              </Link>
              <Link href="/browse" className="btn-ghost h-10">
                Browse Marketplace
              </Link>
            </div>
          </div>
          <div className="border-t border-ink-100 bg-ink-50/50 px-6 py-4 text-center text-xs text-ink-500">
            While waiting, you can still browse listings, save favorites, and place orders as a buyer.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {error && <ErrorState message={error} onRetry={load} />}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-ink-950 to-ink-900 px-6 py-5 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-300">Seller centre</p>
          <h2 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
            {user?.businessName || user?.name}
          </h2>
          <p className="mt-1 text-sm text-ink-400">
            {stats
              ? `${stats.listings.active} live listing${stats.listings.active === 1 ? "" : "s"} · ${stats.orders.total} orders`
              : "Loading your performance…"}
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/dashboard/seller/listings/new" className="btn-accent h-10">
            <Plus size={16} /> New listing
          </Link>
          <Link
            href="/dashboard/seller/listings"
            className="btn h-10 border border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            Manage listings
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Live listings"
          value={stats?.listings.active ?? 0}
          icon={Tag}
          hint={`${stats?.listings.pending ?? 0} awaiting approval`}
          href="/dashboard/seller/listings"
        />
        <StatCard
          label="Revenue"
          value={formatBDT(stats?.revenue ?? 0)}
          icon={DollarSign}
          accent="ember"
          hint="Paid orders only"
        />
        <StatCard
          label="To ship"
          value={stats?.pendingShipments ?? 0}
          icon={Truck}
          accent="sky"
          hint="Confirmed, not yet shipped"
          href="/dashboard/seller/orders"
        />
        <StatCard
          label="Sold items"
          value={stats?.listings.sold ?? 0}
          icon={BadgeCheck}
          accent="violet"
          hint={`${stats?.listings.total ?? 0} listings in total`}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue trend" description="Paid order value over the last 6 months">
          <TrendChart data={monthlyRows(stats?.monthly, "revenue")} />
        </Panel>

        <Panel title="Top categories" description="Where your approved stock sits">
          <PieChartCard
            data={(stats?.topCategories ?? []).map((c) => ({
              name: c.name ?? "Uncategorised",
              value: c.count,
            }))}
            height={220}
          />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Recent orders */}
        <Panel
          title="Latest sales orders"
          description="Fulfilment status of your most recent sales"
          action={
            <Link href="/dashboard/seller/orders" className="text-xs font-bold text-brand-700 hover:underline">
              View all →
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
                {(stats?.recentOrders ?? []).length === 0 ? (
                  <TableEmpty label="No sales yet — your orders will appear here." />
                ) : (
                  (stats?.recentOrders ?? []).map((o: any) => (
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

        {/* Order mix + quick actions */}
        <div className="space-y-5">
          <Panel title="Order mix" description="All-time paid orders by status">
            <ul className="space-y-2.5">
              {[
                { key: "confirmed", label: "Confirmed", icon: Receipt },
                { key: "shipped", label: "Shipped", icon: Truck },
                { key: "delivered", label: "Delivered", icon: BadgeCheck },
              ].map((row) => (
                <li key={row.key} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3.5 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <row.icon size={16} />
                  </span>
                  <span className="flex-1 text-sm font-semibold text-ink-700">{row.label}</span>
                  <span className="font-display text-lg font-extrabold text-ink-950">
                    {stats?.orders?.[row.key] ?? 0}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Seller health">
            <div className="space-y-3 text-sm">
              <Meter
                label="Approval rate"
                value={
                  stats && stats.listings.total > 0
                    ? Math.round(
                        ((stats.listings.active + stats.listings.sold) / stats.listings.total) * 100
                      )
                    : 0
                }
              />
              <Meter
                label="Fulfilment rate"
                value={
                  stats && stats.orders.total > 0
                    ? Math.round(((stats.orders.delivered ?? 0) / stats.orders.total) * 100)
                    : 0
                }
              />
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 px-3.5 py-3 text-xs text-brand-900">
              <Star size={14} className="shrink-0" />
              Reviews from delivered orders power your public trust score.
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="font-semibold text-ink-600">{label}</span>
        <span className="font-bold text-ink-900">{value}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-700"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}
