import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// The product app (Spend) that currently hosts auth. Auth pages move into the
// hub in the next step; until then, the hub forwards auth routes here.
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "img-src 'self' data: blob: https:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  turbopack: {
    root: workspaceRoot,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Auth still lives in the Spend app for now — forward auth routes there.
    return [
      { source: "/sign-in", destination: `${appUrl}/sign-in`, permanent: false },
      { source: "/sign-up", destination: `${appUrl}/sign-up`, permanent: false },
      { source: "/forgot-password", destination: `${appUrl}/forgot-password`, permanent: false },
      { source: "/onboarding", destination: `${appUrl}/onboarding`, permanent: false },
      { source: "/dashboard", destination: `${appUrl}/dashboard`, permanent: false },
      { source: "/invite/:token", destination: `${appUrl}/invite/:token`, permanent: false },
    ];
  },
};

export default nextConfig;
