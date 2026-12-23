"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge, ConditionBadge, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Listing } from "@/lib/types";
import { formatDate, formatBDT } from "@/lib/utils";

type ListResponse = {
  items: Listing[];
  total: number;
  page: number;
  pages: number;
  byStatus?: Record<string, number>;
};

const TABS = [
  { value: "any", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

export default function SellerListingsPage() {
  const [data, setData] = useState<ListResponse | null>(null);
  const [status, setStatus] = useState("any");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "10", sort: "newest" });
    if (status !== "any") qs.set("status", status);
    if (q.trim()) qs.set("q", q.trim());
    api<ListResponse>(`/api/seller/listings?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [status, page, q]);

  const remove = async (listing: Listing) => {
    if (!(await confirmToast(`Delete "${listing.title}"? This cannot be undone.`, "Delete"))) return;
    try {
      await api(`/api/seller/listings/${listing._id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (loading && !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const count = data?.byStatus?.[t.value];
            return (
              <button
                key={t.value}
                onClick={() => {
                  setStatus(t.value);
                  setPage(1);
                }}
                className={
                  status === t.value
                    ? "rounded-full bg-brand-700 px-4 py-1.5 text-xs font-bold text-white"
                    : "rounded-full border border-ink-200 bg-white px-4 py-1.5 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
                }
              >
                {t.label}
                {count !== undefined && t.value !== "any" ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
        <Link href="/dashboard/seller/listings/new" className="btn-primary h-10">
          <Plus size={16} /> New listing
        </Link>
      </div>

      <Panel
        title="My listings"
        description={`${data?.total ?? 0} listing(s)${q ? ` matching “${q}”` : ""}`}
        action={
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              load();
            }}
            className="hidden sm:block"
          >
            <input
              className="input h-9 w-52"
              placeholder="Search your listings…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search your listings"
            />
          </form>
        }
      >
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<Tag size={24} />}
            title="No listings in this view"
            description="Create a listing and it will appear here while admins review it."
            action={
              <Link href="/dashboard/seller/listings/new" className="btn-primary">
                Create your first listing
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
                    <Th>Price</Th>
                    <Th>Condition</Th>
                    <Th>Status</Th>
                    <Th>Views</Th>
                    <Th>Created</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((l) => (
                    <tr key={l._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td>
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                            {l.images?.[0] && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={l.images[0]} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <span className="max-w-56">
                            <span className="block truncate font-semibold text-ink-900">{l.title}</span>
                            <span className="block truncate text-[11px] text-ink-400">
                              #{l._id.slice(-8).toUpperCase()}
                            </span>
                          </span>
                        </div>
                      </Td>
                      <Td className="whitespace-nowrap font-bold text-ink-900">
                        {formatBDT(l.price)}
                      </Td>
                      <Td>
                        <ConditionBadge condition={l.condition} />
                      </Td>
                      <Td>
                        <StatusBadge status={l.status} />
                        {l.status === "rejected" && l.rejectReason && (
                          <span className="mt-1 block max-w-40 truncate text-[10px] text-rose-600">
                            {l.rejectReason}
                          </span>
                        )}
                      </Td>
                      <Td className="text-ink-600">{l.views}</Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(l.createdAt)}
                      </Td>
                      <Td>
                        <div className="flex justify-end gap-1.5">
                          <Link
                            href={`/listings/${l._id}`}
                            title="View"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50"
                          >
                            <Eye size={14} />
                          </Link>
                          <Link
                            href={`/dashboard/seller/listings/${l._id}/edit`}
                            title="Edit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50"
                          >
                            <Pencil size={14} />
                          </Link>
                          <button
                            onClick={() => remove(l)}
                            title="Delete"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                          >
                            <Trash2 size={14} />
                          </button>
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
    </div>
  );
}
