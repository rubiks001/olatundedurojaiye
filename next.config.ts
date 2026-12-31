import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const dev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://cloud.umami.is`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self' https://cloud.umami.is https://api-gateway.umami.dev",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // Dev runs on plain http://localhost, so only force https in production.
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig = (phase: string): NextConfig => ({
  // Dev server gets its own folder, so running a build never breaks a running `npm run dev`.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  poweredByHeader: false,
  // Images are already small JPEGs; Cloudflare Workers has no built-in Next image optimizer.
  images: { unoptimized: true },
  // Products moved: apps are under Tools, and the rest are case studies.
  async redirects() {
    return [
      ["/products", "/work"],
      ["/products/transight", "/tools#transight"],
      ["/products/radar", "/work/digital-twin-radar"],
      ["/products/seatwise", "/work/seatwise"],
      ["/products/sentry", "/work/sentry"],
      // Guidelines that got a newer version
      ["/brand-work/runiyomi/runiyomi-brand-guidelines-v1.0.pdf", "/brand-work/runiyomi/runiyomi-brand-guidelines-v1.1.pdf"],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
});

export default nextConfig;
