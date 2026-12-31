"use client";

import { CalendarPlus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { FavoriteToggleButton } from "@/components/favorite-toggle-button";
import { SaveRecipeButton } from "@/components/save-recipe-button";
import { Button, ButtonLink, Label, Select } from "@/components/ui";
import {
  useAddRecipeToShoppingListMutation,
  useAssignMealMutation,
} from "@/hooks/use-meal-planner";
import { useSession } from "@/hooks/use-session";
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
  const { data: user, isPending: sessionLoading } = useSession();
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

  if (sessionLoading) {
    return (
      <div className="space-y-2" aria-hidden="true">
        <div className="h-11 rounded-xl bg-stone-100 dark:bg-stone-800" />
        <div className="h-11 rounded-xl bg-stone-100 dark:bg-stone-800" />
        <div className="h-28 rounded-xl bg-stone-100 dark:bg-stone-800" />
      </div>
    );
  }

  if (!user || user.role === "guest") {
    return (
      <div className="space-y-3 rounded-xl border border-stone-200/70 p-4 dark:border-stone-800">
        <p className="text-sm text-stone-600 dark:text-stone-300">
          Masuk untuk menyimpan menu, menandai favorit, menjadwalkan ke Perencana Makan, dan
          menambah bahan ke Daftar Belanja.
        </p>
        <ButtonLink href="/login" size="sm">
          Masuk
        </ButtonLink>
      </div>
    );
  }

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
        <ShoppingCart className="size-4" aria-hidden="true" /> Tambah ke Daftar Belanja
      </Button>

      <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-200 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-800">
        <p className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200">
          <CalendarPlus className="size-4 text-brand-600" aria-hidden="true" />
          Jadwalkan ke Perencana Makan
        </p>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="assign-day" className="block">
              Hari
            </Label>
            <Select
              id="assign-day"
              value={day}
              onChange={(event) => setDay(event.target.value as DayOfWeek)}
              className="h-10 w-full bg-white dark:bg-stone-900"
            >
              {DAYS.map((option) => (
                <option key={option} value={option}>
                  {DAY_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="assign-slot" className="block">
              Waktu makan
            </Label>
            <Select
              id="assign-slot"
              value={slot}
              onChange={(event) => setSlot(event.target.value as MealSlot)}
              className="h-10 w-full bg-white dark:bg-stone-900"
            >
              {MEAL_SLOTS.map((option) => (
                <option key={option} value={option}>
                  {MEAL_SLOT_LABELS[option]}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Button
          onClick={handleAssign}
          loading={assignMutation.isPending}
          className="w-full"
        >
          Jadwalkan Menu
        </Button>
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
