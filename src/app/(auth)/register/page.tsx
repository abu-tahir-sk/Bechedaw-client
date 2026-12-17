"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { Camera, Eye, EyeOff, ShoppingBag, Store, UserPlus, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { api, uploadFile } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { avatarUrl, cn } from "@/lib/utils";

type RoleChoice = "user" | "seller";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const callback = searchParams.get("callback") || "/browse";

  const [role, setRole] = useState<RoleChoice>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const pickPhoto = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 3 * 1024 * 1024) return toast.error("Photo must be under 3 MB");
    setPhoto(file);
    setPhotoPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  };

  const passwordIssues = [
    password.length >= 6 ? null : "at least 6 characters",
    /[A-Z]/.test(password) ? null : "an uppercase letter",
    /[a-z]/.test(password) ? null : "a lowercase letter",
  ].filter(Boolean) as string[];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error("Please enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Please enter a valid email");
    if (passwordIssues.length)
      return toast.error(`Password needs ${passwordIssues.join(", ")}`);
    if (password !== confirm) return toast.error("Passwords do not match");

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role, // "user" | "seller" — server whitelists this; admin is impossible
        phone: phone.trim(),
        address: address.trim(),
      } as any);
      if (error) throw new Error(error.message || "Could not create your account");
      await refresh();

      // Optional profile photo: upload it now that the session exists.
      if (photo) {
        try {
          const url = await uploadFile(photo);
          await api("/api/users/me", { method: "PATCH", body: { image: url } });
        } catch {
          toast("Account created, but the photo could not be uploaded — add it in your profile.", {
            icon: "ℹ️",
            duration: 5000,
          });
        }
      }

      if (role === "seller") {
        toast.success("Account created — now tell us about your business", { duration: 5000 });
        router.push("/become-seller");
      } else {
        toast.success("Welcome to Bechedaw!");
        router.push(callback);
      }
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white p-7 shadow-[0_40px_80px_-50px_rgba(0,0,0,.8)] sm:p-8">
      <div className="mb-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white">
          <UserPlus size={20} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink-950">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-ink-500">
          Choose how you&apos;ll use Bechedaw — you can still buy as a seller.
        </p>
      </div>

      {/* Role selection */}
      <fieldset className="mb-5">
        <legend className="label">I want to…</legend>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("user")}
            className={cn(
              "rounded-2xl border-2 p-4 text-left transition",
              role === "user"
                ? "border-brand-600 bg-brand-50 shadow-[0_12px_28px_-20px_rgba(14,113,89,1)]"
                : "border-ink-100 bg-white hover:border-ink-200"
            )}
            aria-pressed={role === "user"}
          >
            <ShoppingBag
              size={18}
              className={role === "user" ? "text-brand-700" : "text-ink-400"}
            />
            <p className="mt-2 font-display text-sm font-bold text-ink-950">Buy products</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-500">
              Browse, order and review — ready instantly.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole("seller")}
            className={cn(
              "rounded-2xl border-2 p-4 text-left transition",
              role === "seller"
                ? "border-ember-500 bg-ember-50 shadow-[0_12px_28px_-20px_rgba(240,77,6,1)]"
                : "border-ink-100 bg-white hover:border-ink-200"
            )}
            aria-pressed={role === "seller"}
          >
            <Store size={18} className={role === "seller" ? "text-ember-600" : "text-ink-400"} />
            <p className="mt-2 font-display text-sm font-bold text-ink-950">Sell products</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-500">
              Requires admin approval before listing.
            </p>
          </button>
        </div>
      </fieldset>

      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="label" htmlFor="r-name">Full name</label>
          <input
            id="r-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rakib Hasan"
            autoComplete="name"
          />
        </div>

        {/* Optional profile photo */}
        <div>
          <span className="label">Profile photo (optional)</span>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPreview || avatarUrl(name || "New user", email)}
              alt=""
              className="h-14 w-14 shrink-0 rounded-xl border border-ink-100 bg-ink-50 object-cover"
            />
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
            />
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="btn-ghost h-9 px-3"
              >
                <Camera size={15} /> {photo ? "Change photo" : "Upload photo"}
              </button>
              <p className="mt-1 truncate text-[11px] text-ink-400">
                {photo ? photo.name : "JPG or PNG, max 3 MB — you can add it later too."}
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="r-email">Email address</label>
          <input
            id="r-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="r-phone">Phone (optional)</label>
            <input
              id="r-phone"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              autoComplete="tel"
            />
          </div>
          <div>
            <label className="label" htmlFor="r-city">City / area (optional)</label>
            <input
              id="r-city"
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Dhaka"
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="r-password">Password</label>
          <div className="relative">
            <input
              id="r-password"
              type={show ? "text" : "password"}
              className="input pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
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
          {password && passwordIssues.length > 0 && (
            <p className="mt-1.5 text-[11px] text-amber-700">Must contain {passwordIssues.join(", ")}.</p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="r-confirm">Confirm password</label>
          <input
            id="r-confirm"
            type={show ? "text" : "password"}
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {confirm && confirm !== password && (
            <p className="mt-1.5 text-[11px] text-rose-600">Passwords do not match.</p>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary h-11 w-full">
          {loading ? "Creating account…" : <>Create account <ArrowRight size={16} /></>}
        </button>
      </form>

      {role === "seller" && (
        <p className="mt-4 rounded-xl bg-ember-50 px-4 py-3 text-xs leading-relaxed text-ember-800">
          Seller accounts start as <strong>pending</strong>. After registering you&apos;ll complete a
          short application that an admin reviews — you can browse and buy in the meantime.
        </p>
      )}

      <p className="mt-5 text-center text-sm text-ink-500">
        Already have an account?{" "}
        <Link
          href={`/login${callback !== "/browse" ? `?callback=${encodeURIComponent(callback)}` : ""}`}
          className="font-semibold text-brand-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="skeleton h-[34rem] w-full rounded-3xl" />}>
      <RegisterContent />
    </Suspense>
  );
}
