import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CSRF_COOKIE, PROTECTED_ROUTES, ROLE_COOKIE, SESSION_COOKIE } from "@/lib/constants";

const CSRF_EXEMPT_PREFIXES = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/guest",
  "/api/auth/google",
  "/api/auth/logout",
];
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Modul 6: Middleware proteksi rute.
 * Dijalankan di edge sebelum request mencapai halaman. Memeriksa cookie
 * session; jika tidak ada, redirect ke /login dengan parameter redirect.
 * Rute /admin juga memerlukan role admin (RBAC).
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // CSRF (double-submit cookie + cek Origin) untuk semua route API yang mengubah data.
  if (pathname.startsWith("/api/") && UNSAFE_METHODS.has(request.method)) {
    const origin = request.headers.get("origin");
    if (origin) {
      const host = request.headers.get("host");
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = "";
      }
      if (!host || originHost !== host) {
        return NextResponse.json(
          { message: "Permintaan lintas situs ditolak (Origin tidak cocok)." },
          { status: 403 },
        );
      }
    }
    const exempt = CSRF_EXEMPT_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
    const session = request.cookies.get(SESSION_COOKIE)?.value;
    if (!exempt && session) {
      const header = request.headers.get("x-csrf-token") ?? "";
      const cookie = request.cookies.get(CSRF_COOKIE)?.value ?? "";
      if (!cookie || !header || header !== cookie) {
        return NextResponse.json(
          { message: "Token CSRF tidak valid. Muat ulang halaman lalu coba lagi." },
          { status: 403 },
        );
      }
    }
  }

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    loginUrl.searchParams.set("auth_error", "1");
    return NextResponse.redirect(loginUrl);
  }

  // RBAC: hanya role admin yang boleh masuk /admin.
  // Cookie role tidak ditandatangani, jadi ini hanya pengalih cepat; batas
  // sebenarnya ada di (admin)/layout.tsx (verifikasi JWT) dan di backend.
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdminRoute) {
    const role = request.cookies.get(ROLE_COOKIE)?.value;
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // RBAC: /sppg hanya untuk petugas SPPG (admin boleh meninjau).
  const isSppgRoute = pathname === "/sppg" || pathname.startsWith("/sppg/");
  if (isSppgRoute) {
    const role = request.cookies.get(ROLE_COOKIE)?.value;
    if (role !== "petugas_sppg" && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // RBAC: /lapangan hanya untuk petugas lapangan (admin boleh meninjau).
  const isLapanganRoute = pathname === "/lapangan" || pathname.startsWith("/lapangan/");
  if (isLapanganRoute) {
    const role = request.cookies.get(ROLE_COOKIE)?.value;
    if (role !== "petugas_lapangan" && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  const response = NextResponse.next();
  // Menandai request terautentikasi untuk observability/security header.
  response.headers.set("x-nutrivillage-session", "active");
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/waiting-verification/:path*",
    "/explore/:path*",
    "/history/:path*",
    "/favorites/:path*",
    "/meal-planner/:path*",
    "/shopping-list/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/admin/:path*",
    "/sppg/:path*",
    "/lapangan/:path*",
  ],
};
