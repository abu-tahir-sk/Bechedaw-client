import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  Handshake,
  HeartHandshake,
  Leaf,
  Recycle,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn why Bechedaw.com was built, how moderation works, and the values behind Bangladesh's community re-use marketplace.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust over speed",
    text: "Every seller is vetted and every listing is moderated by a human admin before it goes live — even if that adds a few hours.",
  },
  {
    icon: Recycle,
    title: "Reuse over waste",
    text: "A working phone in a drawer emits nothing. Extending the life of goods is the cheapest climate action there is.",
  },
  {
    icon: HeartHandshake,
    title: "Community over commission",
    text: "Low, transparent fees and honest reviews keep value with the people actually trading.",
  },
  {
    icon: Eye,
    title: "Transparency over guesswork",
    text: "Prices, conditions, seller histories and payment states are always visible — no hidden surprises at checkout.",
  },
];

const TIMELINE = [
  {
    year: "2024",
    title: "The problem",
    text: "Buy-and-sell groups on social media were drowning in scams, ghost listings and haggling with strangers.",
  },
  {
    year: "2025",
    title: "Bechedaw.com takes shape",
    text: "A role-based marketplace is designed: buyers, sellers and admins, with moderation baked into every flow.",
  },
  {
    year: "2026",
    title: "Launch",
    text: "Bechedaw.com opens with verified sellers, admin-approved listings, protected payments and an AI shopping assistant.",
  },
];

const STATS = [
  { value: "3", label: "Defined roles", icon: Users },
  { value: "8", label: "Data collections", icon: Target },
  { value: "100%", label: "Listings moderated", icon: BadgeCheck },
  { value: "0", label: "Tolerance for scams", icon: Handshake },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0 opacity-25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/about.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/40" />
        </div>
        <div className="container-x relative py-16 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-300">About Bechedaw.com</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            A calmer, safer way for communities to buy and sell
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-300">
            Bechedaw.com is a full-stack community marketplace for pre-owned goods. It replaces
            chaotic social-media groups with verified accounts, moderated listings, server-verified
            payments and reviews you can actually trust.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/browse" className="btn-accent h-11 px-5">
              Browse listings <ArrowRight size={16} />
            </Link>
            <Link
              href="/become-seller"
              className="btn h-11 border border-white/25 bg-white/10 px-5 text-white hover:bg-white/20"
            >
              Become a seller
            </Link>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-ink-100 bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <s.icon size={19} />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold text-ink-950">{s.value}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="container-x py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Our mission"
              title="Make second-hand the first choice"
              description="We started because the informal market already works — it just lacks trust."
            />
            <div className="space-y-4 text-sm leading-relaxed text-ink-600 sm:text-base">
              <p>
                Millions of perfectly good items change hands every month through Facebook groups and
                word of mouth. The friction isn&apos;t demand — it&apos;s risk: fake sellers, edited
                photos, payments sent to strangers, and no record of who said what.
              </p>
              <p>
                Bechedaw.com keeps the community feel and adds structure. Sellers register through an
                application that an admin reviews. Listings are approved before publication.
                Payments run through an integrated gateway and are verified on the server. Reviews
                are only possible after a delivered order — one per order, no gaming the system.
              </p>
              <p className="rounded-xl border-l-4 border-brand-600 bg-brand-50 px-4 py-3 text-brand-900">
                The goal is simple: when you buy on Bechedaw.com, you know exactly what you&apos;re
                getting, who you&apos;re buying from, and that your money is protected.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Leaf, title: "Less e-waste", text: "Every extended product life keeps usable goods out of landfills." },
              { icon: BadgeCheck, title: "Human moderation", text: "Real admins review sellers and listings — not just algorithms." },
              { icon: Handshake, title: "Fair dealing", text: "Order timelines and statuses leave a clear trail for both sides." },
              { icon: Users, title: "Local first", text: "Location-based listings keep trades close to home and easy to collect." },
            ].map((b) => (
              <div key={b.title} className="card p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ember-50 text-ember-600">
                  <b.icon size={18} />
                </span>
                <h3 className="mt-3 font-display text-sm font-bold text-ink-950">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-14 sm:py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow="What we stand for"
            title="Four values that shape every feature"
            description="If a feature doesn't serve these, it doesn't ship."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl border border-ink-100 bg-paper p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white">
                  <v.icon size={19} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink-950">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading eyebrow="Our story" title="How we got here" />
        <ol className="relative ml-3 space-y-8 border-l-2 border-ink-100 pl-7">
          {TIMELINE.map((t) => (
            <li key={t.year} className="relative">
              <span className="absolute -left-[3.35rem] top-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-brand-600 bg-white font-display text-xs font-extrabold text-brand-700">
                {t.year.slice(-2)}
              </span>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">{t.year}</p>
              <h3 className="mt-1 font-display text-lg font-bold text-ink-950">{t.title}</h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-500">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Terms / privacy anchors (footer links) */}
      <section className="border-t border-ink-100 bg-white py-14">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div id="terms" className="scroll-mt-24">
            <h2 className="font-display text-xl font-extrabold text-ink-950">Terms &amp; Conditions</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-600">
              <li>• Sellers must provide accurate business details; providing false information leads to rejection or a ban.</li>
              <li>• Listings must describe the real condition of the item — moderation may reject misleading listings.</li>
              <li>• Payments are processed through the integrated gateway; off-platform payments are not protected.</li>
              <li>• Reviews may only be written by the buyer of a delivered order, once per order.</li>
              <li>• Admins may suspend accounts that abuse the platform, with the reason recorded.</li>
            </ul>
          </div>
          <div id="privacy" className="scroll-mt-24">
            <h2 className="font-display text-xl font-extrabold text-ink-950">Privacy Policy</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-600">
              <li>• We store your name, email, role and optional profile details to operate your account.</li>
              <li>• Addresses are only shared with the seller of an order you place, to fulfil delivery.</li>
              <li>• Payment card data never touches our servers — it is handled by the payment provider.</li>
              <li>• API keys and secrets stay server-side in environment variables and are never shipped to the browser.</li>
              <li>• You can request deletion of your account data by contacting support.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-12">
        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-gradient-to-br from-brand-800 to-brand-900 px-6 py-10 text-center sm:flex-row sm:px-10 sm:text-left">
          <div>
            <Logo dark size={38} />
            <h2 className="mt-4 font-display text-xl font-extrabold text-white sm:text-2xl">
              Ready to give your things a second home?
            </h2>
            <p className="mt-1.5 text-sm text-brand-100/80">
              Join the community as a buyer today — or apply to sell in under two minutes.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn-accent h-11 px-5">
              Create account <ArrowRight size={16} />
            </Link>
            <Link
              href="/contact"
              className="btn h-11 border border-white/30 bg-white/10 px-5 text-white hover:bg-white/20"
            >
              Talk to us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
