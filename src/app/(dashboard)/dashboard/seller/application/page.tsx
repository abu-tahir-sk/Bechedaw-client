"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock, FileCheck, ShieldCheck } from "lucide-react";
import { Panel, DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import type { SellerApplication } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STEPS = [
  { title: "Application submitted", text: "Your business details are queued for review." },
  { title: "Admin review", text: "An admin checks the details and your uploaded document." },
  { title: "Decision", text: "You get a notification — approve and selling tools unlock." },
  { title: "List & sell", text: "Publish listings; each one is still moderated before going live." },
];

export default function SellerApplicationPage() {
  const { user, refresh } = useAuth();
  const [app, setApp] = useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<SellerApplication | null>("/api/seller/applications/me")
      .then(setApp)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} />;

  const approved = user?.sellerStatus === "approved";

  return (
    <div className="space-y-5">
      {/* Current state */}
      <Panel
        title="Application status"
        description="Your request to sell on Bechedaw.com"
        action={
          app ? (
            <StatusBadge status={app.status} />
          ) : (
            <span className="chip bg-ink-100 text-ink-600">Not submitted</span>
          )
        }
      >
        {approved ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5">
            <div>
              <p className="font-display text-lg font-extrabold text-brand-900">
                Approved seller 🎉
              </p>
              <p className="mt-1 text-sm text-brand-800/80">
                {user?.businessName ? `${user.businessName} is verified.` : "Your account is verified."}{" "}
                You can publish listings and receive orders.
              </p>
            </div>
            <Link href="/dashboard/seller/listings/new" className="btn-primary">
              Create a listing <ArrowRight size={16} />
            </Link>
          </div>
        ) : app ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <dl className="space-y-2.5 text-sm">
              <Row label="Business name" value={app.businessName} />
              <Row label="Phone" value={app.phone} />
              <Row label="Address" value={app.address} />
              <Row label="Submitted" value={formatDate(app.createdAt)} />
            </dl>
            <div className="space-y-2.5 text-sm">
              <div>
                <p className="label mb-1">Description</p>
                <p className="rounded-xl bg-ink-50 p-3 text-xs leading-relaxed text-ink-600">
                  {app.businessDescription}
                </p>
              </div>
              {app.reviewNote && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  Reviewer note: {app.reviewNote}
                </div>
              )}
              {app.reviewedAt && (
                <p className="text-[11px] text-ink-400">
                  Reviewed {formatDate(app.reviewedAt)}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-ink-200 bg-ink-50/60 p-5">
            <div>
              <p className="font-semibold text-ink-900">You haven&apos;t applied yet</p>
              <p className="mt-1 text-sm text-ink-500">
                Submit a short application to unlock listing tools.
              </p>
            </div>
            <Link href="/become-seller" className="btn-accent">
              Apply now <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </Panel>

      {/* Process */}
      <Panel title="How approval works" description="Every application is reviewed by a human admin">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-ink-100 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 font-display text-sm font-extrabold text-white">
                {i + 1}
              </span>
              <p className="mt-3 font-display text-sm font-bold text-ink-950">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">{s.text}</p>
            </li>
          ))}
        </ol>
      </Panel>

      {/* Rules */}
      <Panel title="Seller rules">
        <ul className="space-y-2.5 text-sm text-ink-600">
          <li className="flex gap-2.5">
            <FileCheck size={15} className="mt-0.5 shrink-0 text-brand-600" />
            Provide accurate business information — false details lead to rejection or a ban.
          </li>
          <li className="flex gap-2.5">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand-600" />
            Every listing you publish is reviewed by an admin before buyers can see it.
          </li>
          <li className="flex gap-2.5">
            <Clock size={15} className="mt-0.5 shrink-0 text-brand-600" />
            Ship promptly after a paid order — fulfilment speed affects your dashboard metrics.
          </li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/become-seller" className="btn-ghost">
            Edit application
          </Link>
          <Link href="/about#terms" className="btn-ghost">
            Read the terms
          </Link>
        </div>
      </Panel>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ink-50 pb-2">
      <dt className="text-ink-400">{label}</dt>
      <dd className="text-right font-semibold text-ink-900">{value || "—"}</dd>
    </div>
  );
}
