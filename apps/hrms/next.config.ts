import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Monorepo workspace root (apps/hrms → ../../). Turbopack needs this so it can
// resolve pnpm-hoisted dependencies in the root node_modules/.pnpm store.
const workspaceRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// Baseline security headers applied to every response. The CSP keeps
// 'unsafe-inline'/'unsafe-eval' to remain compatible with Next.js;
// tighten with nonces/hashes later if desired.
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
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  transpilePackages: ["@apotsa/auth", "@apotsa/db", "@apotsa/email", "@apotsa/lib", "@apotsa/entitlements"],
  experimental: {
    serverActions: {
      allowedOrigins: [
        'apotsa.com',
        'www.apotsa.com',
        'hrms.apotsa.com',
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
