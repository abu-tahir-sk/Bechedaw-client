"use client";

import Link from "next/link";
import { useAuth } from "@/lib/session";
import { ShieldAlert, ArrowRight, Lock } from "lucide-react";

/**
 * /unauthorized — shown when a signed-in user opens a route their role
 * doesn't allow (e.g. a buyer opening /dashboard/admin).
 */
export default function UnauthorizedPage() {
  const { user, isLoading } = useAuth();

  const dashHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert size={26} />
        </span>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-rose-600">
          403 · Access denied
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-ink-950">
          You don&apos;t have permission
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          {isLoading ? (
            "Checking your role…"
          ) : user ? (
            <>
              Your account is registered as{" "}
              <strong className="text-ink-800">
                {user.role === "admin"
                  ? "Administrator"
                  : user.role === "seller"
                    ? `Seller (${user.sellerStatus ?? "pending"})`
                    : "Buyer"}
              </strong>
              , which can&apos;t open this area. Role-based access is enforced on the server, not
              just hidden in the UI.
            </>
          ) : (
            "This area requires you to be signed in with the right role."
          )}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!user && !isLoading ? (
            <>
              <Link href="/login?callback=/unauthorized" className="btn-primary">
                <Lock size={15} /> Sign in
              </Link>
              <Link href="/register" className="btn-ghost">
                Create account
              </Link>
            </>
          ) : (
            <>
              <Link href={dashHref} className="btn-primary">
                Go to my dashboard <ArrowRight size={16} />
              </Link>
              <Link href="/" className="btn-ghost">
                Back home
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
