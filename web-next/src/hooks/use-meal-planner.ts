"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiDelete, apiGet, apiSend } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  DayOfWeekSchema,
  MealPlanApplyResultSchema,
  MealPlanEntrySchema,
  MealPlanSchema,
  MealSlotSchema,
  RecommendationGoalSchema,
  ShoppingListSchema,
  SppgComponentSchema,
  WeeklyMealPlanSchema,
} from "@/schemas/domain";

const RemoveResultSchema = z.object({ entryId: z.string() });

export const AssignMealInputSchema = z.object({
  weekId: z.string().min(1),
  day: DayOfWeekSchema,
  slot: MealSlotSchema,
  recipeId: z.string().min(1),
  note: z.string(),
  /** Cakupan paket MBG; kosong = jadwal keluarga. */
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
  component: SppgComponentSchema.nullish(),
  /** Tambah hidangan ke paket slot yang sudah berisi (keluarga). */
  append: z.boolean().optional(),
  /** Ganti satu hidangan di dalam paket tanpa menghapus lainnya. */
  replaceEntryId: z.string().min(1).nullish(),
});

export type AssignMealInput = z.infer<typeof AssignMealInputSchema>;

export const GenerateMealPlanInputSchema = z.object({
  weekId: z.string().min(1),
  scope: z.enum(["keluarga", "sppg"]),
  goal: RecommendationGoalSchema.optional(),
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
  budgetPerPortion: z.number().positive().nullish(),
  mode: z.enum(["replace", "fill_empty"]).optional(),
});

export type GenerateMealPlanInput = z.infer<typeof GenerateMealPlanInputSchema>;

export const CopyMealDayInputSchema = z.object({
  weekId: z.string().min(1),
  fromDay: DayOfWeekSchema,
  toDay: DayOfWeekSchema,
  schoolId: z.string().min(1).nullish(),
  groupId: z.string().min(1).nullish(),
});

export type CopyMealDayInput = z.infer<typeof CopyMealDayInputSchema>;

/** Modul 7: Server State jadwal mingguan. */
export function useMealPlan(
  weekId: string,
  scope?: { schoolId: string | null; groupId: string | null; sppgAll?: boolean },
) {
  const schoolId = scope?.schoolId ?? null;
  const groupId = scope?.groupId ?? null;
  const sppgAll = Boolean(scope?.sppgAll);
  const scoped = Boolean(schoolId);
  return useQuery({
    queryKey: sppgAll
      ? queryKeys.mealPlans.sppg(weekId)
      : scoped
        ? queryKeys.mealPlans.scoped(weekId, schoolId ?? "", groupId ?? "")
        : queryKeys.mealPlans.detail(weekId),
    queryFn: ({ signal }) =>
      apiGet(
        `/api/meal-plans?week=${weekId}${sppgAll ? "&scope=sppg" : ""}${
          scoped ? `&school=${schoolId}` : ""
        }${groupId ? `&group=${groupId}` : ""}`,
        MealPlanSchema,
        signal,
      ),
    enabled: !scoped || Boolean(schoolId),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

/** FR-26/FR-28: assign / ubah menu pada slot jadwal + invalidasi cache. */
export function useAssignMealMutation(weekId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AssignMealInput) =>
      apiSend("/api/meal-plans", "POST", AssignMealInputSchema.parse(input), MealPlanEntrySchema),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mealPlans.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shoppingList.byWeek(weekId) });
    },
  });
}

/** Salin semua menu satu hari ke hari lain dalam pekan yang sama. */
export function useCopyMealDayMutation(weekId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CopyMealDayInput) =>
      apiSend(
        "/api/meal-plans/copy",
        "POST",
        CopyMealDayInputSchema.parse(input),
        z.array(MealPlanEntrySchema),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mealPlans.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shoppingList.byWeek(weekId) });
    },
  });
}

/** Pratinjau rencana pekan otomatis; tidak mengubah jadwal. */
export function useGenerateMealPlanMutation() {
  return useMutation({
    mutationFn: (input: GenerateMealPlanInput) =>
      apiSend(
        "/api/meal-plans/generate",
        "POST",
        GenerateMealPlanInputSchema.parse(input),
        WeeklyMealPlanSchema,
      ),
  });
}

/** Terapkan rencana pekan otomatis ke jadwal (ganti semua / isi kosong). */
export function useApplyMealPlanMutation(weekId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GenerateMealPlanInput) =>
      apiSend(
        "/api/meal-plans/apply",
        "POST",
        GenerateMealPlanInputSchema.parse(input),
        MealPlanApplyResultSchema,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mealPlans.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shoppingList.byWeek(weekId) });
    },
  });
}

export function useRemoveMealMutation(weekId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) =>
      apiDelete(`/api/meal-plans?week=${weekId}&entryId=${entryId}`, RemoveResultSchema),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mealPlans.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.shoppingList.byWeek(weekId) });
    },
  });
}

/**
 * FR-29: generate shopping list dari jadwal, lalu simpan ke cache.
 *
 * `scope` opsional membatasi jadwal ke satu paket SPPG (sekolah + kelompok).
 * Tanpa scope, perilaku lama (jadwal keluarga) tidak berubah.
 */
export function useGenerateShoppingListMutation(
  weekId: string,
  scope?: { readonly schoolId?: string | null; readonly groupId?: string | null },
) {
  const queryClient = useQueryClient();
  const schoolId = scope?.schoolId ?? null;
  const groupId = scope?.groupId ?? null;
  return useMutation({
    mutationFn: () =>
      apiSend(
        "/api/shopping-list",
        "POST",
        { weekId, ...(schoolId ? { schoolId } : {}), ...(groupId ? { groupId } : {}) },
        ShoppingListSchema,
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.shoppingList.byWeek(weekId), data);
    },
  });
}

/** FR-15: tambahkan bahan dari satu resep (hasil Explore / detail) ke daftar belanja. */
export function useAddRecipeToShoppingListMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (recipeId: string) =>
      apiSend("/api/shopping-list", "POST", { recipeId }, ShoppingListSchema),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.shoppingList.current(), data);
      void queryClient.invalidateQueries({ queryKey: queryKeys.shoppingList.all });
    },
  });
}
