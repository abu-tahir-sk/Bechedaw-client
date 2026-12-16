import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink-950 px-6 text-center">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-800/40 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-[26rem] w-[26rem] rounded-full bg-ember-700/25 blur-3xl" />
      </div>

      <div className="relative z-10">
        <Logo dark className="justify-center" />

        <p className="mt-10 font-display text-[7rem] font-extrabold leading-none tracking-tighter text-white/10 sm:text-[10rem]">
          404
        </p>
        <h1 className="-mt-6 font-display text-2xl font-extrabold text-white sm:text-3xl">
          This page has been re-homed
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-400">
          The listing you&apos;re looking for may have been sold, removed by moderation, or the link
          was mistyped. Nothing wasted though — let&apos;s get you back to the marketplace.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary h-11 px-5">
            <Home size={16} /> Back home
          </Link>
          <Link
            href="/browse"
            className="btn h-11 border border-white/25 bg-white/10 px-5 text-white hover:bg-white/20"
          >
            <Search size={16} /> Browse listings
          </Link>
          <Link
            href="/categories"
            className="btn h-11 border border-white/25 bg-white/10 px-5 text-white hover:bg-white/20"
          >
            <Compass size={16} /> Categories
          </Link>
        </div>
      </div>
    </div>
  );
}
