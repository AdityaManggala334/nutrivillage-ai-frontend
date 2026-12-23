import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendRefreshScrapedPrices } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

function requireAdmin(request: Request) {
  const user = getUserByToken(getSessionToken(request));
  if (!user) return { error: jsonError("Sesi tidak valid. Silakan masuk kembali.", 401) };
  if (user.role !== "admin") {
    return { error: jsonError("Hanya admin yang dapat menjalankan scraper.", 403) };
  }
  return { user };
}

/** POST /api/admin/scraped-prices/refresh — "Ambil Sekarang" (khusus admin). */
export async function POST(request: Request): Promise<NextResponse> {
  const guard = requireAdmin(request);
  if (guard.error) return guard.error;
  try {
    const token = getSessionToken(request) as string;
    return NextResponse.json(await backendRefreshScrapedPrices(token));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
