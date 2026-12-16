"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { EmptyState } from "@/components/ui";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const TYPE_ICONS: Record<string, string> = {
  order_placed: "📦",
  payment_success: "💳",
  order_shipped: "🚚",
  order_delivered: "✅",
  listing_approved: "🎉",
  listing_rejected: "🚫",
  seller_approved: "🏪",
  seller_rejected: "⛔",
  review: "⭐",
  welcome: "👋",
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api<{ items: Notification[]; unread: number }>("/api/users/notifications")
      .then((d) => {
        setItems(d.items);
        setUnread(d.unread);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markAll = async () => {
    try {
      await api("/api/users/notifications/read-all", { method: "POST" });
      setUnread(0);
      setItems((n) => n.map((x) => ({ ...x, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const markOne = async (n: Notification) => {
    if (n.isRead) return;
    setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
    try {
      await api(`/api/users/notifications/${n._id}/read`, { method: "PATCH" });
    } catch {
      /* already optimistic */
    }
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <Panel
      title="Notifications"
      description={`${unread} unread`}
      action={
        unread > 0 ? (
          <button onClick={markAll} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
            <CheckCheck size={14} /> Mark all read
          </button>
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Bell size={24} />}
          title="You're all caught up"
          description="Order updates, moderation decisions and payout alerts land here."
        />
      ) : (
        <ul className="divide-y divide-ink-50">
          {items.map((n) => (
            <li key={n._id}>
              <Link
                href={n.link || "#"}
                onClick={() => markOne(n)}
                className={cn(
                  "flex items-start gap-3.5 px-1 py-3.5 transition hover:bg-ink-50/70",
                  !n.isRead && "bg-brand-50/50"
                )}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-lg">
                  {TYPE_ICONS[n.type] ?? "🔔"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={cn(
                        "text-sm text-ink-900",
                        !n.isRead ? "font-bold" : "font-medium"
                      )}
                    >
                      {n.title}
                    </p>
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-ember-500" />}
                  </div>
                  <p className="mt-0.5 text-sm text-ink-500">{n.message}</p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-ink-400">
                  {timeAgo(n.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
