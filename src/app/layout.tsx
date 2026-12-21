import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Bechedaw.com — Community Buy & Sell Marketplace",
    template: "%s · Bechedaw.com",
  },
  description:
    "Bechedaw.com is a trusted community marketplace for buying and selling pre-owned goods — verified sellers, moderated listings, secure payments and honest reviews.",
  keywords: [
    "Bechedaw",
    "buy and sell",
    "pre-owned",
    "second hand marketplace",
    "Bangladesh",
    "used products",
  ],
  openGraph: {
    title: "Bechedaw.com — Community Buy & Sell Marketplace",
    description: "Buy and sell pre-owned goods safely in your community.",
    type: "website",
    siteName: "Bechedaw.com",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${sora.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
