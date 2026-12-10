import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendGetCurrentUser } from "@/server/backend-api";

export const dynamic = "force-dynamic";

/** GET /api/auth/session — user sesi aktif (null bila belum masuk). */
export async function GET(request: Request): Promise<NextResponse> {
  const token = getSessionToken(request);
  const user = getUserByToken(token);
  if (!user || !token) return NextResponse.json(user);

  // JWT hanya membawa klaim dasar; data petugas SPPG diambil dari backend.
  try {
    return NextResponse.json(await backendGetCurrentUser(token));
  } catch {
    return NextResponse.json(user);
  }
}
