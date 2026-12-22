"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Logo } from "./logo";
import { SITE_YEAR } from "@/lib/utils";

/** The new X (formerly Twitter) mark - deliberately not the old bird. */
function XLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

/* Brand marks drawn inline — lucide dropped its brand icon set. */
function FacebookLogo({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.24 10.44 22v-7.02H7.9v-2.92h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.92h-2.34V22C18.34 21.24 22 17.08 22 12.06Z" />
    </svg>
  );
}

function InstagramLogo({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinLogo({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM2.9 9.75h4.16V21H2.9V9.75Zm6.77 0h3.99v1.54h.06c.56-1.06 1.93-2.18 3.97-2.18 4.25 0 5.03 2.8 5.03 6.43V21h-4.15v-4.86c0-1.16-.02-2.65-1.61-2.65-1.62 0-1.87 1.26-1.87 2.56V21H9.67V9.75Z" />
    </svg>
  );
}

function YoutubeLogo({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.5 6.9a3 3 0 0 0-2.1-2.13C19.55 4.27 12 4.27 12 4.27s-7.55 0-9.4.5A3 3 0 0 0 .5 6.9C0 8.77 0 12 0 12s0 3.23.5 5.1a3 3 0 0 0 2.1 2.13c1.85.5 9.4.5 9.4.5s7.55 0 9.4-.5a3 3 0 0 0 2.1-2.13C24 15.23 24 12 24 12s0-3.23-.5-5.1ZM9.6 15.6V8.4l6.27 3.6L9.6 15.6Z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { href: "/browse", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/dashboard/user/orders", label: "Track My Orders" },
];

const IMPORTANT_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/about#terms", label: "Terms & Conditions" },
  { href: "/about#privacy", label: "Privacy Policy" },
];

export function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Thanks for subscribing to Bechedaw weekly!");
    setEmail("");
  };

  return (
    <footer className="mt-16 bg-ink-950 text-ink-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="lg:col-span-1">
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
            Bechedaw.com is the community marketplace where neighbours buy and sell pre-owned goods
            safely — verified sellers, moderated listings and secure payments.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { href: "https://x.com", label: "X", icon: <XLogo /> },
              { href: "https://facebook.com", label: "Facebook", icon: <FacebookLogo /> },
              { href: "https://instagram.com", label: "Instagram", icon: <InstagramLogo /> },
              { href: "https://linkedin.com", label: "LinkedIn", icon: <LinkedinLogo /> },
              { href: "https://youtube.com", label: "YouTube", icon: <YoutubeLogo /> },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-800 text-ink-400 transition hover:border-brand-600 hover:bg-brand-700 hover:text-white"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {QUICK_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="transition hover:text-brand-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Important pages */}
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Company</h3>
          <ul className="space-y-2.5 text-sm">
            {IMPORTANT_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="transition hover:text-brand-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="mb-3 mt-6 text-xs font-bold uppercase tracking-[0.18em] text-white">Contact</h3>
          <ul className="space-y-2 text-sm text-ink-400">
            <li className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0 text-brand-500" /> House 42, Road 9, Banani,
              Dhaka 1213
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} className="shrink-0 text-brand-500" /> +880 1700-000000
            </li>
            <li className="flex items-center gap-2">
              <Mail size={15} className="shrink-0 text-brand-500" /> support@bechedaw.com
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Newsletter</h3>
          <p className="mb-3 text-sm text-ink-400">
            Get the week&apos;s best deals and new listings in your inbox. No spam, unsubscribe anytime.
          </p>
          <form onSubmit={subscribe} noValidate className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email address"
              className="h-11 w-full rounded-xl border border-ink-800 bg-ink-900 px-3.5 text-sm text-white placeholder:text-ink-500 focus:border-brand-600 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-500"
              aria-label="Subscribe"
            >
              <Send size={17} />
            </button>
          </form>
          <p className="mt-3 text-[11px] text-ink-500">UI only — no emails are stored.</p>
        </div>
      </div>

      <div className="border-t border-ink-900">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-ink-500 sm:flex-row">
          <p>© {SITE_YEAR} Bechedaw.com — All rights reserved.</p>
          <p className="flex items-center gap-2">
            Made for communities that prefer <span className="text-brand-400">reuse over waste</span>.
          </p>
        </div>
      </div>
    </footer>
  );
}
