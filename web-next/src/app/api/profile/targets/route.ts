import { NextResponse } from "next/server";
import { getSessionToken, getUserByToken } from "@/server/auth";
import { backendGetPlanTargets } from "@/server/backend-api";

export const dynamic = "force-dynamic";

/** GET /api/profile/targets — target gizi harian dari profil tersimpan. */
export async function GET(request: Request): Promise<NextResponse> {
  const token = getSessionToken(request);
  const user = getUserByToken(token);
  // Tamu / sesi tanpa profil tidak punya target: kembalikan null, bukan angka 0.
  if (!user || user.role === "guest") return NextResponse.json(null);
  try {
    const data = await backendGetPlanTargets(token as string);
    return NextResponse.json(
      data
        ? {
            dailyEnergy: data.daily_energy,
            dailyProtein: data.daily_protein,
            dailyBudget: data.daily_budget,
          }
        : null,
    );
  } catch {
    return NextResponse.json(null);
  }
}
