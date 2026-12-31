import { PHASE_PRODUCTION_SERVER } from "next/constants";
import type { NextConfig } from "next";

import { requireProductionJwtSecret } from "./src/lib/jwt-secret-policy";

const projectRoot = import.meta.dirname;

export default function nextConfig(phase: string): NextConfig {
  // Gagal cepat saat server produksi start; build/dev tidak terpengaruh.
  if (phase === PHASE_PRODUCTION_SERVER) {
    requireProductionJwtSecret(process.env.JWT_SECRET);
  }

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    // Output mandiri untuk image Docker (lihat Dockerfile & docker-compose.full.yml).
    output: "standalone",
    // Modul 6: akar workspace eksplisit (menghindari ambiguitas lockfile).
    outputFileTracingRoot: projectRoot,
    turbopack: {
      root: projectRoot,
    },
    // Modul 5: React 19 + React Compiler (auto-memoization, tanpa useMemo/useCallback manual).
    // Modul 6: optimizePackageImports menekan bundle size (Core Web Vitals / INP).
    experimental: {
      reactCompiler: true,
      optimizePackageImports: ["lucide-react", "date-fns"],
    },
    // Header keamanan dasar; CSP belum diaktifkan karena butuh uji inline script Next.
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
            { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
            {
              key: "Content-Security-Policy",
              value: [
                "default-src 'self'",
                "base-uri 'self'",
                "object-src 'none'",
                "frame-ancestors 'none'",
                "form-action 'self'",
                "img-src 'self' data: blob: https://ik.imagekit.io",
                "font-src 'self' data:",
                "style-src 'self' 'unsafe-inline'",
                "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
                "connect-src 'self' https://ik.imagekit.io",
              ].join("; "),
            },
          ],
        },
      ];
    },
    // Modul 6: optimasi format gambar modern.
    images: {
      formats: ["image/avif", "image/webp"],
      remotePatterns: [{ protocol: "https", hostname: "ik.imagekit.io" }],
    },
  };
}
