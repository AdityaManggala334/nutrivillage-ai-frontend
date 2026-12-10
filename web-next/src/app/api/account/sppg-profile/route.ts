import { NextResponse } from "next/server";
import { SppgProfileSchema } from "@/schemas/auth";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendSaveSppgProfile } from "@/server/backend-api";
import { backendErrorResponse, jsonError, parseJsonBody } from "@/server/http";

/**
 * PUT /api/account/sppg-profile — melengkapi profil petugas SPPG (tahap 2).
 * Akun masih nonaktif, jadi route ini meneruskan token apa adanya ke backend.
 */
export async function PUT(request: Request): Promise<NextResponse> {
  const token = getSessionToken(request);
  const user = getUserByToken(token);
  if (!token || !user) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);
  if (user.role !== "petugas_sppg") {
    return jsonError("Hanya petugas SPPG yang dapat mengisi profil ini.", 403);
  }

  const parsed = await parseJsonBody(request, SppgProfileSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const officer = await backendSaveSppgProfile(token, parsed.data);
    return NextResponse.json({
      nip: officer.nip,
      sppgUnit: officer.sppg_unit,
      region: officer.region,
      position: officer.position,
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
