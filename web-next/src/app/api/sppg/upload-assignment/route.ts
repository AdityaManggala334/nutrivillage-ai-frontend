import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { BackendError, backendUploadAssignmentLetter } from "@/server/backend-api";
import { backendErrorResponse, jsonError } from "@/server/http";

export const dynamic = "force-dynamic";

const MAX_BYTES = 2 * 1024 * 1024;

/** POST /api/sppg/upload-assignment — unggah surat tugas (privat). */
export async function POST(request: Request): Promise<NextResponse> {
  const token = getSessionToken(request);
  if (!token) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);
  const user = getUserByToken(token);
  if (!user) return jsonError("Sesi tidak valid. Silakan masuk kembali.", 401);
  if (user.role !== "petugas_sppg") {
    return jsonError("Hanya petugas SPPG yang dapat mengunggah surat tugas.", 403);
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("Berkas surat tugas wajib dipilih.", 400);
  if (file.size > MAX_BYTES) return jsonError("Ukuran surat tugas maksimal 2 MB.", 413);

  try {
    return NextResponse.json(await backendUploadAssignmentLetter(token, file));
  } catch (error) {
    // 503 dari backend = pesan kurasi ("ImageKit belum dikonfigurasi"),
    // bukan detail internal — aman diteruskan apa adanya.
    if (error instanceof BackendError && error.status === 503) {
      return jsonError(error.message, 503);
    }
    return backendErrorResponse(error);
  }
}
