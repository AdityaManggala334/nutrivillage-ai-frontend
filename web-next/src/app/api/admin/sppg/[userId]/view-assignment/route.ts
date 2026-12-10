import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendViewAssignmentLetter } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  readonly params: Promise<{ userId: string }>;
}

/** GET /api/admin/sppg/[userId]/view-assignment — signed URL khusus admin. */
export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
  const token = getSessionToken(request);
  if (!token) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);
  const user = getUserByToken(token);
  if (!user) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);
  if (user.role !== "admin") return jsonError("Hanya admin yang dapat membuka surat tugas.", 403);

  const { userId } = await context.params;
  const id = Number(userId);
  if (!Number.isInteger(id) || id <= 0) return jsonError("ID pengguna tidak valid.", 400);

  try {
    return NextResponse.json(await backendViewAssignmentLetter(token, id));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
