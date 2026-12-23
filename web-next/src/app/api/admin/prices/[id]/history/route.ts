import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendPriceHistory } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

function requireAdmin(request: Request) {
  const user = getUserByToken(getSessionToken(request));
  if (!user) return { error: jsonError("Sesi tidak valid. Silakan masuk kembali.", 401) };
  if (user.role !== "admin") {
    return { error: jsonError("Hanya admin yang dapat melihat riwayat harga.", 403) };
  }
  return { user };
}

/** GET /api/admin/prices/[id]/history — riwayat perubahan harga (khusus admin). */
export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
  const guard = requireAdmin(request);
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const priceId = Number(id);
  if (!Number.isInteger(priceId) || priceId <= 0) {
    return jsonError("ID harga tidak valid.", 400);
  }

  try {
    const token = getSessionToken(request) as string;
    return NextResponse.json(await backendPriceHistory(token, priceId));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
