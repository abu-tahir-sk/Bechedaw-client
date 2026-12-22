import Link from "next/link";
import { Star, Inbox, Search, ArrowRight } from "lucide-react";
import { cn, conditionStyles, conditionLabel, statusStyles } from "@/lib/utils";

/* ------------------------------- badges ------------------------------- */

export function ConditionBadge({ condition, className }: { condition?: string; className?: string }) {
  const key = condition ?? "used";
  return (
    <span className={cn("chip", conditionStyles[key] ?? "bg-ink-100 text-ink-700", className)}>
      {conditionLabel[key] ?? key}
    </span>
  );
}

export function StatusBadge({ status, className }: { status?: string; className?: string }) {
  const key = status ?? "pending";
  return (
    <span className={cn("chip", statusStyles[key] ?? "bg-ink-100 text-ink-700", className)}>
      {key.replace(/-/g, " ")}
    </span>
  );
}

/* ------------------------------- rating ------------------------------- */

export function Stars({ value = 0, size = 14 }: { value?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-ink-200"}
        />
      ))}
    </span>
  );
}

/* ----------------------------- section heading ------------------------ */

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-7 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-700">{eyebrow}</p>
        )}
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm leading-relaxed text-ink-500 sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------ empty state --------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 bg-white/60 px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        {icon ?? <Inbox size={26} />}
      </div>
      <h3 className="font-display text-lg font-bold text-ink-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------ pagination ---------------------------- */

export function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  if (pages <= 1) return null;
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1
  );

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        className="btn-ghost h-10 w-10 px-0"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        aria-label="Previous page"
      >
        ‹
      </button>
      {numbers.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && numbers[i - 1] !== n - 1 && <span className="px-1 text-ink-400">…</span>}
          <button
            onClick={() => onPage(n)}
            aria-current={n === page ? "page" : undefined}
            className={cn(
              "h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition",
              n === page
                ? "bg-brand-700 text-white shadow-[0_10px_20px_-14px_rgba(14,113,89,.9)]"
                : "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50"
            )}
          >
            {n}
          </button>
        </span>
      ))}
      <button
        className="btn-ghost h-10 w-10 px-0"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}

/* ------------------------------- skeletons ---------------------------- */

export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex items-center justify-between pt-2">
          <div className="skeleton h-5 w-24" />
          <div className="skeleton h-8 w-24" />
        </div>
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RowSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card flex items-center gap-4 p-4">
          <div className="skeleton h-12 w-12 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-1/3" />
            <div className="skeleton h-3 w-1/2" />
          </div>
          <div className="skeleton h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ error state --------------------------- */

export function ErrorState({
  message = "Something went wrong while loading this content.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
      <p className="text-sm font-medium text-rose-700">{message}</p>
      <div className="mt-4 flex justify-center gap-2">
        {onRetry && (
          <button onClick={onRetry} className="btn-ghost">
            Try again
          </button>
        )}
        <Link href="/" className="btn-primary">
          Go home <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------- search ------------------------------- */

export function SearchIcon() {
  return <Search size={16} />;
}
