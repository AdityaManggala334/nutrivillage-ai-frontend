"use client";

import Link from "next/link";
import { Copy, Pencil, Plus, Search, ShoppingBasket, Sparkles, Trash2 } from "lucide-react";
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
  Label,
  Select,
  Skeleton,
} from "@/components/ui";
import {
  useApplyMealPlanMutation,
  useAssignMealMutation,
  useCopyMealDayMutation,
  useGenerateMealPlanMutation,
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
  GOAL_DESCRIPTIONS,
  GOAL_LABELS,
  MEAL_SLOTS,
  MEAL_SLOT_HINTS,
  MEAL_SLOT_LABELS,
} from "@/lib/constants";
import { formatNumber, formatRupiah } from "@/lib/utils";
import {
  RecommendationGoalSchema,
  type DayOfWeek,
  type MealPlanEntry,
  type MealSlot,
  type RecommendationGoal,
  type ShoppingList,
  type WeeklyMealPlan,
} from "@/schemas/domain";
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
  const [replaceTarget, setReplaceTarget] = useState<string | null>(null);
  const [goal, setGoal] = useState<RecommendationGoal>("seimbang");
  const [generated, setGenerated] = useState<WeeklyMealPlan | null>(null);
  const [applyMode, setApplyMode] = useState<"replace" | "fill_empty">("replace");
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
  const generateMutation = useGenerateMealPlanMutation();
  const applyMutation = useApplyMealPlanMutation(DEFAULT_WEEK_ID);

  const pickerTarget = useMealPlannerStore((state) => state.pickerTarget);
  const openPicker = useMealPlannerStore((state) => state.openPicker);
  const closePicker = useMealPlannerStore((state) => state.closePicker);

  const entries = useMemo(() => mealPlan.data?.entries ?? [], [mealPlan.data]);
  const profile = profileQuery.data ?? null;
  const profileComplete = Boolean(profile && profile.members.length > 0);
  const pantangan = useMemo(() => {
    const items = new Set<string>();
    for (const item of profile?.avoidedIngredients ?? []) items.add(item);
    for (const member of profile?.members ?? []) {
      for (const item of member.allergies) items.add(item);
    }
    return [...items];
  }, [profile]);

  const findEntries = (day: DayOfWeek, slot: MealSlot): MealPlanEntry[] =>
    entries.filter((entry) => entry.day === day && entry.slot === slot);

  const recipeName = (id: number): string =>
    (recipesQuery.data ?? []).find((recipe) => Number(recipe.id) === id)?.name ??
    `Menu #${id}`;

  const assign = (recipeId: string, target: SlotTarget, namaMenu: string) => {
    setActionError(null);
    const replacing = replaceTarget !== null;
    assignMutation.mutate(
      {
        weekId: DEFAULT_WEEK_ID,
        day: target.day,
        slot: target.slot,
        recipeId,
        note: "",
        append: !replacing,
        replaceEntryId: replaceTarget,
      },
      {
        onSuccess: () => {
          closePicker();
          setReplaceTarget(null);
          setPickerQuery("");
          toast.notify(
            "success",
            `${namaMenu} ${replacing ? "menggantikan hidangan" : "masuk"} di ${DAY_LABELS[target.day]}, ${MEAL_SLOT_LABELS[target.slot]}.`,
          );
        },
        onError: (error) => setActionError(error.message),
      },
    );
  };

  const removePackage = async (day: DayOfWeek, slot: MealSlot, list: MealPlanEntry[]) => {
    setActionError(null);
    try {
      for (const entry of list) {
        await removeMutation.mutateAsync(entry.id);
      }
      toast.notify(
        "success",
        `Paket ${MEAL_SLOT_LABELS[slot]} hari ${DAY_LABELS[day]} dihapus.`,
      );
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Gagal menghapus paket.");
    }
  };

  const runGenerate = () => {
    setActionError(null);
    generateMutation.mutate(
      { weekId: DEFAULT_WEEK_ID, scope: "keluarga", goal },
      {
        onSuccess: (data) => {
          setGenerated(data);
          toast.notify(
            data.status === "ok" ? "success" : "danger",
            data.status === "ok"
              ? "Pratinjau rencana pekan siap diperiksa."
              : data.reason ?? "Rencana pekan belum bisa disusun untuk parameter ini.",
          );
        },
        onError: (error) => setActionError(error.message),
      },
    );
  };

  const applyGenerated = () => {
    setActionError(null);
    applyMutation.mutate(
      { weekId: DEFAULT_WEEK_ID, scope: "keluarga", goal, mode: applyMode },
      {
        onSuccess: (result) => {
          setGenerated(null);
          toast.notify(
            "success",
            result.saved > 0
              ? `${result.saved} hidangan ditambahkan ke jadwal pekan ini.`
              : "Tidak ada slot kosong yang perlu diisi.",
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
        aria-labelledby="parameter-rencana-heading"
        className="rounded-xl border border-brand-200/70 bg-brand-50/40 p-4 dark:border-brand-900/60 dark:bg-brand-950/20"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3
              id="parameter-rencana-heading"
              className="text-sm font-semibold text-stone-800 dark:text-stone-100"
            >
              Parameter Rencana
            </h3>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Sumber data: Profil keluarga. Ubah data di sana agar rencana otomatis mengikuti.
            </p>
          </div>
          <Link
            href="/profile"
            className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            Ubah di Profil
          </Link>
        </div>

        {profileQuery.isPending ? (
          <div className="mt-3 space-y-2" aria-busy="true">
            <p role="status" className="sr-only">
              Memuat profil…
            </p>
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : !profileComplete ? (
          <div className="mt-3 space-y-2 text-xs text-stone-600 dark:text-stone-300">
            <p>
              Profil keluarga belum lengkap. Lengkapi anggota, anggaran harian, dan wilayah di
              Profil sebelum menyusun rencana pekan otomatis — mesin tidak memakai angka bawaan
              diam-diam.
            </p>
            <Link
              href="/profile"
              className="inline-flex font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              Lengkapi Profil
            </Link>
          </div>
        ) : (
          <>
            <dl className="mt-3 grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Anggota</dt>
                <dd className="font-semibold text-stone-800 dark:text-stone-100">
                  {profile!.members.length} orang
                </dd>
              </div>
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Anggaran harian</dt>
                <dd className="font-semibold tabular-nums text-stone-800 dark:text-stone-100">
                  {formatRupiah(profile!.dailyBudget)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Waktu makan</dt>
                <dd className="font-semibold text-stone-800 dark:text-stone-100">
                  {profile!.mealsPerDay} kali sehari
                </dd>
              </div>
              <div>
                <dt className="text-stone-500 dark:text-stone-400">Alergi & pantangan</dt>
                <dd className="font-semibold text-stone-800 dark:text-stone-100">
                  {pantangan.length > 0 ? pantangan.join(", ") : "Tidak ada"}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full space-y-1.5 sm:max-w-xs">
                <Label htmlFor="planner-goal">Tujuan gizi</Label>
                <Select
                  id="planner-goal"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value as RecommendationGoal)}
                >
                  {RecommendationGoalSchema.options.map((option) => (
                    <option key={option} value={option}>
                      {GOAL_LABELS[option]}
                    </option>
                  ))}
                </Select>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {GOAL_DESCRIPTIONS[goal]}
                </p>
              </div>
              <Button
                intent="primary"
                onClick={runGenerate}
                loading={generateMutation.isPending}
                className="sm:mb-5"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Susun rencana pekan
              </Button>
            </div>
          </>
        )}
      </section>

      {generated ? (
        <section
          aria-labelledby="pratinjau-rencana-heading"
          className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3
                id="pratinjau-rencana-heading"
                className="text-sm font-semibold text-stone-800 dark:text-stone-100"
              >
                Pratinjau rencana pekan
              </h3>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Belum disimpan ke jadwal sampai Anda menekan Terapkan.
              </p>
            </div>
            <Button
              intent="ghost"
              size="sm"
              onClick={() => setGenerated(null)}
              disabled={applyMutation.isPending}
            >
              Tutup
            </Button>
          </div>

          {generated.warnings.length > 0 ? (
            <ul className="mt-3 space-y-1 rounded-lg bg-harvest-50 px-3 py-2 text-xs text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100">
              {generated.warnings.map((warning) => (
                <li key={warning}>• {warning}</li>
              ))}
            </ul>
          ) : null}

          {generated.status !== "ok" ? (
            <div className="mt-3 space-y-2 text-xs text-stone-600 dark:text-stone-300">
              <p className="font-semibold text-red-700 dark:text-red-300">
                {generated.reason ?? "Rencana pekan belum bisa disusun untuk parameter ini."}
              </p>
              {generated.suggestion ? <p>{generated.suggestion}</p> : null}
              {generated.minimumBudget !== null ? (
                <p>
                  Saran anggaran minimum:{" "}
                  <strong className="tabular-nums">
                    {formatRupiah(Math.ceil(generated.minimumBudget))}
                  </strong>
                  .{" "}
                  <Link
                    href="/profile"
                    className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
                  >
                    Sesuaikan di Profil
                  </Link>
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <div className="mt-3 space-y-2">
                {generated.days.map((day) => (
                  <div
                    key={day.day}
                    className="rounded-lg border border-stone-100 px-3 py-2 text-xs dark:border-stone-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-stone-800 dark:text-stone-100">
                        {DAY_LABELS[day.day]}
                      </p>
                      <p className="text-stone-500 tabular-nums dark:text-stone-400">
                        {formatRupiah(Math.round(day.costPerDay))}
                      </p>
                    </div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                      {day.items
                        .map(
                          (item) =>
                            `${MEAL_SLOT_LABELS[item.slot]}: ${recipeName(item.recipeId)}`,
                        )
                        .join(" • ")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-stone-100 pt-3 dark:border-stone-800 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1.5">
                  <Label htmlFor="planner-apply-mode">Cara menerapkan</Label>
                  <Select
                    id="planner-apply-mode"
                    value={applyMode}
                    onChange={(event) =>
                      setApplyMode(event.target.value as "replace" | "fill_empty")
                    }
                  >
                    <option value="replace">Ganti semua rencana pekan ini</option>
                    <option value="fill_empty">Isi slot yang masih kosong</option>
                  </Select>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    Total biaya pratinjau {formatRupiah(Math.round(generated.totalCost))}
                    {generated.dailyBudget
                      ? ` dari anggaran pekan ${formatRupiah(Math.round(generated.dailyBudget * 7))}`
                      : ""}
                    .
                  </p>
                </div>
                <Button onClick={applyGenerated} loading={applyMutation.isPending}>
                  Terapkan ke jadwal
                </Button>
              </div>
            </>
          )}
        </section>
      ) : null}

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
          Target gizi muncul setelah profil keluarga diisi atau rekomendasi dibuat di Jelajahi.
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
                  const cellEntries = findEntries(day, slot);
                  const openAdd = () => {
                    setReplaceTarget(null);
                    setPickerQuery("");
                    openPicker({ day, slot });
                  };
                  const openReplace = (entryId: string) => {
                    setReplaceTarget(entryId);
                    setPickerQuery("");
                    openPicker({ day, slot });
                  };
                  return (
                    <td key={slot} className="border-r border-stone-200 px-1.5 py-1.5 align-top last:border-r-0 dark:border-stone-800">
                      {cellEntries.length > 0 ? (
                        <div className="space-y-1">
                          {cellEntries.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex items-start justify-between gap-1 rounded-lg bg-brand-50 px-2 py-1.5 dark:bg-brand-950/40"
                            >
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
                              <div className="flex shrink-0 flex-col">
                                <button
                                  type="button"
                                  onClick={() => openReplace(entry.id)}
                                  title="Ganti hidangan"
                                  aria-label={`Ganti ${entry.recipe.name}`}
                                  className="rounded p-1.5 text-stone-400 transition hover:bg-white hover:text-brand-700 dark:hover:bg-stone-800 dark:hover:text-brand-300"
                                >
                                  <Pencil className="size-3" aria-hidden="true" />
                                </button>
                                <ConfirmButton
                                  intent="ghost"
                                  size="icon"
                                  className="size-7 shrink-0 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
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
                            </div>
                          ))}
                          <div className="flex items-center justify-between gap-1 px-0.5">
                            <button
                              type="button"
                              onClick={openAdd}
                              title="Tambah hidangan ke paket"
                              aria-label={`Tambah hidangan ${MEAL_SLOT_LABELS[slot]} hari ${DAY_LABELS[day]}`}
                              className="flex items-center gap-0.5 rounded px-1 py-1 text-[10px] font-medium text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950/40"
                            >
                              <Plus className="size-3" aria-hidden="true" />
                              Tambah
                            </button>
                            {cellEntries.length > 1 ? (
                              <ConfirmButton
                                intent="ghost"
                                size="sm"
                                className="h-6 px-1 text-[10px] text-stone-500 hover:text-red-600"
                                title="Hapus seluruh paket?"
                                description={`Semua (${cellEntries.length}) hidangan di ${DAY_LABELS[day]}, ${MEAL_SLOT_LABELS[slot]} akan dihapus dari paket.`}
                                confirmLabel="Hapus paket"
                                loading={removeMutation.isPending}
                                onConfirm={() => void removePackage(day, slot, cellEntries)}
                              >
                                Hapus paket
                              </ConfirmButton>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Tambah menu ${MEAL_SLOT_LABELS[slot]}${
                            MEAL_SLOT_HINTS[slot] ? ` ${MEAL_SLOT_HINTS[slot]}` : ""
                          } hari ${DAY_LABELS[day]}`}
                          title="Tambah menu"
                          onClick={openAdd}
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
              setReplaceTarget(null);
              setPickerQuery("");
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{replaceTarget ? "Ganti hidangan" : "Tambah menu"}</DialogTitle>
              <DialogDescription>
                {DAY_LABELS[pickerTarget.day]}, {MEAL_SLOT_LABELS[pickerTarget.slot]}
                {MEAL_SLOT_HINTS[pickerTarget.slot] ? ` ${MEAL_SLOT_HINTS[pickerTarget.slot]}` : ""}.
                {replaceTarget
                  ? " Pilih hidangan pengganti; hidangan lain di paket tetap."
                  : " Hidangan baru ditambahkan ke paket slot ini."}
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
