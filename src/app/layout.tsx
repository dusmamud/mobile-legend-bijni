import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getBrands, getStoreInfo } from "@/lib/db";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mobile Legends Bijni | Premium Mobile Store",
    template: "%s | Mobile Legends Bijni",
  },
  description:
    "Discover the latest smartphones, premium accessories, and unbeatable deals at Mobile Legends Bijni, Assam.",
};

async function LiveFooter() {
  const [storeInfo, brands] = await Promise.all([getStoreInfo(), getBrands()]);
  return <SiteFooter storeInfo={storeInfo} brands={brands} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Suspense fallback={<nav className="glass-nav" aria-label="Primary navigation" style={{ height: 68 }} />}>
          <SiteHeader />
        </Suspense>
        <main id="main-content">{children}</main>
        <Suspense fallback={<footer className="ref-footer" style={{ minHeight: 160 }} />}>
          <LiveFooter />
        </Suspense>
      </body>
    </html>
  );
}
