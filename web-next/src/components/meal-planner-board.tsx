"use client";

import Link from "next/link";
import { Copy, Plus, Search, ShoppingBasket, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmButton, ConfirmDialog } from "@/components/confirm-dialog";
import { ErrorState } from "@/components/error-state";
import { MealSlotIcon } from "@/components/meal-slot-icon";
import { ShoppingListPanel } from "@/components/shopping-list-panel";
import { useToast } from "@/components/toast";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Skeleton,
} from "@/components/ui";
import {
  useAssignMealMutation,
  useCopyMealDayMutation,
  useGenerateShoppingListMutation,
  useMealPlan,
  useRemoveMealMutation,
} from "@/hooks/use-meal-planner";
import { usePlanTargets, useProfile } from "@/hooks/use-profile";
import { useRecipes } from "@/hooks/use-recipes";
import {
  DAYS,
  DAY_LABELS,
  DEFAULT_WEEK_ID,
  MEAL_SLOTS,
  MEAL_SLOT_HINTS,
  MEAL_SLOT_LABELS,
} from "@/lib/constants";
import { formatNumber, formatRupiah } from "@/lib/utils";
import type { DayOfWeek, MealPlanEntry, MealSlot, ShoppingList } from "@/schemas/domain";
import { useMealPlannerStore, type SlotTarget } from "@/stores/meal-planner-store";
import { usePlanTargetStore } from "@/stores/plan-target-store";

/** Kategori resep yang boleh mengisi slot selingan (lihat admin resep). */
const KATEGORI_SELINGAN = new Set(["Camilan", "Minuman"]);

const isSelinganSlot = (slot: MealSlot): boolean => slot.startsWith("selingan");

const TOTAL_SLOTS = DAYS.length * MEAL_SLOTS.length;

/**
 * FR-26 / FR-27 / FR-28: kalender jadwal masak mingguan.
 * Jadwal adalah matriks hari × waktu makan, jadi ditampilkan sebagai tabel —
 * bukan tujuh kartu terpisah yang harus dibaca satu per satu.
 * - Server State: jadwal & resep via TanStack Query.
 * - Client UI State: target picker & drag via Zustand.
 */
export function MealPlannerBoard() {
  const [shoppingList, setShoppingList] = useState<ShoppingList | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pickerQuery, setPickerQuery] = useState("");
  const [pendingCopyDay, setPendingCopyDay] = useState<DayOfWeek | null>(null);
  const toast = useToast();

  const mealPlan = useMealPlan(DEFAULT_WEEK_ID);
  const recipesQuery = useRecipes();
  const profileQuery = useProfile();
  const targetsQuery = usePlanTargets();
  const storedTarget = usePlanTargetStore((state) => state.target);
  const target = storedTarget ?? targetsQuery.data ?? null;
  const assignMutation = useAssignMealMutation(DEFAULT_WEEK_ID);
  const removeMutation = useRemoveMealMutation(DEFAULT_WEEK_ID);
  const copyMutation = useCopyMealDayMutation(DEFAULT_WEEK_ID);
  const shoppingMutation = useGenerateShoppingListMutation(DEFAULT_WEEK_ID);

  const pickerTarget = useMealPlannerStore((state) => state.pickerTarget);
  const openPicker = useMealPlannerStore((state) => state.openPicker);
  const closePicker = useMealPlannerStore((state) => state.closePicker);

  const entries = useMemo(() => mealPlan.data?.entries ?? [], [mealPlan.data]);

  const findEntry = (day: DayOfWeek, slot: MealSlot): MealPlanEntry | undefined =>
    entries.find((entry) => entry.day === day && entry.slot === slot);

  const assign = (recipeId: string, target: SlotTarget, namaMenu: string) => {
    setActionError(null);
    assignMutation.mutate(
      { weekId: DEFAULT_WEEK_ID, day: target.day, slot: target.slot, recipeId, note: "" },
      {
        onSuccess: () => {
          closePicker();
          setPickerQuery("");
          toast.notify(
            "success",
            `${namaMenu} masuk ke ${DAY_LABELS[target.day]}, ${MEAL_SLOT_LABELS[target.slot]}.`,
          );
        },
        onError: (error) => setActionError(error.message),
      },
    );
  };

  const remove = (entry: MealPlanEntry) => {
    setActionError(null);
    removeMutation.mutate(entry.id, {
      onSuccess: () => toast.notify("success", `${entry.recipe.name} dihapus dari jadwal.`),
      onError: (error) => setActionError(error.message),
    });
  };

  const runCopy = (day: DayOfWeek) => {
    const index = DAYS.indexOf(day);
    const fromDay = DAYS[index - 1];
    if (index <= 0 || !fromDay) return;
    setActionError(null);
    copyMutation.mutate(
      { weekId: DEFAULT_WEEK_ID, fromDay, toDay: day },
      {
        onSuccess: () => {
          setPendingCopyDay(null);
          toast.notify(
            "success",
            `Menu ${DAY_LABELS[fromDay]} disalin ke ${DAY_LABELS[day]}.`,
          );
        },
        onError: (error) => setActionError(error.message),
      },
    );
  };

  // Hari tujuan yang sudah terisi dikonfirmasi dulu supaya menu lama tidak hilang diam-diam.
  const requestCopy = (day: DayOfWeek) => {
    if (entries.some((entry) => entry.day === day)) setPendingCopyDay(day);
    else runCopy(day);
  };

  const copySourceDay = pendingCopyDay
    ? DAYS[DAYS.indexOf(pendingCopyDay) - 1] ?? null
    : null;

  const handleGenerate = () => {
    setActionError(null);
    shoppingMutation.mutate(undefined, {
      onSuccess: (data) => {
        setShoppingList(data);
        toast.notify("success", "Daftar belanja dibuat dari jadwal pekan ini.");
      },
      onError: (error) => setActionError(error.message),
    });
  };

  const weeklyTotal = entries.reduce((total, entry) => total + entry.recipe.estimatedCost, 0);
  const energyLengkap =
    entries.length > 0 &&
    entries.every((entry) => entry.recipe.nutrition.calories !== null);
  const proteinLengkap =
    entries.length > 0 &&
    entries.every((entry) => entry.recipe.nutrition.protein !== null);
  const weeklyEnergy = energyLengkap
    ? entries.reduce((total, entry) => total + (entry.recipe.nutrition.calories ?? 0), 0)
    : null;
  const weeklyProtein = proteinLengkap
    ? entries.reduce((total, entry) => total + (entry.recipe.nutrition.protein ?? 0), 0)
    : null;
  const budgetWeek = target?.dailyBudget ?? profileQuery.data?.dailyBudget;
  const energyTarget = target ? target.dailyEnergy * 7 : null;
  const proteinTarget = target ? target.dailyProtein * 7 : null;
  const budgetTarget = budgetWeek ? budgetWeek * 7 : null;
  const pct = (value: number, of: number | null): string | null =>
    of && of > 0 ? `${Math.round((value / of) * 100)}%` : null;

  const rekap = [
    {
      label: "Energi",
      value:
        weeklyEnergy === null
          ? "Belum tersedia"
          : `${formatNumber(Math.round(weeklyEnergy))} kkal`,
      target: energyTarget ? `${formatNumber(Math.round(energyTarget))} kkal` : null,
      ratio: weeklyEnergy === null ? null : pct(weeklyEnergy, energyTarget),
    },
    {
      label: "Protein",
      value:
        weeklyProtein === null
          ? "Belum tersedia"
          : `${formatNumber(Math.round(weeklyProtein))} g`,
      target: proteinTarget ? `${formatNumber(Math.round(proteinTarget))} g` : null,
      ratio: weeklyProtein === null ? null : pct(weeklyProtein, proteinTarget),
    },
    {
      label: "Biaya",
      value: formatRupiah(weeklyTotal),
      target: budgetTarget ? formatRupiah(budgetTarget) : null,
      ratio: pct(weeklyTotal, budgetTarget),
    },
  ];

  // Slot selingan hanya menampilkan Camilan/Minuman; slot makan menampilkan sebaliknya.
  // Query mencocokkan nama atau kategori sehingga daftar 51 menu tidak perlu dipindai.
  const scheduledRecipeIds = useMemo(
    () => new Set(entries.map((entry) => entry.recipe.id)),
    [entries],
  );
  const pickerRecipes = useMemo(() => {
    const query = pickerQuery.trim().toLowerCase();
    return (recipesQuery.data ?? []).filter((recipe) => {
      if (pickerTarget) {
        const selingan = isSelinganSlot(pickerTarget.slot);
        if (selingan !== KATEGORI_SELINGAN.has(recipe.category)) return false;
      }
      if (!query) return true;
      return (
        recipe.name.toLowerCase().includes(query) ||
        recipe.category.toLowerCase().includes(query)
      );
    });
  }, [recipesQuery.data, pickerTarget, pickerQuery]);

  if (mealPlan.isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (mealPlan.isError) {
    return (
      <ErrorState
        title="Gagal memuat jadwal"
        message={
          mealPlan.error instanceof Error ? mealPlan.error.message : "Terjadi kesalahan."
        }
        action={
          <Button intent="danger" onClick={() => void mealPlan.refetch()} loading={mealPlan.isFetching}>
            Coba lagi
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-card sm:p-5 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900 dark:text-stone-50">
            Jadwal mingguan
          </h2>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
            {mealPlan.data.weekLabel}, {entries.length} dari {TOTAL_SLOTS} slot terisi
            {entries.length === 0 ? " — isi minimal satu menu dulu." : ""}
          </p>
        </div>
        <Button
          onClick={handleGenerate}
          loading={shoppingMutation.isPending}
          disabled={entries.length === 0}
        >
          <ShoppingBasket className="size-4" aria-hidden="true" />
          Buat daftar belanja
        </Button>
      </div>

      <section
        aria-labelledby="rekap-heading"
        className="rounded-xl border border-stone-200 bg-stone-50 dark:border-stone-800"
      >
        <h2 id="rekap-heading" className="sr-only">
          Rekap pekan ini
        </h2>
        <dl className="grid divide-y divide-stone-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-stone-800">
          {rekap.map((row) => (
            <div key={row.label} className="px-4 py-3">
              <dt className="text-xs text-stone-500 dark:text-stone-400">{row.label}</dt>
              <dd className="mt-0.5 text-sm font-semibold tabular-nums text-stone-800 dark:text-stone-100">
                {row.value}
              </dd>
              {row.target ? (
                <dd className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400">
                  {row.ratio} dari {row.target} sepekan
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </section>

      {!target ? (
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Target gizi muncul setelah profil keluarga diisi atau rekomendasi dibuat di Explore.
        </p>
      ) : null}

      {/* E2: umpan balik error aksi (mis. mode tamu atau sesi berakhir). */}
      {actionError ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
        >
          {actionError}
        </p>
      ) : null}

      <p className="text-xs text-stone-500 sm:hidden dark:text-stone-400">
        Geser tabel ke samping untuk melihat semua waktu makan.
      </p>

      <div
        role="region"
        aria-label={`Jadwal mingguan ${mealPlan.data.weekLabel}`}
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-stone-800"
      >
        <table className="w-full min-w-[46rem] table-fixed border-collapse text-left">
          <caption className="sr-only">
            Jadwal makan {mealPlan.data.weekLabel}: tujuh hari dikali lima waktu makan.
          </caption>
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 dark:border-stone-800">
              <th scope="col" className="w-24 border-r border-stone-200 px-3 py-2 text-xs font-medium text-stone-500 dark:border-stone-800 dark:text-stone-400">
                Hari
              </th>
              {MEAL_SLOTS.map((slot) => (
                <th key={slot} scope="col" className="border-r border-stone-200 px-2 py-2 font-normal last:border-r-0 dark:border-stone-800">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-300">
                    <MealSlotIcon slot={slot} className="text-stone-400 dark:text-stone-500" />
                    <span>
                      {MEAL_SLOT_LABELS[slot]}
                      {MEAL_SLOT_HINTS[slot] ? (
                        <span className="ml-1 font-normal text-stone-500 dark:text-stone-400">
                          {MEAL_SLOT_HINTS[slot]}
                        </span>
                      ) : null}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((day, dayIndex) => (
              <tr
                key={day}
                className="border-b border-stone-100 last:border-0 dark:border-stone-800/70"
              >
                <th
                  scope="row"
                  className="sticky left-0 border-r border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
                >
                  <span className="flex items-center justify-between gap-1">
                    {DAY_LABELS[day]}
                    {dayIndex > 0 ? (
                      <button
                        type="button"
                        onClick={() => requestCopy(day)}
                        disabled={
                          copyMutation.isPending ||
                          !entries.some((entry) => entry.day === DAYS[dayIndex - 1])
                        }
                        title={`Salin menu ${DAY_LABELS[DAYS[dayIndex - 1]!]}`}
                        aria-label={`Salin menu ${DAY_LABELS[DAYS[dayIndex - 1]!]} ke ${DAY_LABELS[day]}`}
                        className="rounded p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:pointer-events-none disabled:opacity-30 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                      >
                        <Copy className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </span>
                </th>
                {MEAL_SLOTS.map((slot) => {
                  const entry = findEntry(day, slot);
                  return (
                    <td key={slot} className="border-r border-stone-200 px-1.5 py-1.5 align-top last:border-r-0 dark:border-stone-800">
                      {entry ? (
                        <div className="flex items-start justify-between gap-1 rounded-lg bg-brand-50 px-2 py-1.5">
                          <div className="min-w-0">
                            <Link
                              href={`/recipes/${entry.recipe.id}`}
                              title={entry.recipe.name}
                              className="block truncate text-xs font-medium text-stone-800 hover:text-brand-700 hover:underline dark:text-stone-100 dark:hover:text-brand-300"
                            >
                              {entry.recipe.name}
                            </Link>
                            <span className="text-xs tabular-nums text-stone-600 dark:text-stone-300">
                              {formatRupiah(entry.recipe.estimatedCost)}
                            </span>
                          </div>
                          <ConfirmButton
                            intent="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                            title="Hapus dari jadwal?"
                            description={`${entry.recipe.name} di ${DAY_LABELS[day]}, ${MEAL_SLOT_LABELS[slot]} akan dihapus.`}
                            confirmLabel="Hapus"
                            aria-label={`Hapus ${entry.recipe.name} dari jadwal`}
                            loading={removeMutation.isPending && removeMutation.variables === entry.id}
                            onConfirm={() => remove(entry)}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </ConfirmButton>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Tambah menu ${MEAL_SLOT_LABELS[slot]}${
                            MEAL_SLOT_HINTS[slot] ? ` ${MEAL_SLOT_HINTS[slot]}` : ""
                          } hari ${DAY_LABELS[day]}`}
                          title="Tambah menu"
                          onClick={() => {
                            setPickerQuery("");
                            openPicker({ day, slot });
                          }}
                          className="group flex h-11 w-full items-center justify-center rounded-lg text-stone-500 transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 sm:h-9 dark:text-stone-400 dark:hover:bg-brand-950/40 dark:hover:text-brand-300"
                        >
                          <Plus
                            className="size-4 transition group-hover:scale-110"
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ShoppingListPanel shoppingList={shoppingList} />

      {pickerTarget ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) {
              closePicker();
              setPickerQuery("");
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Pilih menu</DialogTitle>
              <DialogDescription>
                {DAY_LABELS[pickerTarget.day]}, {MEAL_SLOT_LABELS[pickerTarget.slot]}
                {MEAL_SLOT_HINTS[pickerTarget.slot] ? ` ${MEAL_SLOT_HINTS[pickerTarget.slot]}` : ""}.
                {isSelinganSlot(pickerTarget.slot)
                  ? " Hanya menu berlabel Camilan atau Minuman."
                  : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <Input
                value={pickerQuery}
                onChange={(event) => setPickerQuery(event.target.value)}
                placeholder="Cari menu…"
                aria-label="Cari menu"
                className="pl-9"
              />
            </div>

            {recipesQuery.isPending ? (
              <div className="space-y-2">
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : null}

            {recipesQuery.isError ? (
              <ErrorState
                title="Gagal memuat katalog resep"
                message={
                  recipesQuery.error instanceof Error
                    ? recipesQuery.error.message
                    : "Terjadi kesalahan."
                }
                action={
                  <Button intent="danger" onClick={() => void recipesQuery.refetch()}>
                    Coba lagi
                  </Button>
                }
              />
            ) : null}

            {!recipesQuery.isPending && pickerRecipes.length === 0 ? (
              <p className="rounded-xl bg-stone-50 px-3 py-4 text-sm text-stone-600 dark:bg-stone-900 dark:text-stone-300">
                {pickerQuery.trim()
                  ? `Tidak ada menu yang cocok dengan “${pickerQuery.trim()}”.`
                  : isSelinganSlot(pickerTarget.slot)
                    ? "Belum ada menu berlabel Camilan atau Minuman. Tambahkan dari halaman admin Menu."
                    : "Belum ada menu masakan. Tambahkan dari halaman admin Menu."}
              </p>
            ) : null}

            <ul className="max-h-[60vh] divide-y divide-stone-100 overflow-y-auto dark:divide-stone-800">
              {pickerRecipes.map((recipe) => (
                <li key={recipe.id}>
                  <button
                    type="button"
                    onClick={() => assign(recipe.id, pickerTarget, recipe.name)}
                    className="flex w-full items-baseline justify-between gap-3 px-1 py-2.5 text-left transition hover:bg-stone-50 dark:hover:bg-stone-800/60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-stone-800 dark:text-stone-100">
                        {recipe.name}
                      </span>
                      {scheduledRecipeIds.has(recipe.id) ? (
                        <span className="mt-0.5 inline-block rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
                          sudah dijadwalkan
                        </span>
                      ) : null}
                      <span className="block text-xs text-stone-500 dark:text-stone-400">
                        {recipe.category},{" "}
                        {recipe.nutrition.protein === null
                          ? "protein belum tersedia"
                          : `${recipe.nutrition.protein} g protein`}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-stone-700 dark:text-stone-200">
                      {formatRupiah(recipe.estimatedCost)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </DialogContent>
        </Dialog>
      ) : null}

      <ConfirmDialog
        open={pendingCopyDay !== null}
        onOpenChange={(open) => {
          if (!open) setPendingCopyDay(null);
        }}
        title={`Timpa menu ${pendingCopyDay ? DAY_LABELS[pendingCopyDay] : ""}?`}
        description={
          copySourceDay && pendingCopyDay
            ? `Menu ${DAY_LABELS[copySourceDay]} akan disalin ke ${DAY_LABELS[pendingCopyDay]} dan menu lama di hari itu diganti.`
            : ""
        }
        confirmLabel="Salin & timpa"
        danger={false}
        loading={copyMutation.isPending}
        onConfirm={() => {
          if (pendingCopyDay) runCopy(pendingCopyDay);
        }}
      />
    </div>
  );
}
