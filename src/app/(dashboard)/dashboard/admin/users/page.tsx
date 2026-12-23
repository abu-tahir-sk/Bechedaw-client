"use client";

import { useEffect, useState } from "react";
import { Ban, ClipboardList, Search, ShieldCheck, Store, UserCheck, X } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Order, Paginated } from "@/lib/types";
import { avatarUrl, formatBDT, formatDate, orderShortId } from "@/lib/utils";

type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: string;
  sellerStatus?: string | null;
  isBanned: boolean;
  businessName?: string;
  createdAt: string;
  image?: string;
};

const ROLES = ["", "user", "seller", "admin"];

export default function AdminUsersPage() {
  const [data, setData] = useState<Paginated<AdminUser> | null>(null);
  const [role, setRole] = useState("");
  const [banned, setBanned] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  // Spec: admin users page must expose full user details + that user's orders
  const [detail, setDetail] = useState<AdminUser | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [ordersError, setOrdersError] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(false);

  const openDetail = (u: AdminUser) => {
    setDetail(u);
    setOrders(null);
    setOrdersError("");
    setOrdersLoading(true);
    api<Order[]>(`/api/admin/users/${u._id}/orders`)
      .then(setOrders)
      .catch((err) => setOrdersError((err as Error).message))
      .finally(() => setOrdersLoading(false));
  };

  const load = () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "15" });
    if (role) qs.set("role", role);
    if (banned) qs.set("banned", banned);
    if (q.trim()) qs.set("q", q.trim());
    api<Paginated<AdminUser>>(`/api/admin/users?${qs}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [role, banned, page, q]);

  const act = async (id: string, action: string) => {
    setBusyId(id);
    try {
      await api(`/api/admin/users/${id}`, { method: "PATCH", body: { action } });
      toast.success(
        action === "ban"
          ? "Account suspended"
          : action === "unban"
            ? "Account restored"
            : action === "promote"
              ? "User promoted to approved seller"
              : "User demoted to buyer"
      );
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
      <div className="flex flex-wrap items-center gap-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          className="relative flex-1 sm:max-w-xs"
        >
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            className="input h-10 pl-9"
            placeholder="Search name or email…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search users"
          />
        </form>
        <select className="input h-10 w-40" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} aria-label="Filter by role">
          {ROLES.map((r) => (
            <option key={r || "all"} value={r}>
              {r ? r[0].toUpperCase() + r.slice(1) : "All roles"}
            </option>
          ))}
        </select>
        <select className="input h-10 w-44" value={banned} onChange={(e) => { setBanned(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="">All accounts</option>
          <option value="false">Active only</option>
          <option value="true">Suspended only</option>
        </select>
      </div>

      <Panel title="Users" description={`${data?.total ?? 0} account(s) match`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (data?.items.length ?? 0) === 0 ? (
          <TableEmpty label="No users match these filters." colSpan={7} />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>User</Th>
                    <Th>Role</Th>
                    <Th>Seller status</Th>
                    <Th>Joined</Th>
                    <Th>State</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {data!.items.map((u) => (
                    <tr key={u._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td>
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={u.image || avatarUrl(u.name, u.email)}
                            alt=""
                            className="h-9 w-9 rounded-lg object-cover"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink-900">{u.name}</span>
                            <span className="block truncate text-[11px] text-ink-400">{u.email}</span>
                          </span>
                        </div>
                      </Td>
                      <Td>
                        <StatusBadge status={u.role} />
                      </Td>
                      <Td className="text-xs text-ink-600">
                        {u.role === "seller" ? (
                          <StatusBadge status={u.sellerStatus ?? "pending"} />
                        ) : (
                          "—"
                        )}
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(u.createdAt)}
                      </Td>
                      <Td>
                        <span
                          className={`chip ${u.isBanned ? "bg-rose-100 text-rose-700" : "bg-brand-100 text-brand-800"}`}
                        >
                          {u.isBanned ? "Suspended" : "Active"}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex justify-end gap-1.5">
                          <ActionBtn
                            title="View full details and orders"
                            busy={false}
                            onClick={() => openDetail(u)}
                            icon={<ClipboardList size={13} />}
                            label="Details"
                          />
                          {u.isBanned ? (
                            <ActionBtn
                              title="Restore account"
                              busy={busyId === u._id}
                              onClick={() => act(u._id, "unban")}
                              icon={<UserCheck size={13} />}
                              label="Restore"
                            />
                          ) : (
                            <ActionBtn
                              title="Suspend account"
                              busy={busyId === u._id}
                              onClick={async () => {
                                if (await confirmToast(`Suspend ${u.name}?`, "Suspend")) act(u._id, "ban");
                              }}
                              icon={<Ban size={13} />}
                              label="Suspend"
                              tone="danger"
                            />
                          )}
                          {u.role === "user" && (
                            <ActionBtn
                              title="Promote to approved seller"
                              busy={busyId === u._id}
                              onClick={() => act(u._id, "promote")}
                              icon={<Store size={13} />}
                              label="Make seller"
                              tone="success"
                            />
                          )}
                          {u.role === "seller" && (
                            <ActionBtn
                              title="Demote to buyer"
                              busy={busyId === u._id}
                              onClick={async () => {
                                if (await confirmToast(`Demote ${u.name} to buyer?`, "Demote")) act(u._id, "demote");
                              }}
                              icon={<ShieldCheck size={13} />}
                              label="Demote"
                            />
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

      {/* User detail + their orders (spec: admin users page must show both) */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${detail.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetail(null);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-ink-100 p-6">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={detail.image || avatarUrl(detail.name, detail.email)}
                  alt=""
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-extrabold text-ink-950">
                    {detail.name}
                  </h3>
                  <p className="truncate text-sm text-ink-500">{detail.email}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={detail.role} />
                    {detail.role === "seller" && (
                      <StatusBadge status={detail.sellerStatus ?? "pending"} />
                    )}
                    <span
                      className={`chip ${detail.isBanned ? "bg-rose-100 text-rose-700" : "bg-brand-100 text-brand-800"}`}
                    >
                      {detail.isBanned ? "Suspended" : "Active"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 border-b border-ink-100 bg-ink-50/60 p-6 sm:grid-cols-3">
              <Meta label="User ID" value={detail._id} mono />
              <Meta
                label="Business name"
                value={detail.businessName || (detail.role === "seller" ? "—" : "n/a")}
              />
              <Meta label="Joined" value={formatDate(detail.createdAt)} />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-500">
                <ClipboardList size={14} /> Order history
                <span className="text-ink-400">({orders?.length ?? 0})</span>
              </h4>

              {ordersLoading && (
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-xl bg-ink-100" />
                  ))}
                </div>
              )}

              {!ordersLoading && ordersError && (
                <ErrorState message={ordersError} onRetry={() => openDetail(detail)} />
              )}

              {!ordersLoading && !ordersError && orders?.length === 0 && (
                <p className="rounded-xl border border-dashed border-ink-200 bg-ink-50/50 p-6 text-center text-sm text-ink-500">
                  This account has not placed or fulfilled any orders yet.
                </p>
              )}

              {!ordersLoading && !ordersError && (orders?.length ?? 0) > 0 && (
                <ul className="space-y-2">
                  {orders!.map((o) => {
                    // This endpoint populates `listingId` (an object), while other
                    // order APIs expose `listing` — accept either shape.
                    const listing =
                      o.listing ??
                      (typeof o.listingId === "object" && o.listingId !== null
                        ? (o.listingId as unknown as { title?: string; images?: string[] })
                        : null);
                    return (
                    <li
                      key={o._id}
                      className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white p-3 transition hover:bg-ink-50/60"
                    >
                      {listing?.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={listing.images[0]}
                          alt=""
                          className="h-11 w-11 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink-100 text-ink-400">
                          <ClipboardList size={16} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {listing?.title ?? "Deleted listing"}
                        </p>
                        <p className="text-[11px] text-ink-400">
                          <span className="font-mono font-bold text-brand-700">
                            {orderShortId(o._id)}
                          </span>{" "}
                          · {formatDate(o.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-ink-900">{formatBDT(o.amount)}</p>
                        <div className="mt-0.5 flex justify-end gap-1">
                          <StatusBadge status={o.paymentStatus} />
                          <StatusBadge status={o.status} />
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex justify-end border-t border-ink-100 p-4">
              <button onClick={() => setDetail(null)} className="btn-ghost h-10">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
      <p
        className={`truncate text-xs font-semibold text-ink-800 ${mono ? "font-mono text-[11px]" : ""}`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  onClick,
  busy,
  tone = "default",
  title,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  busy: boolean;
  tone?: "default" | "danger" | "success";
  title: string;
}) {
  const cls =
    tone === "danger"
      ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
      : tone === "success"
        ? "bg-brand-700 text-white hover:bg-brand-800"
        : "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50";
  return (
    <button
      title={title}
      disabled={busy}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition disabled:opacity-60 ${cls}`}
    >
      {icon} {label}
    </button>
  );
}
