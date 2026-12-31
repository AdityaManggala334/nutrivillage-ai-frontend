import { NextResponse } from "next/server";
import { z } from "zod";
import { RecommendationGoalSchema } from "@/schemas/domain";
import { generateMealPlanDb } from "@/server/planning";
import { backendErrorResponse, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

const GenerateMealPlanBodySchema = z.object({
  weekId: z.string().min(1),
  scope: z.enum(["keluarga", "sppg"]),
  goal: RecommendationGoalSchema.optional(),
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
  budgetPerPortion: z.number().positive().nullish(),
  mode: z.enum(["replace", "fill_empty"]).optional(),
});

/** POST /api/meal-plans/generate — pratinjau rencana pekan otomatis. */
export async function POST(request: Request): Promise<NextResponse> {
  const parsed = await parseJsonBody(request, GenerateMealPlanBodySchema);
  if (!parsed.ok) return parsed.response;

  try {
    return NextResponse.json(await generateMealPlanDb(parsed.data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
