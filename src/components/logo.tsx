import Link from "next/link";
import { cn } from "@/lib/utils";

/** Bechedaw mark: two exchange arrows forming a "B" shape inside a rounded tile. */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white shadow-[0_8px_18px_-10px_rgba(14,113,89,.9)]",
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 7.5h11.2a3.3 3.3 0 0 1 0 6.6H8.6"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M8.2 4.2 4.4 7.6l3.8 3.4"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 16.5H8.8a3.3 3.3 0 0 1 0-6.6h6.6"
          stroke="#ffd0a2"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15.8 19.8l3.8-3.4-3.8-3.4"
          stroke="#ffd0a2"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({
  size = 36,
  className = "",
  dark = false,
}: {
  size?: number;
  className?: string;
  dark?: boolean;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="Bechedaw.com home">
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-lg font-extrabold tracking-tight",
            dark ? "text-white" : "text-ink-950"
          )}
        >
          Bechedaw<span className="text-brand-600">.com</span>
        </span>
        <span className={cn("text-[10px] font-semibold uppercase tracking-[0.18em]", dark ? "text-ink-300" : "text-ink-400")}>
          Reuse · Rehome · Repeat
        </span>
      </span>
    </Link>
  );
}
