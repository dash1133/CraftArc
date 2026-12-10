import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { META } from "@/content/copy";
import { HERO_TEST_SCRIPT } from "@/lib/heroTest";
import "./globals.css";
import "@/components/kit/kit.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Headings and figures (redesign of 2 Dec 2026): Space Grotesk. Body text stays Inter.
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  title: META.title,
  description: META.description,
  icons: { icon: "/assets/img/favicon.svg" },
  // Keep the site out of search engines until launch; launch_check.py fails while this is here.
  robots: { index: false, follow: false },
  openGraph: { title: META.title, description: META.description, type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Review mode: ?review shows the placeholder badges that visitors never see. */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'if (/[?&]review(=|&|$)/.test(location.search)) document.documentElement.classList.add("review");',
          }}
        />
        {/* Headline test (src/lib/heroTest.ts): picks this visitor's version before the page paints. */}
        <script dangerouslySetInnerHTML={{ __html: HERO_TEST_SCRIPT }} />
      </head>
      <body>
        {/* Where leads go: edit public/config.js (no rebuild needed). */}
        <Script src="/config.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
