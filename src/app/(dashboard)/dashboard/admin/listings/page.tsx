"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, Star, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, ConditionBadge, EmptyState, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Paginated } from "@/lib/types";
import { formatDate, formatBDT } from "@/lib/utils";

type Row = any;

const TABS = ["any", "pending", "approved", "rejected", "sold"];

/* Sort keys accepted by the server's listing query parser */
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
];

function ModerationContent() {
  const sp = useSearchParams();
  const [data, setData] = useState<Paginated<Row> | null>(null);
  const [status, setStatus] = useState(sp.get("status") ?? "any");
  const [sort, setSort] = useState("newest");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [rejectFor, setRejectFor] = useState<{ id: string; title: string } | null>(null);
  const [reason, setReason] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15", sort });
    if (status !== "any") qs.set("status", status);
    if (q.trim()) qs.set("q", q.trim());
    api<Paginated<Row>>(`/api/admin/listings?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [status, page, sort, q]);

  const action = async (id: string, act: string, extra: Record<string, unknown> = {}) => {
    setBusyId(id);
    try {
      await api(`/api/admin/listings/${id}`, { method: "PATCH", body: { action: act, ...extra } });
      toast.success(
        act === "approve"
          ? "Listing approved and published"
          : act === "reject"
            ? "Listing rejected"
            : act === "feature"
              ? "Listing featured on the homepage"
              : act === "unfeature"
                ? "Listing removed from featured"
                : "Listing updated"
      );
      setRejectFor(null);
      setReason("");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  /** Hide an inappropriate listing (soft) or purge a rejected one (hard). */
  const remove = async (l: Row, hard: boolean) => {
    const msg = hard
      ? `Permanently delete "${l.title}"? This cannot be undone.`
      : `Remove "${l.title}" from the marketplace? The seller will be notified.`;
    if (!(await confirmToast(msg, hard ? "Delete" : "Remove"))) return;
    setBusyId(l._id);
    try {
      if (hard) {
        await api(`/api/admin/listings/${l._id}`, { method: "DELETE" });
        toast.success("Listing deleted permanently");
      } else {
        await api(`/api/admin/listings/${l._id}`, { method: "PATCH", body: { action: "remove" } });
        toast.success("Listing removed from the marketplace");
      }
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
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => {
              setStatus(t);
              setPage(1);
            }}
            className={
              status === t
                ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold capitalize text-white"
                : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold capitalize text-ink-600 transition hover:bg-ink-50"
            }
          >
            {t}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <select
            aria-label="Sort listings"
            className="input h-9 w-44"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              load();
            }}
          >
            <input
              className="input h-9 w-56"
              placeholder="Search title or seller…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              aria-label="Search listings"
            />
          </form>
        </div>
      </div>

      <Panel title="Listing moderation" description={`${data?.total ?? 0} listing(s) in this view`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState title="Nothing to moderate here" description="Queue is clear 🎉" />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Listing</Th>
                    <Th>Seller</Th>
                    <Th>Price</Th>
                    <Th>Condition</Th>
                    <Th>Status</Th>
                    <Th>Views</Th>
                    <Th className="text-right">Moderation</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((l: Row) => (
                    <tr key={l._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td>
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                            {l.images?.[0] && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={l.images[0]} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <span className="min-w-0">
                            <span className="block max-w-56 truncate font-semibold text-ink-900">
                              {l.title}
                            </span>
                            <span className="block text-[11px] text-ink-400">
                              {(l.categoryId as any)?.name ?? "—"} · {formatDate(l.createdAt)}
                            </span>
                          </span>
                        </div>
                      </Td>
                      <Td className="max-w-36 truncate text-xs text-ink-600">
                        {l.seller?.businessName || l.seller?.name || "—"}
                      </Td>
                      <Td className="whitespace-nowrap font-bold text-ink-900">
                        {formatBDT(l.price)}
                      </Td>
                      <Td>
                        <ConditionBadge condition={l.condition} />
                      </Td>
                      <Td>
                        <StatusBadge status={l.status} />
                        {l.isFeatured && (
                          <span className="chip mt-1 bg-ember-100 text-ember-700">Featured</span>
                        )}
                        {l.status === "rejected" && l.rejectReason && (
                          <span className="mt-1 block max-w-40 truncate text-[10px] text-rose-600">
                            {l.rejectReason}
                          </span>
                        )}
                      </Td>
                      <Td className="text-ink-600">{l.views}</Td>
                      <Td>
                        <div className="flex justify-end gap-1.5">
                          <Link
                            href={`/listings/${l._id}`}
                            title="Preview"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50"
                          >
                            <Eye size={14} />
                          </Link>
                          {["pending", "rejected"].includes(l.status) && (
                            <button
                              title="Approve"
                              disabled={busyId === l._id}
                              onClick={() => action(l._id, "approve")}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-700 px-2.5 text-xs font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
                            >
                              <Check size={13} /> Approve
                            </button>
                          )}
                          {l.status !== "rejected" && (
                            <button
                              title="Reject"
                              disabled={busyId === l._id}
                              onClick={() => setRejectFor({ id: l._id, title: l.title })}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <X size={13} /> Reject
                            </button>
                          )}
                          <button
                            title={l.isFeatured ? "Unfeature" : "Feature"}
                            disabled={busyId === l._id}
                            onClick={() => action(l._id, l.isFeatured ? "unfeature" : "feature")}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-60 ${
                              l.isFeatured
                                ? "border-ember-200 bg-ember-100 text-ember-700"
                                : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
                            }`}
                          >
                            <Star size={14} className={l.isFeatured ? "fill-ember-500" : ""} />
                          </button>
                          {l.status !== "rejected" && (
                            <button
                              title="Remove from marketplace"
                              disabled={busyId === l._id}
                              onClick={() => remove(l, false)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <X size={14} />
                            </button>
                          )}
                          {l.status === "rejected" && (
                            <button
                              title="Delete permanently"
                              disabled={busyId === l._id}
                              onClick={() => remove(l, true)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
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

      {rejectFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-ink-100 bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-ink-950">Reject listing</h3>
            <p className="mt-1.5 text-sm text-ink-500">
              “{rejectFor.title}” will be hidden from buyers and the seller receives your reason.
            </p>
            <label className="label mt-4" htmlFor="reject-reason">Reason (required)</label>
            <textarea
              id="reject-reason"
              rows={3}
              className="input resize-y"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Photos do not match the description."
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button onClick={() => setRejectFor(null)} className="btn-ghost h-10">
                Cancel
              </button>
              <button
                disabled={!!busyId || reason.trim().length < 3}
                onClick={() => action(rejectFor.id, "reject", { reason: reason.trim() })}
                className="btn h-10 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {busyId ? "Working…" : "Reject listing"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ModerationContent />
    </Suspense>
  );
}
