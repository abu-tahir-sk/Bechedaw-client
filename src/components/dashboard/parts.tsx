"use client";

import Link from "next/link";
import { ArrowUpRight, Inbox, TrendingDown, TrendingUp } from "lucide-react";
import { cn, formatBDT } from "@/lib/utils";

/* ------------------------------- stat card ------------------------------- */

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "brand",
  delta,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ size?: number }>;
  accent?: "brand" | "ember" | "violet" | "sky" | "rose";
  delta?: number;
  href?: string;
}) {
  const accents = {
    brand: "bg-brand-50 text-brand-700",
    ember: "bg-ember-50 text-ember-600",
    violet: "bg-violet-50 text-violet-700",
    sky: "bg-sky-50 text-sky-700",
    rose: "bg-rose-50 text-rose-600",
  };

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", accents[accent])}>
          <Icon size={19} />
        </span>
        {typeof delta === "number" && delta !== 0 && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-bold",
              delta > 0 ? "bg-brand-100 text-brand-800" : "bg-rose-100 text-rose-700"
            )}
          >
            {delta > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p className="mt-4 font-display text-2xl font-extrabold leading-none text-ink-950">{value}</p>
      <p className="mt-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-ink-500">{hint}</p>}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="card group block p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card-hover"
      >
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">{body}</div>
          <ArrowUpRight
            size={16}
            className="mt-1 shrink-0 text-ink-300 transition group-hover:text-brand-600"
          />
        </div>
      </Link>
    );
  }

  return <div className="card p-5">{body}</div>;
}

/* ------------------------------ panel shell ------------------------------ */

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("card overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-bold text-ink-950">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-ink-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

/* -------------------------------- loading -------------------------------- */

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="skeleton h-72 rounded-2xl" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  );
}

/* --------------------------- small table parts --------------------------- */

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cn("table-cell px-4 py-3 text-left", className)}>{children}</th>;
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={cn("table-cell px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}

/* ----------------------------- action button ----------------------------- */

export function IconButton({
  href,
  onClick,
  title,
  children,
  tone = "default",
}: {
  href?: string;
  onClick?: () => void;
  title: string;
  children: React.ReactNode;
  tone?: "default" | "danger" | "success";
}) {
  const cls = cn(
    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition",
    tone === "default" && "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50",
    tone === "success" && "bg-brand-700 text-white hover:bg-brand-800",
    tone === "danger" && "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
  );

  if (href) {
    return (
      <Link href={href} className={cls} title={title}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} title={title}>
      {children}
    </button>
  );
}

/* ------------------------------ empty table ------------------------------ */

export function TableEmpty({ label, colSpan = 5 }: { label: string; colSpan?: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-14 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-50 text-ink-400">
          <Inbox size={22} />
        </span>
        <p className="mt-3 text-sm font-semibold text-ink-600">{label}</p>
      </td>
    </tr>
  );
}

export { formatBDT };
/* Re-exported so dashboard pages can pull every shared primitive from one place. */
export { ErrorState } from "@/components/ui";
