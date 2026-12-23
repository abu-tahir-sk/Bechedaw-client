"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, Stars, Pagination, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Paginated, Review } from "@/lib/types";
import { avatarUrl, formatDate } from "@/lib/utils";

type Row = Review & { seller?: { name: string; businessName?: string } | null };

export default function AdminReviewsPage() {
  const [data, setData] = useState<Paginated<Row> | null>(null);
  const [hidden, setHidden] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15" });
    if (hidden) qs.set("hidden", hidden);
    api<Paginated<Row>>(`/api/admin/reviews?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [hidden, page]);

  const act = async (id: string, action: "hide" | "show" | "delete") => {
    if (action === "delete" && !(await confirmToast("Permanently delete this review?", "Delete"))) return;
    setBusyId(id);
    try {
      await api(`/api/admin/reviews/${id}`, { method: "PATCH", body: { action } });
      toast.success(action === "delete" ? "Review deleted" : action === "hide" ? "Review hidden" : "Review restored");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex gap-1.5">
        {[
          { value: "", label: "All" },
          { value: "false", label: "Visible" },
          { value: "true", label: "Hidden" },
        ].map((t) => (
          <button
            key={t.label}
            onClick={() => {
              setHidden(t.value);
              setPage(1);
            }}
            className={
              hidden === t.value
                ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold text-white"
                : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <Panel title="Review moderation" description={`${data?.total ?? 0} review(s) in this view`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState icon={<Star size={24} />} title="No reviews here" />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Reviewer</Th>
                    <Th>Seller</Th>
                    <Th>Rating</Th>
                    <Th>Comment</Th>
                    <Th>State</Th>
                    <Th>Date</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((r) => {
                    const reviewer: any = r.reviewerId;
                    return (
                      <tr key={r._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                        <Td>
                          <div className="flex items-center gap-2.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={reviewer?.image || avatarUrl(reviewer?.name ?? "User")}
                              alt=""
                              className="h-8 w-8 rounded-lg object-cover"
                            />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-ink-900">
                                {reviewer?.name ?? "User"}
                              </span>
                              <span className="block truncate text-[11px] text-ink-400">
                                {reviewer?.email ?? ""}
                              </span>
                            </span>
                          </div>
                        </Td>
                        <Td className="max-w-36 truncate text-xs text-ink-600">
                          {r.seller?.businessName || r.seller?.name || "—"}
                        </Td>
                        <Td>
                          <Stars value={r.rating} size={13} />
                        </Td>
                        <Td className="max-w-72">
                          <span className="line-clamp-2 text-xs text-ink-600">
                            {r.comment || "—"}
                          </span>
                        </Td>
                        <Td>
                          <StatusBadge status={r.isHidden ? "rejected" : "approved"} />
                        </Td>
                        <Td className="whitespace-nowrap text-xs text-ink-500">
                          {formatDate(r.createdAt)}
                        </Td>
                        <Td>
                          <div className="flex justify-end gap-1.5">
                            <button
                              title={r.isHidden ? "Show review" : "Hide review"}
                              disabled={busyId === r._id}
                              onClick={() => act(r._id, r.isHidden ? "show" : "hide")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50 disabled:opacity-60"
                            >
                              {r.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                            </button>
                            <button
                              title="Delete review"
                              disabled={busyId === r._id}
                              onClick={() => act(r._id, "delete")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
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
