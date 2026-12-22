/** Small formatting + class helpers shared across the app. */

/**
 * Resolved once at module load (never inside render) so static prerendering
 * doesn't trip Next's "unstable `new Date()`" guard.
 */
export const SITE_YEAR = new Date().getFullYear();

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatBDT(amount: number, compact = false): string {
  if (compact && amount >= 1000) {
    return `৳${(amount / 1000).toFixed(amount >= 10000 ? 0 : 1)}k`;
  }
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

export function timeAgo(date?: string | Date | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month}mo ago`;
  return `${Math.floor(month / 12)}y ago`;
}

export function formatDate(date?: string | Date | null): string {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const conditionStyles: Record<string, string> = {
  new: "bg-brand-100 text-brand-800",
  "like-new": "bg-sky-100 text-sky-800",
  used: "bg-amber-100 text-amber-800",
  refurbished: "bg-violet-100 text-violet-800",
};

export const conditionLabel: Record<string, string> = {
  new: "Brand New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-brand-100 text-brand-800",
  cancelled: "bg-ink-100 text-ink-600",
  refunded: "bg-rose-100 text-rose-700",
  approved: "bg-brand-100 text-brand-800",
  rejected: "bg-rose-100 text-rose-700",
  active: "bg-brand-100 text-brand-800",
  sold: "bg-ink-100 text-ink-700",
  paid: "bg-brand-100 text-brand-800",
  unpaid: "bg-amber-100 text-amber-800",
  failed: "bg-rose-100 text-rose-700",
  admin: "bg-violet-100 text-violet-800",
  user: "bg-sky-100 text-sky-800",
  seller: "bg-brand-100 text-brand-800",
};

export function initials(name?: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function avatarUrl(name?: string, seed?: string): string {
  const key = encodeURIComponent(seed || name || "Bechedaw");
  return `https://api.dicebear.com/9.x/initials/svg?seed=${key}&backgroundColor=0e7c66,123f36,ff8b3d,7c3aed&fontSize=38`;
}

export function orderShortId(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`;
}

export function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== false) sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
}
