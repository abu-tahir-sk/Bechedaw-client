"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff, LogIn, ShieldCheck, Store, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/lib/session";
import { cn } from "@/lib/utils";

const QUICK = [
  { email: "admin@bechedaw.com", password: "Admin123!", role: "Administrator" },
  { email: "seller@bechedaw.com", password: "Seller123!", role: "Approved seller" },
  { email: "buyer@bechedaw.com", password: "Buyer123!", role: "Buyer" },
  { email: "pending@bechedaw.com", password: "Seller123!", role: "Pending seller" },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const callback = searchParams.get("callback") || "/browse";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e?: React.FormEvent, creds?: { email: string; password: string }) => {
    e?.preventDefault();
    const id = creds?.email ?? email;
    const pw = creds?.password ?? password;
    if (!id || !pw) return toast.error("Enter your email and password");

    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: id, password: pw });
      if (error) throw new Error(error.message || "Invalid email or password");
      await refresh();
      toast.success("Welcome back!");
      router.push(callback);
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white p-7 shadow-[0_40px_80px_-50px_rgba(0,0,0,.8)] sm:p-8">
      <div className="mb-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white">
          <LogIn size={20} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink-950">
          Sign in to Bechedaw
        </h1>
        <p className="mt-1.5 text-sm text-ink-500">
          Use your account to buy, sell and track orders.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="label" htmlFor="login-password">Password</label>
          <div className="relative">
            <input
              id="login-password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              className="input pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary h-11 w-full">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      {/* Demo credentials */}
      <div className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-800">
          <ShieldCheck size={13} /> Test credentials
        </p>
        <div className="mt-2.5 grid gap-1.5">
          {QUICK.map((q) => (
            <button
              key={q.email}
              type="button"
              onClick={() => submit(undefined, q)}
              disabled={loading}
              className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left transition hover:border-brand-400 hover:shadow-sm"
            >
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-ink-800">{q.email}</span>
                <span className="block text-[11px] text-ink-400">{q.password}</span>
              </span>
              <span className="shrink-0 rounded-md bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-800">
                {q.role}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-ink-500">
        New to Bechedaw?{" "}
        <Link
          href={`/register${callback !== "/browse" ? `?callback=${encodeURIComponent(callback)}` : ""}`}
          className="font-semibold text-brand-700 hover:underline"
        >
          Create an account
        </Link>
      </p>

      <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
        <span className="flex items-center gap-1">
          <UserIcon size={12} /> Buyers
        </span>
        <span className="flex items-center gap-1">
          <Store size={12} /> Sellers
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck size={12} /> Admins
        </span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96 w-full rounded-3xl" />}>
      <LoginContent />
    </Suspense>
  );
}
