import type { NextConfig } from "next";

/**
 * Sent with every response. No Content-Security-Policy yet: Clerk, MediaPipe (WebAssembly from a CDN) and the 3D workers
 * need theirs listed first (see docs/production-review.md). HSTS is left to the host (Vercel sends it on HTTPS).
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Nobody else's page may frame Uran's (clickjacking on the studio and the admin pages).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Database drivers load from node_modules at run time: PGlite ships its own WebAssembly Postgres, pg has optional native parts.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
