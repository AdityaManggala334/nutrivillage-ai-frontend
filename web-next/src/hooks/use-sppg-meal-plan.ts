"use client";

import {
  useAssignMealMutation,
  useCopyMealDayMutation,
  useMealPlan,
  useRemoveMealMutation,
} from "@/hooks/use-meal-planner";

/**
 * Paket MBG satu kelompok penerima pada satu pekan.
 *
 * Rencana dibaca dari tabel `meal_plans` (bukan state browser), jadi tidak
 * hilang saat halaman dimuat ulang. Cakupan sekolah + kelompok ikut dikirim
 * supaya paket SD kelas 1–3 tidak tercampur dengan SD kelas 4–6.
 */
export function useSppgMealPlan(
  weekId: string,
  schoolId: string | null,
  groupId: string | null,
) {
  return useMealPlan(weekId, { schoolId, groupId });
}

/** Mutasi komponen paket, salin hari, dan hapus satu komponen. */
export function useMealPlanEntryMutations(weekId: string) {
  const assign = useAssignMealMutation(weekId);
  const copy = useCopyMealDayMutation(weekId);
  const remove = useRemoveMealMutation(weekId);

  return {
    assign,
    copy,
    remove,
    isBusy: assign.isPending || copy.isPending || remove.isPending,
  };
}
