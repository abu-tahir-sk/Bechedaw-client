import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ChatWidget } from "@/components/chat-widget";

/** Public marketing / marketplace shell: navbar, content, footer, AI assistant. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* The navbar reads the current URL, which is only known at runtime. */}
      <Suspense
        fallback={<div className="h-16 w-full border-b border-ink-100 bg-white/80 backdrop-blur" />}
      >
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
