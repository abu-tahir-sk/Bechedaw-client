"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  Tag,
  Calendar,
  Store,
  BadgeCheck,
  MessageCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import type { ListingDetail } from "@/lib/types";
import { ConditionBadge, EmptyState, ErrorState, Stars, StatusBadge } from "@/components/ui";
import { ListingCard } from "@/components/listing-card";
import { ListingChatModal } from "@/components/listing-chat-modal";
import { useAuth } from "@/lib/session";
import { avatarUrl, cn, formatDate, formatBDT, timeAgo } from "@/lib/utils";

export default function ListingDetailPage(props: PageProps<"/listings/[id]">) {
  /* `params` is request-time data — stream the detail view behind Suspense. */
  return (
    <Suspense
      fallback={
        <div className="container-x py-8">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="skeleton h-[28rem] rounded-3xl" />
            <div className="skeleton h-[28rem] rounded-3xl" />
          </div>
        </div>
      }
    >
      <ListingDetailView params={props.params} />
    </Suspense>
  );
}

function ListingDetailView({ params }: { params: PageProps<"/listings/[id]">["params"] }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(0);
  const [saved, setSaved] = useState(false);
  const [buying, setBuying] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<ListingDetail>(`/api/listings/${id}`, { auth: true });
      setListing(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!user || !listing) return;
    api<ListingDetail[]>("/api/users/wishlist")
      .then((w) => setSaved((w ?? []).some((l) => l._id === listing._id)))
      .catch(() => {});
  }, [user, listing]);

  const toggleWishlist = async () => {
    if (!user) return router.push(`/login?callback=/listings/${id}`);
    try {
      const res = await api<{ saved: boolean }>(`/api/users/wishlist/${id}`, { method: "POST" });
      setSaved(res.saved);
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const buyNow = async () => {
    if (!user) return router.push(`/login?callback=/listings/${id}`);
    if (user.role === "seller" && user.sellerStatus === "approved" && listing?.seller?.id === user.id) {
      toast.error("This is your own listing");
      return;
    }
    setBuying(true);
    try {
      router.push(`/checkout/${id}`);
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="skeleton aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-3">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-10 w-40" />
            <div className="skeleton h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x py-14">
        <ErrorState message={error} onRetry={load} />
        <div className="mt-4 text-center">
          <Link href="/browse" className="text-sm font-semibold text-brand-700 hover:underline">
            ← Back to browse
          </Link>
        </div>
      </div>
    );
  }

  if (!listing) return null;

  const category = typeof listing.categoryId === "object" ? listing.categoryId : null;
  const gallery = listing.images?.length ? listing.images : [""];
  const isOwner = user?.id === listing.seller?.id;

  return (
    <div className="container-x py-6 sm:py-8">
      <Link
        href="/browse"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
      >
        <ArrowLeft size={15} /> Back to listings
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* ------------------------------- Gallery ------------------------------ */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink-100 bg-ink-100">
            {gallery[active] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={gallery[active]}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute left-4 top-4 flex gap-2">
              <ConditionBadge condition={listing.condition} className="shadow-sm" />
              {listing.isFeatured && <span className="chip bg-ember-500 text-white shadow-sm">Featured</span>}
              <StatusBadge status={listing.status} className="shadow-sm" />
            </div>
            <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg bg-ink-950/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              <Eye size={12} /> {listing.views} views
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2.5">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={cn(
                    "aspect-square overflow-hidden rounded-xl border-2 transition",
                    i === active ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  {src && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="card mt-6 p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-ink-950">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-600">
              {listing.description}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink-100 pt-5 text-sm sm:grid-cols-4">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <Tag size={12} /> Category
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">
                  {category ? <Link href={`/category/${category.slug}`} className="hover:text-brand-700">{category.name}</Link> : "—"}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <Calendar size={12} /> Listed
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">{formatDate(listing.createdAt)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <MapPin size={12} /> Location
                </dt>
                <dd className="mt-1 font-semibold text-ink-800">{listing.location}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <Store size={12} /> Listing ID
                </dt>
                <dd className="mt-1 font-mono text-xs font-semibold text-ink-800">
                  #{listing._id.slice(-8).toUpperCase()}
                </dd>
              </div>
            </dl>
          </div>

          {/* Reviews */}
          <div className="card mt-6 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink-950">
                Reviews for {listing.seller?.name}
              </h2>
              <div className="flex items-center gap-2">
                <Stars value={listing.seller?.rating ?? 0} />
                <span className="text-sm font-semibold text-ink-600">
                  {(listing.seller?.rating ?? 0).toFixed(1)} ({listing.seller?.reviewCount ?? 0})
                </span>
              </div>
            </div>

            {listing.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-ink-400">
                No reviews yet — reviews appear after a delivered order.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {listing.reviews.map((r) => (
                  <li key={r._id} className="border-t border-ink-50 pt-4 first:border-0 first:pt-0">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          (r.reviewerId as any)?.image ||
                          avatarUrl((r.reviewerId as any)?.name ?? "Buyer")
                        }
                        alt=""
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-ink-900">
                          {(r.reviewerId as any)?.name ?? "Verified buyer"}
                        </p>
                        <p className="text-[11px] text-ink-400">{timeAgo(r.createdAt)}</p>
                      </div>
                      <Stars value={r.rating} size={13} />
                    </div>
                    {r.comment && (
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">{r.comment}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ------------------------------- Summary ----------------------------- */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                {category && (
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {category.name}
                  </span>
                )}
                <h1 className="mt-1 font-display text-xl font-extrabold leading-snug text-ink-950 sm:text-2xl">
                  {listing.title}
                </h1>
              </div>
              <button
                onClick={toggleWishlist}
                aria-label="Save to wishlist"
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition",
                  saved
                    ? "border-ember-500 bg-ember-500 text-white"
                    : "border-ink-200 text-ink-500 hover:border-ember-300 hover:text-ember-500"
                )}
              >
                <Heart size={17} className={saved ? "fill-white" : ""} />
              </button>
            </div>

            <p className="mt-4 font-display text-3xl font-extrabold text-ember-600">
              {formatBDT(listing.price)}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <ConditionBadge condition={listing.condition} />
              <span className="chip bg-ink-100 text-ink-600">
                <MapPin size={11} /> {listing.location}
              </span>
            </div>

            {/* Actions */}
            <div className="mt-5 space-y-2.5">
              {isOwner ? (
                <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
                  This is your own listing — you can&rsquo;t buy your own item.{" "}
                  <Link href="/dashboard/seller/listings" className="font-semibold underline">
                    Manage listings
                  </Link>
                </div>
              ) : listing.status === "approved" || listing.status === "active" ? (
                <button onClick={buyNow} disabled={buying} className="btn-accent h-12 w-full text-base">
                  {buying ? "Preparing checkout…" : "Buy Now"}
                </button>
              ) : listing.status === "pending" ? (
                <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  This listing is waiting for admin approval and cannot be purchased yet.
                </div>
              ) : listing.status === "sold" ? (
                <div className="rounded-xl bg-ink-100 px-4 py-3 text-sm font-medium text-ink-600">
                  This listing has already been sold.
                </div>
              ) : listing.status === "rejected" ? (
                <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  This listing was removed by moderation
                  {listing.rejectReason ? `: ${listing.rejectReason}` : "."}
                </div>
              ) : null}

              <button onClick={toggleWishlist} className="btn-ghost h-11 w-full">
                <Heart size={16} /> {saved ? "Saved to wishlist" : "Save for later"}
              </button>

              {!isOwner && listing.seller?.id && (
                <button
                  onClick={() => {
                    if (!user) return router.push(`/login?callback=/listings/${id}`);
                    setChatOpen(true);
                  }}
                  className="btn-ghost h-11 w-full border-brand-200 text-brand-800 hover:bg-brand-50"
                >
                  <MessageCircle size={16} /> Message Seller
                </button>
              )}
            </div>

            <ul className="mt-5 space-y-2 border-t border-ink-100 pt-5 text-xs text-ink-500">
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-brand-600" />
                Payment is processed securely and verified on the server.
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck size={14} className="mt-0.5 shrink-0 text-brand-600" />
                Admin-moderated listing — details checked before publication.
              </li>
            </ul>
          </div>

          {/* Seller card */}
          {listing.seller && (
            <div className="card mt-5 p-5">
              <p className="label">Meet the seller</p>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.seller.image || avatarUrl(listing.seller.name)}
                  alt={listing.seller.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-ink-950">
                    {listing.seller.businessName || listing.seller.name}
                  </p>
                  <p className="truncate text-xs text-ink-400">
                    {listing.seller.location || "Verified Bechedaw seller"}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Stars value={listing.seller.rating ?? 0} size={12} />
                    <span className="text-[11px] font-semibold text-ink-500">
                      {(listing.seller.rating ?? 0).toFixed(1)} · {listing.seller.reviewCount ?? 0} reviews
                    </span>
                  </div>
                </div>
              </div>
              {listing.seller.memberSince && (
                <p className="mt-3 border-t border-ink-50 pt-3 text-[11px] text-ink-400">
                  Member since {formatDate(listing.seller.memberSince)}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* More from this seller */}
      {listing.moreFromSeller.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-xl font-extrabold text-ink-950">
            More from this seller
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listing.moreFromSeller.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        </section>
      )}
      {chatOpen && listing.seller?.id && (
        <ListingChatModal
          listingId={listing._id}
          listingTitle={listing.title}
          sellerId={listing.seller.id}
          sellerName={listing.seller.businessName || listing.seller.name}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
