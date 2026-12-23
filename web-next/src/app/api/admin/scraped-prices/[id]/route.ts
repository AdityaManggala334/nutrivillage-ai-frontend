import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendEditScrapedPrice } from "@/server/backend-api";
import { backendErrorResponse, jsonError, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

const EditSchema = z
  .object({
    harga: z.number().positive().max(100_000_000).optional(),
    satuan: z.string().min(1).max(40).optional(),
    ingredient_id: z.number().int().positive().nullable().optional(),
    note: z.string().max(255).nullable().optional(),
  })
  .strict();

function requireAdmin(request: Request) {
  const user = getUserByToken(getSessionToken(request));
  if (!user) return { error: jsonError("Sesi tidak valid. Silakan masuk kembali.", 401) };
  if (user.role !== "admin") {
    return { error: jsonError("Hanya admin yang dapat mengelola harga.", 403) };
  }
  return { user };
}

/** PATCH /api/admin/scraped-prices/[id] — koreksi harga/satuan/pemetaan sebelum approved. */
export async function PATCH(request: Request, context: RouteContext): Promise<NextResponse> {
  const guard = requireAdmin(request);
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const scrapedId = Number(id);
  if (!Number.isInteger(scrapedId) || scrapedId <= 0) {
    return jsonError("ID harga pasar tidak valid.", 400);
  }

  const parsed = await parseJsonBody(request, EditSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const token = getSessionToken(request) as string;
    return NextResponse.json(await backendEditScrapedPrice(token, scrapedId, parsed.data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
