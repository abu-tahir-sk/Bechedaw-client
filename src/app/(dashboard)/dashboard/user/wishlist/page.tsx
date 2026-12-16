"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Panel, DashboardSkeleton, ErrorState } from "@/components/dashboard/parts";
import { EmptyState } from "@/components/ui";
import { ListingCard } from "@/components/listing-card";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";

export default function WishlistPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api<Listing[]>("/api/users/wishlist")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <Panel
      title="My wishlist"
      description={`${items.length} saved listing${items.length === 1 ? "" : "s"}`}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Heart size={24} />}
          title="Nothing saved yet"
          description="Tap the heart on any listing to keep it here for later."
          action={
            <Link href="/browse" className="btn-primary">
              Browse listings
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => (
            <ListingCard
              key={l._id}
              listing={l}
              saved
              onToggleSaved={(id) => setItems((prev) => prev.filter((x) => x._id !== id))}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}
