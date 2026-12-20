import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { OfflineNotice } from "@/components/OfflineNotice";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { IntroLoader } from "@/components/IntroLoader";
import { introScript, liteScript, themeScript } from "@/lib/inline-scripts";
import { home, site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: home.title, template: "%s" },
  description: home.description,
  applicationName: "Rubiks",
  authors: [{ name: site.person }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#140B2B" },
  ],
};

const umami = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + liteScript + introScript }} />
        {/* Draws the logo in 3D for the loader and the 404 / error pages. Async, so it never blocks the page. */}
        <script async src="/rubiks-motion.js" />
      </head>
      <body className="antialiased">
        <IntroLoader />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ScrollReveal />
        <OfflineNotice />
        {umami && <Script src="https://cloud.umami.is/script.js" data-website-id={umami} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
