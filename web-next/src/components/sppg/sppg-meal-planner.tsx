"use client";

import {
  AlertTriangle,
  CalendarCheck,
  Check,
  ClipboardCopy,
  Info,
  Search,
  Sparkles,
  Trash2,
  Utensils,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SppgContextSelector } from "@/components/sppg/sppg-context-selector";
import { useToast } from "@/components/toast";
import {
  Badge,
  Button,
  ButtonLink,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  GlassCard,
  Input,
  Label,
  RupiahInput,
  Select,
  Skeleton,
} from "@/components/ui";
import {
  useApplyMealPlanMutation,
  useGenerateMealPlanMutation,
} from "@/hooks/use-meal-planner";
import { useMealPlanEntryMutations, useSppgMealPlan } from "@/hooks/use-sppg-meal-plan";
import { distributionDaysOf } from "@/schemas/school";
import { useRecipes } from "@/hooks/use-recipes";
import { useSppgPlan } from "@/hooks/use-sppg-plan";
import { useSchools } from "@/hooks/use-schools";
import {
  DAY_LABELS,
  SPPG_BUDGET_PER_PORSI,
  SPPG_COMPONENT_LABELS,
  SPPG_COMPONENTS,
  SPPG_REQUIRED_COMPONENTS,
} from "@/lib/constants";
import { DEFAULT_WEEK_ID } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import type { DayOfWeek, Recipe, SppgComponent, WeeklyMealPlan } from "@/schemas/domain";
import { SERVING_TIME_LABELS, servingTimeOf, type BeneficiaryLevel } from "@/schemas/school";
import { useSppgStore } from "@/stores/sppg-store";

/** Kategori katalog yang mengisi tiap komponen paket MBG. */
const COMPONENT_CATEGORIES: Readonly<Record<SppgComponent, readonly string[]>> = {
  pokok: ["Makanan Utama"],
  hewani: ["Lauk", "Berkuah"],
  nabati: ["Lauk"],
  sayur: ["Sayur"],
  buah: ["Buah", "Camilan"],
  susu: ["Minuman"],
};

/** Saring katalog agar hanya menampilkan bahan yang cocok untuk komponen ini. */
function candidatesFor(recipes: readonly Recipe[], component: SppgComponent): Recipe[] {
  const categories = COMPONENT_CATEGORIES[component];
  return recipes.filter((recipe) => {
    if (!categories.includes(recipe.category)) return false;
    if (component === "nabati") return recipe.isVegetarian === true;
    if (component === "hewani") return recipe.isVegetarian !== true;
    return true;
  });
}

// Backend menyimpan estimatedCost sebagai biaya per porsi, bukan per resep.
const perPortionOf = (recipe: Recipe): number => recipe.estimatedCost;

/** Satu hari paket MBG: 6 komponen, biaya, dan gizi dibanding target AKG. */
function DayCard({
  day,
  servingTime,
  entries,
  studentCount,
  budgetPerPortion,
  targetKcal,
  targetProtein,
  busy,
  onPick,
  onRemoveEntry,
  onFillFromPlan,
  canFillFromPlan,
}: {
  day: DayOfWeek;
  servingTime: "pagi" | "siang";
  entries: Partial<Record<SppgComponent, { recipe: Recipe; entryId: string }>>;
  studentCount: number;
  budgetPerPortion: number | null;
  targetKcal: number;
  targetProtein: number;
  busy: boolean;
  onPick: (day: DayOfWeek, component: SppgComponent) => void;
  onRemoveEntry: (entryId: string) => void;
  onFillFromPlan: (day: DayOfWeek) => void;
  canFillFromPlan: boolean;
}) {
  const filled = SPPG_COMPONENTS.filter((component) => entries[component]);
  const missing = SPPG_REQUIRED_COMPONENTS.filter((component) => !entries[component]);
  const costPerPortion = filled.reduce(
    (total, component) => total + perPortionOf(entries[component]!.recipe),
    0,
  );
  const kcalLengkap =
    filled.length > 0 &&
    filled.every((component) => entries[component]!.recipe.nutrition.calories !== null);
  const proteinLengkap =
    filled.length > 0 &&
    filled.every((component) => entries[component]!.recipe.nutrition.protein !== null);
  const kcal = kcalLengkap
    ? filled.reduce(
        (total, component) => total + (entries[component]!.recipe.nutrition.calories ?? 0),
        0,
      )
    : null;
  const protein = proteinLengkap
    ? filled.reduce(
        (total, component) => total + (entries[component]!.recipe.nutrition.protein ?? 0),
        0,
      )
    : null;
  const overBudget = budgetPerPortion !== null && costPerPortion > budgetPerPortion;
  const complete = missing.length === 0;
  const requiredFilled = SPPG_REQUIRED_COMPONENTS.filter((component) => entries[component]).length;

  return (
    <GlassCard radius="2xl" className="flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-50">
            <CalendarCheck className="size-4 text-brand-600" aria-hidden="true" />
            {DAY_LABELS[day]}
          </h3>
          <p className="mt-0.5 text-[11px] text-stone-500">
            {SERVING_TIME_LABELS[servingTime]} • {studentCount} porsi
          </p>
        </div>
        <Badge tone={complete ? "brand" : "harvest"}>
          {requiredFilled}/{SPPG_REQUIRED_COMPONENTS.length}
        </Badge>
      </div>

      <ul className="mt-3 flex-1 space-y-1.5">
        {SPPG_COMPONENTS.map((component) => {
          const entry = entries[component];
          const required = SPPG_REQUIRED_COMPONENTS.includes(component);
          return (
            <li key={component}>
              {entry ? (
                <div className="rounded-xl border border-white/50 bg-white/50 p-2 dark:border-white/10 dark:bg-stone-900/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-wide text-stone-400 uppercase">
                        {SPPG_COMPONENT_LABELS[component]}
                      </p>
                      <p className="truncate text-xs font-semibold text-stone-800 dark:text-stone-100">
                        {entry.recipe.name}
                      </p>
                      <p className="text-[11px] text-stone-500 tabular-nums">
                        {formatRupiah(Math.round(perPortionOf(entry.recipe) * studentCount))}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center">
                      <Button
                        intent="ghost"
                        size="icon"
                        className="size-9 text-stone-500"
                        aria-label={`Ganti ${SPPG_COMPONENT_LABELS[component]} hari ${DAY_LABELS[day]}`}
                        onClick={() => onPick(day, component)}
                        disabled={busy}
                      >
                        <Search className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        intent="ghost"
                        size="icon"
                        className="size-9 text-red-500"
                        aria-label={`Hapus ${SPPG_COMPONENT_LABELS[component]} hari ${DAY_LABELS[day]}`}
                        onClick={() => onRemoveEntry(entry.entryId)}
                        disabled={busy}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  intent="outline"
                  size="sm"
                  fullWidth
                  className="h-10 justify-between text-xs"
                  aria-label={`Pilih ${SPPG_COMPONENT_LABELS[component]} hari ${DAY_LABELS[day]}`}
                  onClick={() => onPick(day, component)}
                  disabled={busy}
                >
                  <span className="flex items-center gap-1.5">
                    <Utensils className="size-3.5" aria-hidden="true" />
                    {SPPG_COMPONENT_LABELS[component]}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {required ? "wajib" : "opsional"}
                  </span>
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-3 space-y-1 border-t border-white/50 pt-2 text-[11px] dark:border-white/10">
        <p className={cn("flex justify-between tabular-nums", overBudget && "text-red-600 dark:text-red-400")}>
          <span>Biaya/porsi</span>
          <span className="font-semibold">
            {formatRupiah(Math.round(costPerPortion))}
            {budgetPerPortion !== null ? ` / ${formatRupiah(budgetPerPortion)}` : ""}
          </span>
        </p>
        <p className="flex justify-between text-stone-500 tabular-nums">
          <span>Gizi</span>
          <span>
            {kcal === null
              ? "Kalori belum tersedia"
              : `${Math.round(kcal)}/${Math.round(targetKcal)} kkal`}{" "}
            •{" "}
            {protein === null
              ? "protein belum tersedia"
              : `${protein.toFixed(1)}/${targetProtein.toFixed(1)} g`}
          </span>
        </p>
        {canFillFromPlan ? (
          <Button
            intent="ghost"
            size="sm"
            className="mt-1 h-9 w-full justify-start px-2 text-[11px]"
            onClick={() => onFillFromPlan(day)}
            disabled={busy}
          >
            <Sparkles className="size-3.5" aria-hidden="true" /> Isi dari rekomendasi
          </Button>
        ) : null}
      </div>
    </GlassCard>
  );
}

/** Meal Planner SPPG — paket MBG sekali makan per hari, Senin–Jumat. */
export function SppgMealPlanner() {
  const rows = useSppgStore((state) => state.rows);
  const label = useSppgStore((state) => state.label);
  const schoolId = useSppgStore((state) => state.schoolId);
  const groupId = useSppgStore((state) => state.groupId);
  const budgetPerPortion = useSppgStore((state) => state.budgetPerPortion);
  const setContext = useSppgStore((state) => state.setContext);

  const recipesQuery = useRecipes();
  const schoolsQuery = useSchools();
  const planQuery = useSppgMealPlan(DEFAULT_WEEK_ID, schoolId, groupId);
  const { assign, remove, copy, isBusy } = useMealPlanEntryMutations(DEFAULT_WEEK_ID);
  const generateMutation = useGenerateMealPlanMutation();
  const applyMutation = useApplyMealPlanMutation(DEFAULT_WEEK_ID);
  const toast = useToast();
  const [generated, setGenerated] = useState<WeeklyMealPlan | null>(null);
  const [applyMode, setApplyMode] = useState<"replace" | "fill_empty">("replace");

  const school = schoolsQuery.data?.find((item) => String(item.id) === schoolId) ?? null;
  const distributionDays = distributionDaysOf(school?.includeSaturday ?? false);
  const distributionLabel =
    distributionDays.length > 5 ? "Senin–Sabtu" : "Senin–Jumat";

  const group = rows[0] ?? null;
  const studentCount = group?.studentCount ?? 0;
  const level: BeneficiaryLevel = group?.level ?? "sd_1_3";
  const servingTime = servingTimeOf(level);
  const defaultBudget = SPPG_BUDGET_PER_PORSI[level];
  const [budgetDraft, setBudgetDraft] = useState(String(defaultBudget));
  const [appliedBudget, setAppliedBudget] = useState<number>(defaultBudget);
  const activeBudget = appliedBudget > 0 ? appliedBudget : defaultBudget;

  useEffect(() => {
    const initial = budgetPerPortion ?? SPPG_BUDGET_PER_PORSI[level];
    setBudgetDraft(String(Math.round(initial)));
    setAppliedBudget(initial);
  }, [budgetPerPortion, level, schoolId, groupId]);

  useEffect(() => {
    setGenerated(null);
  }, [schoolId, groupId]);

  const terapkanBudget = (value: number) => {
    const bulat = Math.round(value);
    if (!Number.isFinite(bulat) || bulat <= 0) return;
    setBudgetDraft(String(bulat));
    setAppliedBudget(bulat);
    setGenerated(null);
    if (schoolId) {
      setContext({ rows, label, budgetPerPortion: bulat, schoolId, groupId });
    }
  };

  const recommendation = useSppgPlan(
    schoolId && group
      ? {
          name: label.split(" • ")[0] ?? "SPPG",
          region: "Kabupaten Madiun",
          allergies: [],
          groups: [
            {
              level,
              studentCount,
              budgetPerPortion: activeBudget,
            },
          ],
        }
      : null,
  );
  const recommended = recommendation.data?.groups[0] ?? null;

  const [target, setTarget] = useState<{ day: DayOfWeek; component: SppgComponent } | null>(null);
  const [search, setSearch] = useState("");
  const [salin, setSalin] = useState(false);
  const [salinFrom, setSalinFrom] = useState<DayOfWeek>("senin");
  const [salinTo, setSalinTo] = useState<DayOfWeek>("selasa");


  const byDay = useMemo(() => {
    const map = {} as Record<
      DayOfWeek,
      Partial<Record<SppgComponent, { recipe: Recipe; entryId: string }>>
    >;
    for (const day of distributionDays) map[day] = {};
    for (const entry of planQuery.data?.entries ?? []) {
      if (!entry.component) continue;
      map[entry.day][entry.component] = { recipe: entry.recipe, entryId: entry.id };
    }
    return map;
  }, [planQuery.data, distributionDays]);

  const plannedDays = distributionDays.filter(
    (day) => Object.keys(byDay[day] ?? {}).length > 0,
  ).length;
  const totalCost = distributionDays.reduce(
    (total, day) =>
      total +
      Object.values(byDay[day] ?? {}).reduce(
        (sum, item) => sum + (item ? perPortionOf(item.recipe) * studentCount : 0),
        0,
      ),
    0,
  );

  const candidates = useMemo(() => {
    if (!target) return [];
    const list = candidatesFor(recipesQuery.data ?? [], target.component);
    const query = search.trim().toLowerCase();
    return query ? list.filter((recipe) => recipe.name.toLowerCase().includes(query)) : list;
  }, [recipesQuery.data, target, search]);

  const assignComponent = (
    day: DayOfWeek,
    component: SppgComponent,
    recipeId: string,
    note = "",
  ) =>
    assign.mutateAsync({
      weekId: DEFAULT_WEEK_ID,
      day,
      slot: servingTime === "pagi" ? "sarapan" : "makan-siang",
      recipeId,
      note,
      schoolId,
      groupId,
      component,
    });

  const fillDayFromPlan = async (day: DayOfWeek) => {
    if (!recommended) return;
    for (const item of recommended.items) {
      const component = SPPG_COMPONENTS.find((value) => value === item.slot);
      if (!component) continue;
      await assignComponent(day, component, String(item.recipeId));
    }
  };

  const recipeName = (id: number): string =>
    (recipesQuery.data ?? []).find((recipe) => Number(recipe.id) === id)?.name ??
    `Menu #${id}`;

  const runGenerateWeek = () => {
    if (!schoolId || !groupId) return;
    generateMutation.mutate(
      {
        weekId: DEFAULT_WEEK_ID,
        scope: "sppg",
        schoolId,
        groupId,
        budgetPerPortion: activeBudget,
      },
      {
        onSuccess: (data) => setGenerated(data),
        onError: () => setGenerated(null),
      },
    );
  };

  const applyGeneratedWeek = () => {
    if (!schoolId || !groupId) return;
    applyMutation.mutate(
      {
        weekId: DEFAULT_WEEK_ID,
        scope: "sppg",
        schoolId,
        groupId,
        budgetPerPortion: activeBudget,
        mode: applyMode,
      },
      {
        onSuccess: (result) => {
          setGenerated(null);
          toast.notify(
            "success",
            result.saved > 0
              ? `${result.saved} komponen paket ditambahkan ke jadwal pekan ini.`
              : "Tidak ada hari atau komponen kosong yang perlu diisi.",
          );
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-5">
        <h2 className="mb-4 text-sm font-bold text-stone-800 dark:text-stone-100">
          Konteks Rencana
        </h2>
        <SppgContextSelector />
        {group ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
            <Info className="size-3.5" aria-hidden="true" />
            <span>{label}</span>
            <Badge tone="brand">{SERVING_TIME_LABELS[servingTime]}</Badge>
            <span>{studentCount} porsi per hari distribusi</span>
          </p>
        ) : null}
        {group ? (
          <div className="mt-4 rounded-xl border border-stone-200/70 p-3 dark:border-stone-800">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,18rem)_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="sppg-planner-budget">Batas anggaran per porsi</Label>
                <RupiahInput
                  id="sppg-planner-budget"
                  value={budgetDraft}
                  onChange={setBudgetDraft}
                  placeholder={String(defaultBudget)}
                />
              </div>
              <Button
                intent="secondary"
                onClick={() => terapkanBudget(Number(budgetDraft))}
                disabled={!budgetDraft || Number(budgetDraft) <= 0 || Number(budgetDraft) === activeBudget}
              >
                Terapkan anggaran
              </Button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              Dipakai untuk menghitung rekomendasi dan membandingkan biaya paket.{" "}
              {schoolId ? (
                <ButtonLink
                  href={`/sppg/schools/${schoolId}`}
                  intent="ghost"
                  size="sm"
                  className="h-auto min-h-0 px-1 py-0 align-baseline text-xs font-semibold text-brand-700"
                >
                  Ubah permanen di Data Sekolah
                </ButtonLink>
              ) : null}
            </p>
          </div>
        ) : null}
      </GlassCard>

      {!schoolId || !group ? (
        schoolsQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            <p role="status" className="sr-only">
              Memuat konteks sekolah…
            </p>
            {distributionDays.map((day) => (
              <Skeleton key={day} className="h-80 w-full" />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada konteks rencana"
            description="Pilih sekolah dan kelompok penerima di atas. Rencana selalu terikat pada satu kelompok agar porsi, anggaran, dan gizi tidak tercampur."
          />
        )
      ) : planQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          <p role="status" className="sr-only">
            Memuat rencana menu…
          </p>
          {distributionDays.map((day) => (
            <Skeleton key={day} className="h-80 w-full" />
          ))}
        </div>
      ) : planQuery.isError ? (
        <ErrorState
          title="Gagal memuat rencana menu"
          message={
            planQuery.error instanceof Error ? planQuery.error.message : "Terjadi kesalahan."
          }
          action={
            <Button intent="secondary" onClick={() => void planQuery.refetch()}>
              Muat ulang
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-stone-500">
                {plannedDays}/{distributionDays.length} hari terisi • {distributionDays.length} hari
                distribusi ({distributionLabel})
              </p>
              <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                Estimasi biaya pekan: {formatRupiah(Math.round(totalCost))}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                intent="primary"
                onClick={runGenerateWeek}
                loading={generateMutation.isPending}
                disabled={!schoolId || !groupId || applyMutation.isPending}
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Susun pekan otomatis
              </Button>
              <Button
                intent="outline"
                onClick={() => {
                  setSalinFrom(distributionDays.find((day) => Object.keys(byDay[day] ?? {}).length > 0) ?? "senin");
                  setSalin(true);
                }}
              >
                <ClipboardCopy className="size-4" aria-hidden="true" /> Salin hari
              </Button>
              <ButtonLink intent="harvest" href="/sppg/shopping-list">
                Daftar Belanja
              </ButtonLink>
            </div>
          </div>

          {generateMutation.isError ? (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {generateMutation.error instanceof Error
                ? generateMutation.error.message
                : "Gagal menyusun rencana pekan."}
            </p>
          ) : null}

          {generated ? (
            <GlassCard className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-stone-800 dark:text-stone-100">
                    Pratinjau rencana pekan
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500">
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
                    {generated.reason ??
                      "Rencana pekan belum bisa disusun untuk anggaran kelompok ini."}
                  </p>
                  {generated.suggestion ? <p>{generated.suggestion}</p> : null}
                  {generated.minimumBudget !== null ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <p>
                        Saran anggaran minimum:{" "}
                        <strong className="tabular-nums">
                          {formatRupiah(Math.ceil(generated.minimumBudget))}
                        </strong>
                        .
                      </p>
                      <Button
                        size="sm"
                        intent="secondary"
                        onClick={() => {
                          terapkanBudget(Math.ceil(generated.minimumBudget ?? activeBudget));
                        }}
                      >
                        Pakai anggaran minimum
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {generated.days.map((day) => (
                      <div
                        key={day.day}
                        className="rounded-lg border border-white/50 bg-white/50 px-3 py-2 text-xs dark:border-white/10 dark:bg-stone-900/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-stone-800 dark:text-stone-100">
                            {DAY_LABELS[day.day]}
                          </p>
                          <p className="text-stone-500 tabular-nums">
                            {formatRupiah(Math.round(day.costPerDay))}
                          </p>
                        </div>
                        <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-300">
                          {day.items
                            .map(
                              (item) =>
                                `${item.component ? SPPG_COMPONENT_LABELS[item.component] : ""}: ${recipeName(item.recipeId)}`,
                            )
                            .join(" • ")}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-col gap-3 border-t border-white/50 pt-3 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1.5">
                      <Label htmlFor="sppg-apply-mode">Cara menerapkan</Label>
                      <Select
                        id="sppg-apply-mode"
                        value={applyMode}
                        onChange={(event) =>
                          setApplyMode(event.target.value as "replace" | "fill_empty")
                        }
                      >
                        <option value="replace">Ganti semua rencana pekan ini</option>
                        <option value="fill_empty">Isi komponen yang masih kosong</option>
                      </Select>
                      <p className="text-[11px] text-stone-500">
                        Total estimasi biaya pekan:{" "}
                        {formatRupiah(Math.round(generated.totalCost))}.
                      </p>
                    </div>
                    <Button onClick={applyGeneratedWeek} loading={applyMutation.isPending}>
                      Terapkan ke jadwal
                    </Button>
                  </div>
                </>
              )}
            </GlassCard>
          ) : null}

          {applyMutation.isError ? (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {applyMutation.error instanceof Error
                ? applyMutation.error.message
                : "Gagal menerapkan rencana pekan."}
            </p>
          ) : null}

          {recommendation.data && recommendation.data.status !== "ok" ? (
            <GlassCard tone="subtle" className="border-harvest-300/60 p-4">
              <p className="flex items-start gap-2 text-xs text-harvest-900 dark:text-harvest-100">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-harvest-600" aria-hidden="true" />
                <span>
                  Rekomendasi otomatis belum bisa disusun untuk kelompok ini.
                  {recommendation.data.reason ? ` ${recommendation.data.reason}.` : ""}{" "}
                  {recommendation.data.warnings.join(" ")} Atur batas anggaran per porsi di atas,
                  atau pilih komponen secara manual di bawah.
                </span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {recommended?.minimumBudget ? (
                  <Button
                    size="sm"
                    intent="secondary"
                    className="min-h-10"
                    onClick={() => terapkanBudget(recommended.minimumBudget ?? activeBudget)}
                  >
                    Pakai anggaran minimum {formatRupiah(Math.ceil(recommended.minimumBudget))}
                  </Button>
                ) : null}
                {schoolId ? (
                  <ButtonLink
                    href={`/sppg/schools/${schoolId}`}
                    size="sm"
                    intent="outline"
                    className="min-h-10"
                  >
                    Atur Pagu di Data Sekolah
                  </ButtonLink>
                ) : null}
              </div>
            </GlassCard>
          ) : recommended && !recommended.withinBudget ? (
            <GlassCard tone="subtle" className="border-harvest-300/60 p-4">
              <p className="flex items-start gap-2 text-xs text-harvest-900 dark:text-harvest-100">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-harvest-600" aria-hidden="true" />
                Rekomendasi mesin melebihi batas anggaran kelompok ini (
                {formatRupiah(Math.round(recommended.costPerPortion))} dari{" "}
                {formatRupiah(recommended.budgetPerPortion)} per porsi). Ganti komponen yang mahal
                sebelum menyalin ke pekan.
              </p>
            </GlassCard>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {distributionDays.map((day) => (
              <DayCard
                key={day}
                day={day}
                servingTime={servingTime}
                entries={byDay[day] ?? {}}
                studentCount={studentCount}
                budgetPerPortion={activeBudget}
                targetKcal={recommended?.targetKcal ?? 0}
                targetProtein={recommended?.targetProtein ?? 0}
                busy={isBusy}
                onPick={(value, component) => {
                  setSearch("");
                  setTarget({ day: value, component });
                }}
                onRemoveEntry={(entryId) => remove.mutate(entryId)}
                onFillFromPlan={(value) => void fillDayFromPlan(value)}
                canFillFromPlan={Boolean(recommended?.items.length)}
              />
            ))}
          </div>

          <p className="text-xs leading-relaxed text-stone-500">
            {distributionDays.length > 5
              ? "Sekolah ini masuk hari Sabtu. Minggu bukan hari distribusi: dipakai untuk penerimaan bahan dan pemeriksaan mutu."
              : "Sabtu dan Minggu bukan hari distribusi: dipakai untuk penerimaan bahan dan pemeriksaan mutu."}{" "}
            Rencana tersimpan otomatis dan tetap ada setelah halaman dimuat ulang.
          </p>
        </>
      )}

      {target ? (
        <Dialog open onOpenChange={(open) => (open ? undefined : setTarget(null))}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{SPPG_COMPONENT_LABELS[target.component]}</DialogTitle>
              <DialogDescription>
                {DAY_LABELS[target.day]} • {SERVING_TIME_LABELS[servingTime]} • {studentCount}{" "}
                porsi
              </DialogDescription>
            </DialogHeader>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <Input
                className="pl-9"
                placeholder="Cari menu…"
                aria-label="Cari menu"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {recipesQuery.isPending ? (
              <div className="space-y-2" aria-busy="true">
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : candidates.length === 0 ? (
              <p className="rounded-xl bg-stone-50 px-3 py-4 text-center text-xs text-stone-500 dark:bg-stone-900/40">
                Belum ada menu untuk komponen ini. Tambahkan lewat halaman admin katalog.
              </p>
            ) : (
              <ul className="max-h-80 space-y-2 overflow-y-auto">
                {candidates.map((recipe) => {
                  const perPortion = perPortionOf(recipe);
                  const over =
                    budgetPerPortion !== null && perPortion > budgetPerPortion;
                  return (
                    <li key={recipe.id}>
                      <button
                        type="button"
                        onClick={() => {
                          void assignComponent(target.day, target.component, recipe.id);
                          setTarget(null);
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/50 bg-white/40 px-3 py-2.5 text-left hover:border-brand-400 dark:border-white/10 dark:bg-stone-900/30"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-stone-800 dark:text-stone-100">
                            {recipe.name}
                          </span>
                          <span className="block text-xs text-stone-500">
                            {formatRupiah(Math.round(perPortion))}/porsi •{" "}
                            {recipe.nutrition.protein === null
                              ? "Protein belum tersedia"
                              : `${recipe.nutrition.protein} g protein`}
                          </span>
                        </span>
                        <Badge tone={over ? "danger" : "brand"}>
                          {formatRupiah(Math.round(perPortion * studentCount))}
                        </Badge>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </DialogContent>
        </Dialog>
      ) : null}

      <Dialog open={salin} onOpenChange={setSalin}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salin paket satu hari</DialogTitle>
            <DialogDescription>
              Menu hari tujuan akan diganti seluruhnya. Hanya berlaku untuk kelompok ini.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="salin-dari">Dari hari</Label>
              <Select
                id="salin-dari"
                value={salinFrom}
                onChange={(event) => setSalinFrom(event.target.value as DayOfWeek)}
              >
                {distributionDays.map((day) => (
                  <option key={day} value={day}>
                    {DAY_LABELS[day]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="salin-ke">Ke hari</Label>
              <Select
                id="salin-ke"
                value={salinTo}
                onChange={(event) => setSalinTo(event.target.value as DayOfWeek)}
              >
                {distributionDays.map((day) => (
                  <option key={day} value={day}>
                    {DAY_LABELS[day]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button intent="outline" onClick={() => setSalin(false)}>
              Batal
            </Button>
            <Button
              loading={copy.isPending}
              disabled={salinFrom === salinTo}
              onClick={() => {
                copy.mutate(
                  {
                    weekId: DEFAULT_WEEK_ID,
                    fromDay: salinFrom,
                    toDay: salinTo,
                    schoolId,
                    groupId,
                  },
                  { onSuccess: () => setSalin(false) },
                );
              }}
            >
              <Check className="size-4" aria-hidden="true" /> Salin
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
