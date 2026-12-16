"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Check, X, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState, StatusBadge, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Paginated, SellerApplication } from "@/lib/types";
import { avatarUrl, formatDate } from "@/lib/utils";

type Tab = "applications" | "sellers";

export default function AdminSellersPage() {
  const [tab, setTab] = useState<Tab>("applications");
  const [apps, setApps] = useState<{ items: SellerApplication[]; total: number; counts: Record<string, number> } | null>(null);
  const [sellers, setSellers] = useState<(Paginated<any> & { listingCount?: number }) | null>(null);
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [noteFor, setNoteFor] = useState<{ id: string; decision: "approved" | "rejected" } | null>(null);
  const [note, setNote] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    const req =
      tab === "applications"
        ? api<{ items: SellerApplication[]; total: number; counts: Record<string, number> }>(
            `/api/admin/seller-applications?status=${status}`
          ).then(setApps)
        : api<Paginated<any>>(`/api/admin/sellers?page=${page}&limit=15`).then(setSellers);
    req.catch((err) => setError(err.message)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [tab, status, page]);

  const decide = async () => {
    if (!noteFor) return;
    if (noteFor.decision === "rejected" && note.trim().length < 3) {
      return toast.error("Add a short reason for rejecting");
    }
    setBusyId(noteFor.id);
    try {
      await api(`/api/admin/seller-applications/${noteFor.id}`, {
        method: "PATCH",
        body: { decision: noteFor.decision, note: note.trim() },
      });
      toast.success(
        noteFor.decision === "approved"
          ? "Seller approved — they can now list products"
          : "Application rejected"
      );
      setNoteFor(null);
      setNote("");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  if (loading && !apps && !sellers) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "applications", label: "Applications", icon: BadgeCheck },
            { key: "sellers", label: "Approved sellers", icon: ExternalLink },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              setPage(1);
            }}
            className={
              tab === t.key
                ? "inline-flex items-center gap-2 rounded-full bg-brand-700 px-4 py-2 text-xs font-bold text-white"
                : "inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-bold text-ink-600 transition hover:bg-ink-50"
            }
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}

        {tab === "applications" && (
          <div className="ml-auto flex flex-wrap gap-1.5">
            {["pending", "approved", "rejected", "all"].map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={
                  status === s
                    ? "rounded-full bg-ink-950 px-3.5 py-1.5 text-[11px] font-bold uppercase text-white"
                    : "rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase text-ink-500 transition hover:bg-ink-50"
                }
              >
                {s}
                {s !== "all" && apps?.counts?.[s] ? ` (${apps.counts[s]})` : ""}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "applications" ? (
        <Panel title="Seller applications" description={`${apps?.total ?? 0} application(s) in this view`}>
          {!apps || apps.items.length === 0 ? (
            <EmptyState
              icon={<BadgeCheck size={24} />}
              title="No applications here"
              description="New seller applications will land in this queue."
            />
          ) : (
            <div className="space-y-3">
              {apps.items.map((a) => (
                <div key={a._id} className="rounded-2xl border border-ink-100 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={(a.user as any)?.image || avatarUrl((a.user as any)?.name ?? "Seller")}
                        alt=""
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-ink-950">
                          {a.businessName}
                        </p>
                        <p className="truncate text-xs text-ink-500">
                          {(a.user as any)?.name} · {(a.user as any)?.email}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {a.phone} · {a.address}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.status} />
                      <span className="text-[11px] text-ink-400">{formatDate(a.createdAt)}</span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm leading-relaxed text-ink-600">
                    {a.businessDescription}
                  </p>

                  {a.reviewNote && (
                    <p className="mt-2 text-xs text-ink-500">Previous note: {a.reviewNote}</p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {a.status === "pending" ? (
                      <>
                        <button
                          onClick={() => {
                            setNoteFor({ id: a._id, decision: "approved" });
                            setNote("");
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-xs font-bold text-white transition hover:bg-brand-800"
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          onClick={() => {
                            setNoteFor({ id: a._id, decision: "rejected" });
                            setNote("");
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <X size={14} /> Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-ink-400">
                        Reviewed {a.reviewedAt ? formatDate(a.reviewedAt) : "—"}
                      </span>
                    )}
                    {(a as any).nidOrDocument && (
                      <a
                        href={(a as any).nidOrDocument}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-4 text-xs font-bold text-ink-700 transition hover:bg-ink-50"
                      >
                        <ExternalLink size={13} /> View document
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      ) : (
        <Panel title="Verified sellers" description={`${sellers?.total ?? 0} seller account(s)`}>
          {!sellers || sellers.items.length === 0 ? (
            <EmptyState title="No sellers yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Seller</Th>
                    <Th>Status</Th>
                    <Th>Listings</Th>
                    <Th>Orders</Th>
                    <Th>Revenue</Th>
                    <Th>Joined</Th>
                  </tr>
                </thead>
                <tbody>
                  {sellers.items.map((s) => (
                    <tr key={s._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td>
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={s.image || avatarUrl(s.name, s.email)}
                            alt=""
                            className="h-9 w-9 rounded-lg object-cover"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink-900">
                              {s.businessName || s.name}
                            </span>
                            <span className="block truncate text-[11px] text-ink-400">{s.email}</span>
                          </span>
                        </div>
                      </Td>
                      <Td>
                        <StatusBadge status={s.sellerStatus ?? "pending"} />
                      </Td>
                      <Td className="text-ink-700">{s.listingCount ?? 0}</Td>
                      <Td className="text-ink-700">{s.orderCount ?? 0}</Td>
                      <Td className="font-bold text-ink-900">৳{(s.revenue ?? 0).toLocaleString()}</Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(s.createdAt)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {sellers && sellers.pages > 1 && (
            <Pagination page={sellers.page} pages={sellers.pages} onPage={setPage} />
          )}
        </Panel>
      )}

      {/* Decision modal */}
      {noteFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-ink-100 bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-ink-950">
              {noteFor.decision === "approved" ? "Approve this seller?" : "Reject this application?"}
            </h3>
            <p className="mt-1.5 text-sm text-ink-500">
              {noteFor.decision === "approved"
                ? "They will immediately unlock listing tools and receive a notification."
                : "They can re-apply later with updated details. A reason is required."}
            </p>
            <label className="label mt-4" htmlFor="decision-note">
              Note to the applicant {noteFor.decision === "rejected" ? "(required)" : "(optional)"}
            </label>
            <textarea
              id="decision-note"
              rows={3}
              className="input resize-y"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                noteFor.decision === "approved"
                  ? "Welcome to Bechedaw!"
                  : "e.g. Please upload a clearer trade licence."
              }
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button onClick={() => setNoteFor(null)} className="btn-ghost h-10">
                Cancel
              </button>
              <button
                onClick={decide}
                disabled={!!busyId}
                className={
                  noteFor.decision === "approved" ? "btn-primary h-10" : "btn h-10 bg-rose-600 text-white hover:bg-rose-700"
                }
              >
                {busyId ? "Working…" : noteFor.decision === "approved" ? "Confirm approval" : "Confirm rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
