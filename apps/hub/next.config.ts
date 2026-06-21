import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "img-src 'self' data: blob: https:",
  "style-src 'self' 'unsafe-inline' https://app.cal.com",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.cal.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://app.cal.com https://cal.com",
  // Cal.com booking popup/inline embed renders in an iframe from app.cal.com.
  "frame-src 'self' https://app.cal.com https://cal.com",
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
  transpilePackages: ["@apotsa/auth", "@apotsa/db", "@apotsa/email", "@apotsa/entitlements", "@apotsa/lib"],
  experimental: {
    serverActions: {
      allowedOrigins: [
        'apotsa.com',
        'www.apotsa.com',
        'localhost:3000',
      ],
    },
  },
  turbopack: {
    root: workspaceRoot,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
