import { NextResponse } from "next/server";
import { z } from "zod";
import { DayOfWeekSchema } from "@/schemas/domain";
import { copyMealPlanDayDb } from "@/server/planning";
import { backendErrorResponse, parseJsonBody } from "@/server/http";

export const dynamic = "force-dynamic";

const CopyMealDayBodySchema = z.object({
  weekId: z.string().min(1),
  fromDay: DayOfWeekSchema,
  toDay: DayOfWeekSchema,
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
});

/** POST /api/meal-plans/copy — salin semua menu satu hari ke hari lain. */
export async function POST(request: Request): Promise<NextResponse> {
  const parsed = await parseJsonBody(request, CopyMealDayBodySchema);
  if (!parsed.ok) return parsed.response;

  try {
    return NextResponse.json(await copyMealPlanDayDb(parsed.data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
