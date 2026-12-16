"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, MapPin, ShieldCheck, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/session";
import type { Listing } from "@/lib/types";
import { ConditionBadge, ErrorState } from "@/components/ui";
import { formatBDT } from "@/lib/utils";

/**
 * /checkout/[listingId] — creates the order from the shipping form, then
 * hands off to the payment gateway (Stripe hosted page or simulated gateway).
 */
export default function CheckoutPage(props: PageProps<"/checkout/[listingId]">) {
  /* `params` is request-time data: stream the flow behind a Suspense boundary
     so the route can still prerender its static shell (Next 16 cache components). */
  return (
    <Suspense
      fallback={
        <div className="container-x py-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="skeleton h-96 rounded-3xl" />
            <div className="skeleton h-96 rounded-3xl" />
          </div>
        </div>
      }
    >
      <CheckoutFlow params={props.params} />
    </Suspense>
  );
}

function CheckoutFlow({ params }: { params: PageProps<"/checkout/[listingId]">["params"] }) {
  const { listingId } = use(params);
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    postalCode: "",
    note: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, fullName: f.fullName || user.name || "", phone: f.phone || user.phone || "", city: f.city || user.address || "" }));
  }, [user]);

  useEffect(() => {
    setLoading(true);
    api<Listing>(`/api/listings/${listingId}`, { auth: false })
      .then(setListing)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [listingId]);

  const startPayment = async (orderId: string) => {
    const res = await api<{ mode: "stripe" | "mock"; url: string }>("/api/payments/checkout", {
      method: "POST",
      body: { orderId },
    });
    router.push(res.url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || form.fullName.trim().length < 2)
      return toast.error("Enter the recipient's full name");
    if (form.phone.trim().length < 6) return toast.error("Enter a valid phone number");
    if (form.line1.trim().length < 3) return toast.error("Enter your address");
    if (!form.city.trim()) return toast.error("Enter your city");

    setSubmitting(true);
    try {
      const order: any = await api("/api/users/orders", {
        method: "POST",
        body: { listingId, ...form },
      });
      toast.success("Order created — taking you to payment");
      await startPayment(order._id);
    } catch (err) {
      const apiErr = err as ApiError;
      const existing = (apiErr.details as { orderId?: string })?.orderId;
      if (existing) {
        toast("You already have an open order for this item — resuming payment.", { icon: "ℹ️" });
        await startPayment(existing);
        return;
      }
      toast.error(apiErr.message);
      setSubmitting(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="container-x py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="skeleton h-96 rounded-3xl" />
          <div className="skeleton h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-ink-100 bg-white p-8 shadow-card">
          <Lock size={26} className="mx-auto text-brand-700" />
          <h1 className="mt-4 font-display text-xl font-extrabold text-ink-950">Sign in to checkout</h1>
          <p className="mt-2 text-sm text-ink-500">
            You need an account to place an order and track payment.
          </p>
          <Link
            href={`/login?callback=/checkout/${listingId}`}
            className="btn-primary mt-5 inline-flex"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container-x py-14">
        <ErrorState message={error || "Listing not found"} />
      </div>
    );
  }

  const seller: any = listing.seller;

  return (
    <div className="container-x py-8 sm:py-10">
      <Link
        href={`/listings/${listingId}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
      >
        <ArrowLeft size={15} /> Back to listing
      </Link>

      <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
        Checkout
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        Step 1 of 2 — confirm delivery details. Payment happens on the next step.
      </p>

      <form onSubmit={submit} className="mt-7 grid gap-6 lg:grid-cols-[1fr_23rem]">
        {/* Shipping form */}
        <div className="card space-y-4 p-6 sm:p-7">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink-950">
            <MapPin size={17} className="text-brand-700" /> Shipping details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-name">Recipient name *</label>
              <input
                id="co-name"
                className="input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Who should receive it?"
                autoComplete="name"
              />
            </div>
            <div>
              <label className="label" htmlFor="co-phone">Phone number *</label>
              <input
                id="co-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="co-line1">Address line *</label>
            <input
              id="co-line1"
              className="input"
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
              placeholder="House, road, area"
              autoComplete="street-address"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-city">City *</label>
              <input
                id="co-city"
                className="input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Dhaka"
                autoComplete="address-level2"
              />
            </div>
            <div>
              <label className="label" htmlFor="co-postal">Postal code</label>
              <input
                id="co-postal"
                className="input"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                placeholder="1213"
                autoComplete="postal-code"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="co-note">Delivery note (optional)</label>
            <textarea
              id="co-note"
              rows={3}
              className="input resize-y"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Landmark, best time to call…"
              maxLength={300}
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-900">
            <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-brand-700" />
            I confirm the delivery details are correct and I agree to Bechedaw&apos;s terms —
            payment is verified server-side and never charged twice.
          </label>

          <button type="submit" disabled={submitting} className="btn-accent h-12 w-full text-base">
            {submitting ? "Creating order…" : <>Continue to payment <ShieldCheck size={17} /></>}
          </button>
        </div>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="font-display text-base font-bold text-ink-950">Order summary</h2>

            <div className="mt-4 flex gap-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                {listing.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-bold text-ink-900">{listing.title}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <ConditionBadge condition={listing.condition} />
                </div>
                <p className="mt-1.5 text-xs text-ink-400">
                  Sold by {seller?.businessName || seller?.name || "verified seller"}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Item</dt>
                <dd className="font-semibold text-ink-900">{formatBDT(listing.price)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Delivery</dt>
                <dd className="font-semibold text-brand-700">Negotiated with seller</dd>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-2.5">
                <dt className="font-bold text-ink-900">Total due</dt>
                <dd className="font-display text-xl font-extrabold text-ember-600">
                  {formatBDT(listing.price)}
                </dd>
              </div>
            </dl>

            <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-[11px] leading-relaxed text-ink-500">
              <li className="flex gap-2">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-brand-600" />
                Amount is read from the database — the browser can&apos;t alter it.
              </li>
              <li className="flex gap-2">
                <ShoppingBag size={13} className="mt-0.5 shrink-0 text-brand-600" />
                One active order per listing; duplicate payments are rejected.
              </li>
            </ul>
          </div>
        </aside>
      </form>
    </div>
  );
}
