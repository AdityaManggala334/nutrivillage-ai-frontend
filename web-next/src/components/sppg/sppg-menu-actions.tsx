"use client";

import { CalendarPlus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { FavoriteToggleButton } from "@/components/favorite-toggle-button";
import { SaveRecipeButton } from "@/components/save-recipe-button";
import { Button, Label, Select } from "@/components/ui";
import {
  useAssignMealMutation,
  useGenerateShoppingListMutation,
} from "@/hooks/use-meal-planner";
import { useSchools } from "@/hooks/use-schools";
import { DAYS, DAY_LABELS, DEFAULT_WEEK_ID, SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import type { DayOfWeek, SppgComponent } from "@/schemas/domain";
import {
  BENEFICIARY_LEVEL_LABELS,
  SERVING_TIME_LABELS,
  servingTimeOf,
  type BeneficiaryLevel,
} from "@/schemas/school";
import { loadSppgInput } from "@/stores/sppg-store";

interface Props {
  readonly recipeId: number;
  readonly recipeName: string;
  readonly component: SppgComponent;
  readonly level: BeneficiaryLevel;
  /** Biaya menu ini per porsi, untuk konteks pagu. */
  readonly costPerPortion: number;
  /** Pagu dari rencana yang sedang dibuka (bisa berbeda dari pagu tersimpan). */
  readonly budgetPerPortion?: number | null;
}

interface SavedInput {
  readonly schoolId?: string;
}

/**
 * Panel aksi detail menu SPPG — bentuknya mengikuti `RecipeActions` di halaman
 * resep umum, tetapi tujuannya paket kelompok, bukan jadwal keluarga:
 * daftar belanja dihitung untuk seluruh siswa, dan penjadwalan selalu membawa
 * `schoolId` + `groupId` agar tidak masuk ke paket keluarga.
 */
export function SppgMenuActions({
  recipeId,
  recipeName,
  component,
  level,
  costPerPortion,
  budgetPerPortion,
}: Props) {
  const schoolsQuery = useSchools();

  const [day, setDay] = useState<DayOfWeek>("senin");
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");

  const schoolId = loadSppgInput<SavedInput>()?.schoolId ?? "";
  const school = (schoolsQuery.data ?? []).find((item) => String(item.id) === schoolId);
  const group = school?.groups.find((item) => item.level === level) ?? null;
  const siapPaket = Boolean(school && group);
  const effectiveBudget = budgetPerPortion ?? group?.budgetPerPortion ?? null;

  const assign = useAssignMealMutation(DEFAULT_WEEK_ID);
  const shopping = useGenerateShoppingListMutation(DEFAULT_WEEK_ID, {
    schoolId,
    groupId: group ? String(group.id) : null,
  });

  const jalankan = (aksi: () => void) => {
    setPesan("");
    setGalat("");
    aksi();
  };

  const tambahKePaket = () =>
    jalankan(() => {
      if (!school || !group) return;
      assign.mutate(
        {
          weekId: DEFAULT_WEEK_ID,
          day,
          slot: servingTimeOf(level) === "pagi" ? "sarapan" : "makan-siang",
          recipeId: String(recipeId),
          note: "",
          schoolId: String(school.id),
          groupId: String(group.id),
          component,
        },
        {
          onSuccess: () =>
            setPesan(
              `${recipeName} ditambahkan ke ${DAY_LABELS[day]} — ${school.name} (${BENEFICIARY_LEVEL_LABELS[level]}).`,
            ),
          onError: (error) => setGalat(error.message),
        },
      );
    });

  const hitungBelanja = () =>
    jalankan(() => {
      if (!school || !group) return;
      shopping.mutate(undefined, {
          onSuccess: (list) =>
            setPesan(
              `Daftar belanja diperbarui dari jadwal ${group.label ?? BENEFICIARY_LEVEL_LABELS[level]}: ${list.items.length} bahan (estimasi per porsi ${formatRupiah(list.totalEstimatedCost)}). Jumlah siswa dihitung di halaman Daftar Belanja.`,
            ),
          onError: (error) => setGalat(error.message),
        },
      );
    });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <SaveRecipeButton recipeId={String(recipeId)} className="h-11 w-full" />
        </div>
        <div className="min-w-0">
          <FavoriteToggleButton recipeId={String(recipeId)} className="h-11 w-full" />
        </div>
      </div>

      <Button
        intent="harvest"
        fullWidth
        loading={shopping.isPending}
        disabled={!siapPaket}
        onClick={hitungBelanja}
      >
        <ShoppingCart className="size-4" aria-hidden="true" /> Hitung Daftar Belanja Kelompok
      </Button>

      <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-200 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-800">
        <p className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-200">
          <CalendarPlus className="size-4 text-brand-600" aria-hidden="true" />
          Tambahkan ke Paket Kelompok
        </p>
        <div className="space-y-1.5">
          <Label htmlFor="sppg-assign-day" className="block">
            Hari distribusi
          </Label>
          <Select
            id="sppg-assign-day"
            value={day}
            onChange={(event) => setDay(event.target.value as DayOfWeek)}
            className="h-10 w-full bg-white dark:bg-stone-900"
          >
            {DAYS.filter((option) => option !== "minggu").map((option) => (
              <option key={option} value={option}>
                {DAY_LABELS[option]}
              </option>
            ))}
          </Select>
          <p className="text-xs text-stone-500">
            Waktu sajian mengikuti jenjang ({SERVING_TIME_LABELS[servingTimeOf(level)]}), bukan
            dipilih manual.
          </p>
        </div>
        <Button fullWidth loading={assign.isPending} disabled={!siapPaket} onClick={tambahKePaket}>
          Tambahkan ke Paket
        </Button>
      </div>

      <p className="border-t border-slate-100 pt-3 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-100">
        Biaya menu:{" "}
        <span className="text-emerald-600 dark:text-emerald-400">
          {formatRupiah(costPerPortion)} / Porsi
        </span>
        {effectiveBudget != null
          ? ` dari pagu ${formatRupiah(effectiveBudget)} / porsi`
          : " — pagu kelompok belum diatur"}
        {component ? ` · ${SPPG_COMPONENT_LABELS[component]}` : ""}.
      </p>

      {!siapPaket ? (
        <p className="rounded-xl bg-harvest-50 px-3 py-2.5 text-xs leading-relaxed text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100">
          Muat template dari Data Sekolah dulu agar menu bisa disimpan ke paket kelompok.
        </p>
      ) : null}

      {pesan ? (
        <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-xs leading-relaxed text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
          {pesan}
        </p>
      ) : null}
      {galat ? (
        <p className="rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {galat}
        </p>
      ) : null}
    </div>
  );
}
