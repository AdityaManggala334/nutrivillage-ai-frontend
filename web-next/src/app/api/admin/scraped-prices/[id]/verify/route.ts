import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendVerifyScrapedPrice } from "@/server/backend-api";
import { backendErrorResponse, jsonError, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

const VerifySchema = z.object({
  status: z.enum(["approved", "rejected"]),
  ingredient_id: z.number().int().positive().nullable().optional(),
  note: z.string().max(255).nullable().optional(),
});

function requireAdmin(request: Request) {
  const user = getUserByToken(getSessionToken(request));
  if (!user) return { error: jsonError("Sesi tidak valid. Silakan masuk kembali.", 401) };
  if (user.role !== "admin") {
    return { error: jsonError("Hanya admin yang dapat memverifikasi harga.", 403) };
  }
  return { user };
}

function idHargaPasar(id: string): number | null {
  const nilai = Number(id);
  return Number.isInteger(nilai) && nilai > 0 ? nilai : null;
}

/** POST /api/admin/scraped-prices/[id]/verify — setujui/tolak satu baris. */
export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
  const guard = requireAdmin(request);
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const scrapedId = idHargaPasar(id);
  if (scrapedId === null) return jsonError("ID harga pasar tidak valid.", 400);

  const parsed = await parseJsonBody(request, VerifySchema);
  if (!parsed.ok) return parsed.response;

  try {
    const token = getSessionToken(request) as string;
    return NextResponse.json(await backendVerifyScrapedPrice(token, scrapedId, parsed.data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
