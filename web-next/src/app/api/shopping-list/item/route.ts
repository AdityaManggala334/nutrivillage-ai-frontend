import { NextResponse } from "next/server";
import { z } from "zod";
import { addManualShoppingItemDb } from "@/server/planning";
import { backendErrorResponse, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

const ManualItemBodySchema = z.object({
  name: z.string().min(2).max(100),
  quantity: z.number().positive().max(1_000_000),
  unit: z.string().min(1).max(20),
  estimated_price: z.number().min(0).max(1_000_000_000),
});

/** POST /api/shopping-list/item — FR-06 tambah bahan manual. */
export async function POST(request: Request): Promise<NextResponse> {
  const parsed = await parseJsonBody(request, ManualItemBodySchema);
  if (!parsed.ok) return parsed.response;

  try {
    const list = await addManualShoppingItemDb({
      name: parsed.data.name,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      estimatedPrice: parsed.data.estimated_price,
    });
    return NextResponse.json(list, { status: 201 });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
