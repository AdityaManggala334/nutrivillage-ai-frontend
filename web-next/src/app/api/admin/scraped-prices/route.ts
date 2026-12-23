import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendListScrapedPrices } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

function requireAdmin(request: Request) {
  const user = getUserByToken(getSessionToken(request));
  if (!user) return { error: jsonError("Sesi tidak valid. Silakan masuk kembali.", 401) };
  if (user.role !== "admin") {
    return { error: jsonError("Hanya admin yang dapat melihat harga pasar.", 403) };
  }
  return { user };
}

/** GET /api/admin/scraped-prices — harga pasar SISKAPERBAPO (khusus admin). */
export async function GET(request: Request): Promise<NextResponse> {
  const guard = requireAdmin(request);
  if (guard.error) return guard.error;
  try {
    const token = getSessionToken(request) as string;
    return NextResponse.json(await backendListScrapedPrices(token));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
