import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { SITE_YEAR } from "@/lib/utils";

/** Minimal shell for the login / register / become-a-seller pages. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink-950">
      {/* Decorative backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-800/40 blur-3xl" />
        <div className="absolute -bottom-52 -right-32 h-[32rem] w-[32rem] rounded-full bg-ember-700/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="container-x relative z-10 flex items-center justify-between py-6">
        <Logo dark />
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm font-semibold text-ink-300 transition hover:text-white"
        >
          <ArrowLeft size={16} /> Back to marketplace
        </Link>
      </div>

      <main className="relative z-10 container-x flex flex-1 items-center justify-center py-8">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="relative z-10 pb-6 text-center text-xs text-ink-500">
        © {SITE_YEAR} Bechedaw.com — verified community marketplace
      </footer>
    </div>
  );
}
