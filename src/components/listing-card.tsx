"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Eye, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import type { Listing } from "@/lib/types";
import { ConditionBadge } from "./ui";
import { api } from "@/lib/api";
import { cn, formatBDT } from "@/lib/utils";
import { useAuth } from "@/lib/session";

type Props = {
  listing: Listing;
  saved?: boolean;
  onToggleSaved?: (id: string, saved: boolean) => void;
  priority?: boolean;
};

export function ListingCard({ listing, saved, onToggleSaved, priority }: Props) {
  const { user } = useAuth();
  const [hover, setHover] = useState(false);
  const category =
    typeof listing.categoryId === "object" && listing.categoryId
      ? (listing.categoryId as any).name
      : null;

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Sign in to save listings to your wishlist");
      return;
    }
    try {
      const res = await api<{ saved: boolean }>(`/api/users/wishlist/${listing._id}`, {
        method: "POST",
      });
      onToggleSaved?.(listing._id, res.saved);
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const image = listing.images?.[0];

  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card-hover"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Equal-height image area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            loading={priority ? "eager" : "lazy"}
            className={cn(
              "h-full w-full object-cover transition duration-500",
              hover ? "scale-105" : "scale-100"
            )}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-400">No image</div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <ConditionBadge condition={listing.condition} className="shadow-sm" />
          {listing.isFeatured && (
            <span className="chip bg-ember-500 text-white shadow-sm">Featured</span>
          )}
          {listing.status === "sold" && (
            <span className="chip bg-ink-950 text-white shadow-sm">Sold</span>
          )}
        </div>

        <button
          onClick={toggleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition",
            saved ? "bg-ember-500 text-white" : "bg-white/90 text-ink-500 hover:bg-white hover:text-ember-500"
          )}
        >
          <Heart size={16} className={saved ? "fill-white" : ""} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {category && (
          <span className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
            {category}
          </span>
        )}
        <h3 className="line-clamp-2 min-h-[2.5rem] font-display text-[15px] font-bold leading-snug text-ink-950 transition group-hover:text-brand-800">
          {listing.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-500">
          {listing.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-ink-50 pt-3">
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ember-600">
              {formatBDT(listing.price)}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-400">
              <span className="inline-flex items-center gap-1">
                <MapPin size={11} /> {listing.location}
              </span>
              <span>·</span>
              <span>{listing.views ?? 0} views</span>
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
              hover ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-800"
            )}
          >
            <Eye size={12} /> View Details
          </span>
        </div>
      </div>
    </Link>
  );
}
