"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck,
  LogIn,
  ShieldCheck,
  Store,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/session";
import type { SellerApplication } from "@/lib/types";
import { SectionHeading, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Store,
    title: "Your own storefront",
    text: "Manage listings, prices, photos and stock from a dedicated seller dashboard.",
  },
  {
    icon: BadgeCheck,
    title: "Verified badge",
    text: "Approved sellers show a verified mark on every listing — buyers trust it instantly.",
  },
  {
    icon: ShieldCheck,
    title: "Protected payments",
    text: "Funds are captured through the integrated gateway and verified server-side.",
  },
];

/**
 * Become-a-seller application flow, shared by the public `/become-seller`
 * route and `/dashboard/user/become-seller`.
 */
export function BecomeSellerContent() {
  const { user, isLoading, refresh } = useAuth();
  const router = useRouter();

  const [existing, setExisting] = useState<SellerApplication | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    businessDescription: "",
    phone: "",
    address: "",
    nidOrDocument: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      setChecking(false);
      return;
    }
    api<SellerApplication | null>("/api/seller/applications/me")
      .then(setExisting)
      .catch(() => setExisting(null))
      .finally(() => setChecking(false));
  }, [user, isLoading]);

  const pickFile = async (f: File | null) => {
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return toast.error("Document must be under 4 MB");
    setFile(f);
    setUploading(true);
    try {
      const { uploadFile } = await import("@/lib/api");
      const url = await uploadFile(f);
      setForm((s) => ({ ...s, nidOrDocument: url }));
      toast.success("Document uploaded");
    } catch (err) {
      toast.error((err as Error).message);
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim()) return toast.error("Enter your business name");
    if (form.businessDescription.trim().length < 20)
      return toast.error("Describe your business in at least 20 characters");
    if (!form.phone.trim()) return toast.error("Enter a contact phone number");
    if (!form.address.trim()) return toast.error("Enter your address");

    setSubmitting(true);
    try {
      const app = await api<SellerApplication>("/api/seller/applications", {
        method: "POST",
        body: form,
      });
      setExisting(app);
      await refresh();
      toast.success("Application submitted — an admin will review it shortly", { duration: 5000 });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ------------------------------ guard states ----------------------------- */

  if (isLoading || checking) {
    return (
      <div className="container-x py-14">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="skeleton h-10 w-72 rounded-xl" />
          <div className="skeleton h-64 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <LogIn size={26} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-ink-950">
            Sign in to become a seller
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            You need an account first. Register as a seller and you&apos;ll land right back on this
            application.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/register?callback=/become-seller" className="btn-primary">
              Register as seller <ArrowRight size={16} />
            </Link>
            <Link href="/login?callback=/become-seller" className="btn-ghost">
              I have an account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user.role === "admin") {
    return (
      <div className="container-x py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
          <h1 className="font-display text-xl font-extrabold text-ink-950">
            You&apos;re already an administrator
          </h1>
          <p className="mt-2 text-sm text-ink-500">Admins review seller applications instead.</p>
          <Link href="/dashboard/admin/sellers" className="btn-primary mt-5">
            Review applications
          </Link>
        </div>
      </div>
    );
  }

  /* --------------------------- application states -------------------------- */

  if (existing && existing.status === "pending") {
    return (
      <div className="container-x py-14">
        <div className="mx-auto max-w-2xl rounded-3xl border border-ink-100 bg-white p-8 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Seller application
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink-950">
                Under review
              </h1>
            </div>
            <StatusBadge status="pending" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            Thanks <strong>{user.name}</strong> — your application for{" "}
            <strong>{existing.businessName}</strong> was received on{" "}
            {formatDate(existing.createdAt)}. An admin usually responds within 24–48 hours and
            you&apos;ll get a notification.
          </p>
          <div className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-4 text-sm text-brand-900">
            While you wait you can browse the marketplace and place orders as a buyer.
          </div>
          <div className="mt-6 flex gap-3">
            <Link href="/browse" className="btn-primary">
              Browse listings
            </Link>
            <Link href="/dashboard/user" className="btn-ghost">
              My dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (existing && existing.status === "approved") {
    return (
      <div className="container-x py-14">
        <div className="mx-auto max-w-2xl rounded-3xl border border-brand-200 bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
            <BadgeCheck size={28} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-ink-950">
            You&apos;re an approved seller! 🎉
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Your business <strong>{existing.businessName}</strong> is verified. Start publishing
            listings from your seller dashboard.
          </p>
          <button onClick={() => router.push("/dashboard/seller")} className="btn-primary mt-6">
            Open seller dashboard <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (existing && existing.status === "rejected") {
    return (
      <div className="container-x py-14">
        <div className="mx-auto max-w-2xl rounded-3xl border border-ink-100 bg-white p-8 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Application outcome
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink-950">
                Not approved this time
              </h1>
            </div>
            <StatusBadge status="rejected" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            {existing.reviewNote ? (
              <>
                Reviewer note: <strong>{existing.reviewNote}</strong>
              </>
            ) : (
              "The reviewer asked for more information about your business."
            )}
          </p>
          <p className="mt-3 text-sm text-ink-500">
            You can update your details and submit a new application below.
          </p>
          <button
            onClick={() => setExisting(null)}
            className="btn-primary mt-5"
          >
            Edit & resubmit
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------- form ---------------------------------- */

  return (
    <div className="container-x py-10 sm:py-14">
      <SectionHeading
        eyebrow="Seller application"
        title="Become a Bechedaw seller"
        description="Tell us about your business — an admin reviews every application before seller tools unlock."
        action={
          user.role === "seller" && user.sellerStatus === "pending" ? (
            <span className="chip bg-amber-100 text-amber-800">Account pending approval</span>
          ) : null
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={submit} className="card space-y-5 p-6 sm:p-7">
          <div>
            <label className="label" htmlFor="b-name">Business / shop name *</label>
            <input
              id="b-name"
              className="input"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="e.g. Rahman Electronics"
            />
          </div>

          <div>
            <label className="label" htmlFor="b-desc">
              What do you sell? * <span className="normal-case text-ink-400">(min. 20 characters)</span>
            </label>
            <textarea
              id="b-desc"
              rows={4}
              className="input resize-y"
              value={form.businessDescription}
              onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
              placeholder="Describe your products, typical condition and why buyers should trust you…"
            />
            <p className="mt-1.5 text-[11px] text-ink-400">
              {form.businessDescription.trim().length}/20 characters
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="b-phone">Contact phone *</label>
              <input
                id="b-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="label" htmlFor="b-address">Address *</label>
              <input
                id="b-address"
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Road, area, city"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="b-doc">NID / trade licence (optional)</label>
            <div className="flex items-center gap-3">
              <label
                htmlFor="b-doc"
                className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink-300 bg-ink-50 px-4 text-sm font-semibold text-ink-600 transition hover:border-brand-500 hover:text-brand-700"
              >
                <Upload size={15} />
                {uploading ? "Uploading…" : file ? "Replace file" : "Choose file"}
              </label>
              <input
                id="b-doc"
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
              {file && (
                <span className="flex min-w-0 items-center gap-2 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800">
                  <FileCheck size={13} />
                  <span className="max-w-48 truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setForm((s) => ({ ...s, nidOrDocument: "" }));
                    }}
                    aria-label="Remove file"
                    className="text-ink-400 hover:text-rose-600"
                  >
                    <X size={13} />
                  </button>
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-ink-400">Image or PDF, max 4 MB.</p>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-ink-50 px-4 py-3 text-xs leading-relaxed text-ink-600">
            <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-brand-700" />
            I confirm that the information above is accurate and that I will list only items I
            legitimately own. False information leads to permanent rejection.
          </label>

          <button type="submit" disabled={submitting} className="btn-accent h-12 w-full text-base">
            {submitting ? "Submitting application…" : <>Submit application <ArrowRight size={17} /></>}
          </button>
        </form>

        <aside className="space-y-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <b.icon size={18} />
              </span>
              <h3 className="mt-3 font-display text-sm font-bold text-ink-950">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{b.text}</p>
            </div>
          ))}
          <div className="rounded-2xl border border-ink-100 bg-ink-50 p-5 text-xs leading-relaxed text-ink-600">
            <p className="mb-2 font-bold uppercase tracking-wide text-ink-800">What happens next?</p>
            <ol className="space-y-1.5">
              <li>1. An admin reviews your application.</li>
              <li>2. You&apos;re notified of the decision.</li>
              <li>3. Approved sellers unlock listing tools.</li>
              <li>4. Each listing still needs approval.</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
