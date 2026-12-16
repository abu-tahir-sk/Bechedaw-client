"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Heart,
  Package,
  Receipt,
  Star,
} from "lucide-react";
import { StatCard, Panel, DashboardSkeleton, TableEmpty, Td, Th } from "@/components/dashboard/parts";
import { StatusBadge, EmptyState, ErrorState, Stars } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import type { Listing, Order, Review } from "@/lib/types";
import { avatarUrl, formatDate, formatBDT, orderShortId, timeAgo } from "@/lib/utils";

type Stats = {
  totalOrders: number;
  totalSpent: number;
  pendingOrders: number;
  wishlistCount: number;
  reviewCount: number;
  recentOrders: any[];
  recentReviews: any[];
};

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [wishlist, setWishlist] = useState<Listing[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api<Stats>("/api/users/stats"),
      api<Listing[]>("/api/users/wishlist").catch(() => [] as Listing[]),
    ])
      .then(([s, w]) => {
        setStats(s);
        setWishlist(w);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      {error && <ErrorState message={error} onRetry={load} />}

      {/* Welcome banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-brand-800 to-brand-900 px-6 py-5 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-200">
            Welcome back
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
            {user?.name} 👋
          </h2>
          <p className="mt-1 text-sm text-brand-100/80">
            {stats && stats.pendingOrders > 0
              ? `You have ${stats.pendingOrders} order${stats.pendingOrders > 1 ? "s" : ""} in progress.`
              : "Ready to find your next great find?"}
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/browse" className="btn-accent h-10">
            Browse listings
          </Link>
          <Link
            href="/dashboard/user/orders"
            className="btn h-10 border border-white/30 bg-white/10 text-white hover:bg-white/20"
          >
            My orders
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={stats?.totalOrders ?? 0}
          icon={Package}
          hint={`${stats?.pendingOrders ?? 0} currently active`}
          href="/dashboard/user/orders"
        />
        <StatCard
          label="Total spent"
          value={formatBDT(stats?.totalSpent ?? 0)}
          icon={CreditCard}
          accent="ember"
          hint="Across all paid orders"
        />
        <StatCard
          label="Wishlist"
          value={stats?.wishlistCount ?? wishlist.length}
          icon={Heart}
          accent="rose"
          href="/dashboard/user/wishlist"
        />
        <StatCard
          label="Reviews written"
          value={stats?.reviewCount ?? 0}
          icon={Star}
          accent="violet"
          href="/dashboard/user/reviews"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent orders */}
        <Panel
          title="Recent orders"
          description="Your latest purchases and their fulfilment status"
          action={
            <Link
              href="/dashboard/user/orders"
              className="text-xs font-bold text-brand-700 hover:underline"
            >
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
                  <TableEmpty label="No orders yet — your purchases will appear here." colSpan={5} />
                ) : (
                  (stats?.recentOrders ?? []).map((o: any) => (
                    <tr key={o._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td className="font-mono text-xs font-bold text-ink-700">
                        <Link href={`/dashboard/user/orders/${o._id}`} className="hover:text-brand-700">
                          {orderShortId(o._id)}
                        </Link>
                      </Td>
                      <Td className="max-w-48">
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

        {/* Wishlist preview */}
        <Panel
          title="Saved for later"
          description={`${wishlist.length} listing${wishlist.length === 1 ? "" : "s"} in your wishlist`}
          action={
            <Link
              href="/dashboard/user/wishlist"
              className="text-xs font-bold text-brand-700 hover:underline"
            >
              View all →
            </Link>
          }
        >
          {wishlist.length === 0 ? (
            <EmptyState
              icon={<Heart size={24} />}
              title="Your wishlist is empty"
              description="Tap the heart on any listing to save it here."
              action={
                <Link href="/browse" className="btn-primary">
                  Find something you love
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {wishlist.slice(0, 5).map((l) => (
                <li key={l._id}>
                  <Link
                    href={`/listings/${l._id}`}
                    className="flex items-center gap-3 rounded-xl border border-ink-100 p-2.5 transition hover:border-brand-300 hover:bg-brand-50/40"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                      {l.images?.[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.images[0]} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink-900">{l.title}</p>
                      <p className="text-xs font-bold text-ember-600">{formatBDT(l.price)}</p>
                    </div>
                    <ArrowRight size={15} className="shrink-0 text-ink-300" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Recent reviews */}
      <Panel
        title="Your recent reviews"
        description="Feedback you left after delivered orders"
        action={
          <Link
            href="/dashboard/user/reviews"
            className="text-xs font-bold text-brand-700 hover:underline"
          >
            View all →
          </Link>
        }
      >
        {(stats?.recentReviews ?? []).length === 0 ? (
          <EmptyState
            icon={<Star size={24} />}
            title="You haven't reviewed anything yet"
            description="After an order is delivered you can leave one honest review."
          />
        ) : (
          <ul className="divide-y divide-ink-50">
            {(stats?.recentReviews ?? []).map((r: any) => (
              <li key={r._id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <img
                  src={avatarUrl(user?.name, user?.email)}
                  alt=""
                  className="h-9 w-9 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars value={r.rating} size={13} />
                    <span className="text-[11px] text-ink-400">{timeAgo(r.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-600">{r.comment}</p>
                </div>
                <Receipt size={15} className="mt-1 shrink-0 text-ink-300" />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
