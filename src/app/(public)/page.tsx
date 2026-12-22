"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Armchair,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Bot,
  Car,
  ChevronRight,
  Dumbbell,
  Handshake,
  Laptop,
  PackageCheck,
  Receipt,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  Tv,
  UserPlus,
  Wallet,
  MessageSquareHeart,
} from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { EmptyState, GridSkeleton, SectionHeading, Stars } from "@/components/ui";
import { api } from "@/lib/api";
import type { Category, Listing, Review } from "@/lib/types";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    text: "Register as a buyer or a seller — seller accounts are verified by our admins.",
  },
  {
    icon: Tag,
    title: "List or browse",
    text: "Sellers publish moderated listings, buyers search by price, place and condition.",
  },
  {
    icon: Wallet,
    title: "Pay securely",
    text: "Complete the transaction through the integrated payment gateway — no cash risks.",
  },
  {
    icon: MessageSquareHeart,
    title: "Receive & review",
    text: "Confirm delivery and leave a rating that builds the seller's trust score.",
  },
];

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    text: "Every seller is reviewed and approved by an admin before they can list anything.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    text: "Each listing passes admin approval, so what you see is real and accurate.",
  },
  {
    icon: Wallet,
    title: "Secure Payments",
    text: "Online payment with server-side verification and duplicate-payment protection.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    text: "One review per delivered order — honest feedback you can actually trust.",
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    text: "Describe what you need in plain language and let Bechedaw Assistant find it.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

function categoryIcon(nameOrSlug?: string) {
  const key = (nameOrSlug ?? "").toLowerCase();
  if (key.includes("electr") || key.includes("phone") || key.includes("mobile")) return Smartphone;
  if (key.includes("laptop") || key.includes("comput")) return Laptop;
  if (key.includes("furnit") || key.includes("home")) return Armchair;
  if (key.includes("vehic") || key.includes("car") || key.includes("bike")) return Car;
  if (key.includes("book") || key.includes("edu")) return BookOpen;
  if (key.includes("fashion") || key.includes("cloth")) return Shirt;
  if (key.includes("applian") || key.includes("tv")) return Tv;
  if (key.includes("sport") || key.includes("fit")) return Dumbbell;
  return Tag;
}

export default function HomePage() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState("");
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [stats, setStats] = useState<{ listings: number; users: number; sellers: number; revenue: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [f, c, t, s] = await Promise.all([
        api<Listing[]>("/api/listings/featured", { auth: false }),
        api<Category[]>("/api/categories", { auth: false }),
        api<any[]>("/api/reviews/public", { auth: false }),
        api<any>("/api/stats/home", { auth: false }),
      ]);
      setFeatured(f);
      setCategories(c);
      setTestimonials(t);
      setStats(s);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      {/* ============================= HERO ============================= */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero.jpg"
            alt="Neighbours exchanging pre-owned goods"
            className="h-full w-full object-cover object-right opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
        </div>

        <div className="container-x relative py-20 sm:py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/40 bg-brand-900/60 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-300 backdrop-blur">
              <Sparkles size={13} /> Bangladesh&apos;s trusted re-use marketplace
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Give pre-owned goods
              <span className="block text-brand-300">a second home.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
              Bechedaw.com replaces chaotic buy-and-sell groups with a verified, searchable and
              secure community marketplace — moderated listings, trusted sellers and protected
              payments.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/browse${heroQuery.trim() ? `?q=${encodeURIComponent(heroQuery.trim())}` : ""}`);
              }}
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300"
                />
                <input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search phones, laptops, furniture, bikes…"
                  aria-label="Quick search marketplace"
                  className="h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm text-white placeholder:text-ink-300 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary h-11 shrink-0 px-5">
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/become-seller" className="btn-accent h-12 px-6 text-base">
                Start Selling <ArrowRight size={17} />
              </Link>
              <Link
                href="/browse"
                className="btn h-12 border border-white/25 bg-white/10 px-6 text-base text-white backdrop-blur hover:bg-white/20"
              >
                Explore Listings <ChevronRight size={17} />
              </Link>
            </div>

            {stats && (
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {[
                  { value: stats.listings, label: "Live listings" },
                  { value: stats.sellers, label: "Verified sellers" },
                  { value: stats.users, label: "Community members" },
                ].map((s) => (
                  <div key={s.label}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {s.value.toLocaleString()}
                    </dd>
                    <dd className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                      {s.label}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </div>
      </section>

      {/* ========================= POPULAR CATEGORIES ==================== */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading
          eyebrow="Browse by category"
          title="Popular categories"
          description="Jump straight to the aisle you care about — every category is stocked by verified community sellers."
          action={
            <Link href="/categories" className="btn-ghost">
              All categories <ArrowRight size={15} />
            </Link>
          }
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {(loading ? Array.from({ length: 8 }) : categories).map((c: any, i) => {
            const CatIcon = categoryIcon(c?.slug || c?.name);
            return (
            <motion.div
              key={c?._id ?? i}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={fadeUp}
            >
              {loading ? (
                <div className="skeleton h-28 w-full rounded-2xl" />
              ) : (
                <Link
                  href={`/category/${c.slug}`}
                  className="group flex h-28 flex-col justify-between overflow-hidden rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-card-hover"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                      <CatIcon size={18} />
                    </span>
                    <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-bold text-ink-500">
                      {c.listingCount ?? 0} items
                    </span>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-ink-950">{c.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-400">{c.description}</p>
                  </div>
                </Link>
              )}
            </motion.div>
            );
          })}
        </div>
      </section>

      {/* ========================= FEATURED LISTINGS ===================== */}
      <section className="bg-white py-14 sm:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow="Hand-picked by admins"
            title="Featured listings"
            description="Fresh, approved listings promoted for extra visibility — updated live from the marketplace."
            action={
              <Link href="/browse?featured=true" className="btn-ghost">
                View all listings <ArrowRight size={15} />
              </Link>
            }
          />

          {error && <p className="mb-4 text-sm text-rose-600">{error}</p>}

          {loading ? (
            <GridSkeleton count={8} />
          ) : featured.length === 0 ? (
            <EmptyState
              icon={<PackageCheck size={26} />}
              title="No featured listings yet"
              description="Sellers can promote a listing to feature it here. Check back soon or browse everything."
              action={
                <Link href="/browse" className="btn-primary">
                  Browse all listings
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featured.map((l, i) => (
                <motion.div
                  key={l._id}
                  custom={i}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  variants={fadeUp}
                >
                  <ListingCard listing={l} priority={i < 4} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================== HOW IT WORKS ========================= */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading
          eyebrow="Four simple steps"
          title="How Bechedaw.com works"
          description="From signing up to leaving a review — the whole journey is tracked, verified and protected."
        />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={fadeUp}
              className="relative rounded-2xl border border-ink-100 bg-white p-5 shadow-card"
            >
              <span className="absolute right-4 top-3 font-display text-5xl font-extrabold text-ink-100">
                {i + 1}
              </span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white">
                <s.icon size={20} />
              </span>
              <h3 className="relative mt-4 font-display text-base font-bold text-ink-950">{s.title}</h3>
              <p className="relative mt-1.5 text-sm leading-relaxed text-ink-500">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* ============================ WHY US ============================ */}
      <section className="bg-brand-950 py-14 text-white sm:py-16">
        <div className="container-x">
          <div className="mb-9 max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-300">
              Why choose Bechedaw.com
            </p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Built for trust, not for chaos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-100/80 sm:text-base">
              Every feature exists to solve a real problem of informal buy-and-sell groups.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <motion.div
                key={b.title}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition hover:border-brand-400/50 hover:bg-white/[0.07]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/20 text-brand-200">
                  <b.icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-100/70">{b.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== TESTIMONIALS ======================== */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading
          eyebrow="From the community"
          title="What buyers and sellers say"
          description="Real reviews left after delivered orders — the same reviews that power seller trust scores."
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-48 rounded-2xl" />
            ))}
          </div>
        ) : testimonials.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Reviews appear once buyers complete and review their first orders."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 6).map((t, i) => (
              <motion.figure
                key={t._id}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-card"
              >
                <Stars value={t.rating} />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-600">
                  &ldquo;{t.comment}&rdquo;
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-ink-50 pt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      (t.reviewer as any)?.image ||
                      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                        (t.reviewer as any)?.name ?? "User"
                      )}&backgroundColor=0e7c66,ff8b3d`
                    }
                    alt={(t.reviewer as any)?.name ?? "Reviewer"}
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink-900">
                      {(t.reviewer as any)?.name ?? "Anonymous"}
                    </p>
                    <p className="text-[11px] text-ink-400">
                      Reviewing {t.seller?.businessName || t.seller?.name || "a seller"}
                    </p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </section>

      {/* ============================== CTA ============================ */}
      <section className="container-x pb-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 px-6 py-12 text-center shadow-[0_40px_80px_-50px_rgba(14,113,89,1)] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-ember-400/20 blur-3xl" />

          <Handshake className="mx-auto text-brand-200" size={34} />
          <h2 className="relative mt-4 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your unused things are someone&apos;s best find
          </h2>
          <p className="relative mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-brand-100/85 sm:text-base">
            Apply once, get verified by our team, and start selling to a community that values
            reuse over waste.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/become-seller" className="btn-accent h-12 px-6 text-base">
              Become a Seller <ArrowRight size={17} />
            </Link>
            <Link
              href="/browse"
              className="btn h-12 border border-white/30 bg-white/10 px-6 text-base text-white hover:bg-white/20"
            >
              Explore Listings
            </Link>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="container-x py-8">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-brand-600" /> Admin-verified sellers
          </span>
          <span className="flex items-center gap-1.5">
            <Receipt size={14} className="text-brand-600" /> Server-side payment checks
          </span>
          <span className="flex items-center gap-1.5">
            <Search size={14} className="text-brand-600" /> Real search & filters
          </span>
          <span className="flex items-center gap-1.5">
            <Handshake size={14} className="text-brand-600" /> Reviewed after delivery
          </span>
        </div>
      </section>
    </>
  );
}
