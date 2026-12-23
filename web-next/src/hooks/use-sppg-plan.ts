"use client";

import { useQuery } from "@tanstack/react-query";
import { apiSend } from "@/lib/api-client";
import { hashObject } from "@/lib/utils";
import { SppgPlanSchema, type SppgPlan } from "@/schemas/sppg-plan";
import type { SppgPlanInput } from "@/server/sppg-plan";

/**
 * Rencana MBG per jenjang; dihitung dari basis data gizi & harga terkini.
 *
 * `initialPlan` diisi dari sessionStorage saat pengguna kembali dari halaman
 * detail: rencana tampil seketika tanpa memanggil mesin, jadi kuota generate
 * 5x/jam tidak terpakai untuk sekadar melihat hasil yang sudah ada.
 */
export function useSppgPlan(
  payload: SppgPlanInput | null,
  initialPlan?: SppgPlan | null,
) {
  const hash = payload ? hashObject(payload) : "idle";
  return useQuery({
    queryKey: ["recommendations", "sppg", hash],
    queryFn: () => {
      if (!payload) throw new Error("Parameter SPPG belum diisi");
      return apiSend("/api/recommendations/sppg", "POST", payload, SppgPlanSchema);
    },
    initialData: initialPlan ?? undefined,
    enabled: payload !== null,
    staleTime: 1000 * 60 * 5,
    // 4xx (mis. kuota 429) harus segera terlihat pengguna, bukan diulang diam-diam.
    retry: 0,
  });
}
