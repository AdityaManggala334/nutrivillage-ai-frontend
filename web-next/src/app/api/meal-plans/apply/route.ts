import { NextResponse } from "next/server";
import { z } from "zod";
import { RecommendationGoalSchema } from "@/schemas/domain";
import { applyMealPlanDb } from "@/server/planning";
import { backendErrorResponse, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

const ApplyMealPlanBodySchema = z.object({
  weekId: z.string().min(1),
  scope: z.enum(["keluarga", "sppg"]),
  goal: RecommendationGoalSchema.optional(),
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
  budgetPerPortion: z.number().positive().nullish(),
  mode: z.enum(["replace", "fill_empty"]).optional(),
});

/** POST /api/meal-plans/apply — terapkan rencana pekan (ganti semua / isi kosong). */
export async function POST(request: Request): Promise<NextResponse> {
  const parsed = await parseJsonBody(request, ApplyMealPlanBodySchema);
  if (!parsed.ok) return parsed.response;

  try {
    return NextResponse.json(await applyMealPlanDb(parsed.data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
