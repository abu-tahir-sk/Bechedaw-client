"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <AlertTriangle size={28} />
        </div>
        <h1 className="mt-4 font-display text-xl font-extrabold text-ink-950">
          Something didn&apos;t load properly
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          A temporary network or page-update error occurred. Reloading the page usually fixes it right away.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              reset();
              window.location.reload();
            }}
            className="btn-primary h-10"
          >
            <RotateCcw size={15} /> Reload page
          </button>
          <Link href="/" className="btn-ghost h-10">
            <Home size={15} /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
