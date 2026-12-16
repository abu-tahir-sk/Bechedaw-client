"use client";

import { useEffect, useState } from "react";
import { Star, TrendingUp } from "lucide-react";
import { Panel, DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, Stars } from "@/components/ui";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { avatarUrl, formatDate, timeAgo } from "@/lib/utils";

type Payload = { items: Review[]; average: number; count: number };

export default function SellerReviewsPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Payload>("/api/seller/reviews")
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} />;

  const dist = [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: data!.items.filter((r) => r.rating === n).length,
  }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Star size={22} className="fill-amber-400" />
          </span>
          <div>
            <p className="font-display text-2xl font-extrabold text-ink-950">
              {data!.average.toFixed(1)}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Average rating
            </p>
          </div>
        </div>
        <div className="card p-5">
          <p className="font-display text-2xl font-extrabold text-ink-950">{data!.count}</p>
          <p className="mt-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
            Total reviews
          </p>
          <p className="mt-1 text-[11px] text-ink-400">One per delivered order</p>
        </div>
        <div className="card p-5">
          <div className="space-y-1.5">
            {dist.map((d) => (
              <div key={d.n} className="flex items-center gap-2 text-[11px]">
                <span className="w-3 font-bold text-ink-600">{d.n}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{
                      width: `${
                        data!.count ? Math.round((d.count / data!.count) * 100) : 0
                      }%`,
                    }}
                  />
                </div>
                <span className="w-5 text-right text-ink-500">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Panel title="Customer reviews" description="Feedback left by verified buyers">
        {data!.items.length === 0 ? (
          <EmptyState
            icon={<TrendingUp size={24} />}
            title="No reviews yet"
            description="Reviews appear once buyers confirm delivery of your items."
          />
        ) : (
          <ul className="divide-y divide-ink-50">
            {data!.items.map((r) => {
              const reviewer: any = r.reviewerId;
              const listing: any = r.listingId;
              return (
                <li key={r._id} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={reviewer?.image || avatarUrl(reviewer?.name ?? "Buyer")}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-ink-900">{reviewer?.name ?? "Buyer"}</p>
                      <Stars value={r.rating} size={13} />
                      <span className="text-[11px] text-ink-400">{timeAgo(r.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">
                      {r.comment || "No comment left."}
                    </p>
                    {listing?.title && (
                      <p className="mt-1.5 text-[11px] font-semibold text-brand-700">
                        On “{listing.title}” · {formatDate(r.createdAt)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
