import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { IntroLoader } from "@/components/IntroLoader";
import { introScript, themeScript } from "@/lib/inline-scripts";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Rubiks · Olatunde David Durojaiye, R&D Engineer", template: "%s" },
  description: "R&D engineer in Lagos building across hardware, software and AI. Projects, research and The Solve newsletter.",
  applicationName: "Rubiks",
  authors: [{ name: site.person }],
  openGraph: { type: "website", siteName: "Rubiks", locale: "en_NG" },
  twitter: { card: "summary_large_image" },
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
        <script dangerouslySetInnerHTML={{ __html: themeScript + introScript }} />
      </head>
      <body className="antialiased">
        <IntroLoader />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {umami && <Script src="https://cloud.umami.is/script.js" data-website-id={umami} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
