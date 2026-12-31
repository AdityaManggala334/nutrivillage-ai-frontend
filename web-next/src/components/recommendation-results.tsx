"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { MealPlanResults } from "@/components/meal-plan-results";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from "@/components/ui";
import { useAssignMealMutation } from "@/hooks/use-meal-planner";
import { useRecommendations } from "@/hooks/use-recommendations";
import { DAYS, DAY_LABELS, DEFAULT_WEEK_ID } from "@/lib/constants";
import type { ExploreFormData } from "@/schemas/explore";
import type { DayOfWeek, MealSlot } from "@/schemas/domain";
import type { MealItem } from "@/schemas/meal-plan";

export interface RecommendationResultsProps {
  readonly payload: ExploreFormData | null;
}

/** Slot mesin memakai garis bawah ("selingan_pagi"); planner memakai tanda hubung. */
const toPlannerSlot = (slot: string): MealSlot => {
  const candidate = slot.replace(/_/g, "-");
  return (["sarapan", "selingan-pagi", "makan-siang", "selingan-sore", "makan-malam"] as const).includes(
    candidate as MealSlot,
  )
    ? (candidate as MealSlot)
    : "makan-siang";
};

/** FR-10: area hasil paket makan (satu paket per waktu makan). */
export function RecommendationResults({ payload }: RecommendationResultsProps) {
  const { data, isPending, isError, error, refetch, isFetching } = useRecommendations(payload);
  const assignMutation = useAssignMealMutation(DEFAULT_WEEK_ID);
  const [target, setTarget] = useState<{ item: MealItem; slot: string } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  if (!payload) {
    return (
      <EmptyState
        title="Belum ada rekomendasi"
        description="Isi parameter lalu tekan Buat rekomendasi menu. Hasilnya berupa paket makan per waktu, rincian gizi dan biaya, serta bahan yang perlu dibeli."
      />
    );
  }

  if (isPending) {
    return (
      <div aria-busy="true" aria-live="polite" className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <div className="flex flex-col gap-4">
          {/* Jumlah skeleton mengikuti frekuensi makan yang dipilih, supaya
              tata letak tidak melompat saat data tiba. */}
          {Array.from({ length: payload.mealsPerDay }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Rekomendasi belum dapat dimuat"
        message={error instanceof Error ? error.message : "Terjadi kesalahan tak terduga."}
        action={
          <Button intent="danger" onClick={() => void refetch()} loading={isFetching}>
            Coba Lagi
          </Button>
        }
      />
    );
  }

  if (!data) return null;

  const assign = (day: DayOfWeek) => {
    if (!target) return;
    assignMutation.mutate(
      {
        weekId: DEFAULT_WEEK_ID,
        day,
        slot: toPlannerSlot(target.slot),
        recipeId: String(target.item.recipeId),
        note: "",
      },
      {
        onSuccess: () => {
          setSaved(`${target.item.name} masuk ke Perencana Makan hari ${DAY_LABELS[day]}.`);
          setTarget(null);
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      {saved ? (
        <p
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-900 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-100"
        >
          <span>{saved}</span>
          <Link href="/meal-planner" className="font-semibold underline underline-offset-4">
            Buka Perencana Makan
          </Link>
        </p>
      ) : null}

      <MealPlanResults plan={data} onPlanItem={(item, slot) => setTarget({ item, slot })} />

      {target ? (
        <Dialog open onOpenChange={(open) => !open && setTarget(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Jadwalkan {target.item.name}</DialogTitle>
              <DialogDescription>
                Pilih hari. Menu masuk ke slot {target.slot.replace(/_/g, " ")} di Perencana Makan
                pekan ini, dan daftar belanja bisa dibuat dari sana.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DAYS.map((day) => (
                <Button
                  key={day}
                  intent="outline"
                  size="sm"
                  loading={assignMutation.isPending && assignMutation.variables?.day === day}
                  disabled={assignMutation.isPending}
                  onClick={() => assign(day)}
                >
                  {DAY_LABELS[day]}
                </Button>
              ))}
            </div>
            {assignMutation.isError ? (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {assignMutation.error instanceof Error
                  ? assignMutation.error.message
                  : "Jadwal belum tersimpan."}
              </p>
            ) : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
