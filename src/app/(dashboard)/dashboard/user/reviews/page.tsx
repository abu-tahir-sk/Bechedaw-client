"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, Stars } from "@/components/ui";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/utils";

export default function UserReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Review[]>("/api/users/reviews")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  return (
    <Panel title="Reviews I've written" description={`${items.length} review(s) total`}>
      {error && <ErrorState message={error} />}
      {!error && items.length === 0 ? (
        <EmptyState
          icon={<Star size={24} />}
          title="No reviews yet"
          description="You can review an order once the seller marks it delivered."
          action={
            <Link href="/dashboard/user/orders" className="btn-primary">
              My orders
            </Link>
          }
        />
      ) : (
        !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100">
                  <Th>Listing</Th>
                  <Th>Rating</Th>
                  <Th>Comment</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                    <Td className="max-w-56">
                      <span className="block truncate font-semibold text-ink-900">
                        {(r.listingId as any)?.title ?? "Listing"}
                      </span>
                    </Td>
                    <Td>
                      <Stars value={r.rating} size={13} />
                    </Td>
                    <Td className="max-w-72">
                      <span className="line-clamp-2 text-xs text-ink-600">
                        {r.comment || "—"}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap text-xs text-ink-500">
                      {formatDate(r.createdAt)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </Panel>
  );
}
