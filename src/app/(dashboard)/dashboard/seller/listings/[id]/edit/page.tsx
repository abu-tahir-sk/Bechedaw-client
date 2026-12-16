"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ListingForm } from "@/components/dashboard/listing-form";
import { DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";

export default function EditListingPage({ params }: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  const { id } = use(params);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Listing>(`/api/seller/listings/${id}`)
      .then(setListing)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <DashboardSkeleton />;
  if (error)
    return (
      <div className="space-y-4">
        <ErrorState message={error} />
        <Link href="/dashboard/seller/listings" className="btn-ghost">
          <ArrowLeft size={15} /> Back to listings
        </Link>
      </div>
    );

  return (
    <div className="max-w-4xl">
      <Link
        href="/dashboard/seller/listings"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
      >
        <ArrowLeft size={15} /> Back to listings
      </Link>
      <ListingForm listing={listing} />
    </div>
  );
}
