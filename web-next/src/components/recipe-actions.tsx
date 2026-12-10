"use client";

import { CalendarPlus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { FavoriteToggleButton } from "@/components/favorite-toggle-button";
import { SaveRecipeButton } from "@/components/save-recipe-button";
import { Button, Label, Select } from "@/components/ui";
import {
  useAddRecipeToShoppingListMutation,
  useAssignMealMutation,
} from "@/hooks/use-meal-planner";
import { DAYS, DAY_LABELS, DEFAULT_WEEK_ID, MEAL_SLOTS, MEAL_SLOT_LABELS } from "@/lib/constants";
import type { DayOfWeek, MealSlot } from "@/schemas/domain";

export interface RecipeActionsProps {
  readonly recipeId: string;
  readonly recipeName: string;
}

/**
 * FR-12 / FR-26 / FR-15: aksi pada halaman detail resep.
 * Semua aksi adalah mutasi TanStack Query (Server State).
 */
export function RecipeActions({ recipeId, recipeName }: RecipeActionsProps) {
  const [day, setDay] = useState<DayOfWeek>("senin");
  const [slot, setSlot] = useState<MealSlot>("makan-siang");
  const [feedback, setFeedback] = useState<string>("");
  const [feedbackError, setFeedbackError] = useState<string>("");

  const assignMutation = useAssignMealMutation(DEFAULT_WEEK_ID);
  const shoppingMutation = useAddRecipeToShoppingListMutation();

  const startAction = () => {
    setFeedback("");
    setFeedbackError("");
  };

  const handleAssign = () => {
    startAction();
    assignMutation.mutate(
      { weekId: DEFAULT_WEEK_ID, day, slot, recipeId, note: "" },
      {
        onSuccess: () =>
          setFeedback(
            `${recipeName} dijadwalkan pada ${DAY_LABELS[day]} - ${MEAL_SLOT_LABELS[slot]}.`,
          ),
        onError: (error) => setFeedbackError(error.message),
      },
    );
  };

  const handleShopping = () => {
    startAction();
    shoppingMutation.mutate(recipeId, {
      onSuccess: (list) =>
        setFeedback(
          `${list.items.length} bahan ditambahkan ke daftar belanja (estimasi ${list.totalEstimatedCost.toLocaleString("id-ID")}).`,
        ),
      onError: (error) => setFeedbackError(error.message),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <SaveRecipeButton recipeId={recipeId} className="h-11 w-full" />
        </div>
        <div className="min-w-0">
          <FavoriteToggleButton recipeId={recipeId} className="h-11 w-full" />
        </div>
      </div>

      <Button
        intent="harvest"
        fullWidth
        loading={shoppingMutation.isPending}
        onClick={handleShopping}
      >
        <ShoppingCart className="size-4" aria-hidden="true" /> Tambah ke Shopping List
      </Button>

      <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-800 dark:bg-stone-900/60">
        <p className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200">
          <CalendarPlus className="size-4 text-brand-600" aria-hidden="true" />
          Tambahkan ke Meal Planner
        </p>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="assign-day" className="shrink-0">
              Hari
            </Label>
            <Select
              id="assign-day"
              value={day}
              onChange={(event) => setDay(event.target.value as DayOfWeek)}
              className="h-10 w-36 shrink-0 sm:w-40"
            >
              {DAYS.map((option) => (
                <option key={option} value={option}>
                  {DAY_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="assign-slot" className="shrink-0">
              Waktu makan
            </Label>
            <Select
              id="assign-slot"
              value={slot}
              onChange={(event) => setSlot(event.target.value as MealSlot)}
              className="h-10 w-36 shrink-0 sm:w-40"
            >
              {MEAL_SLOTS.map((option) => (
                <option key={option} value={option}>
                  {MEAL_SLOT_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleAssign} loading={assignMutation.isPending} className="min-w-32">
            Jadwalkan
          </Button>
        </div>
      </div>

      {/* E2: umpan balik sukses & error (termasuk pesan sesi tamu). */}
      <p aria-live="polite" className="min-h-5 text-sm">
        {feedbackError ? (
          <span className="text-red-600 dark:text-red-400">{feedbackError}</span>
        ) : (
          <span className="text-brand-700 dark:text-brand-300">{feedback}</span>
        )}
      </p>
    </div>
  );
}
