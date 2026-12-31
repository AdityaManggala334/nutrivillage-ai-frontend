"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PlanExplanation } from "@/components/plan-explanation";
import { DailyNutritionSummary } from "@/components/daily-nutrition-summary";
import { PemenuhanLegend } from "@/components/explore/gizi-bar";
import {
  AlertTriangle,
  Apple,
  Banana,
  Banknote,
  Bean,
  Beef,
  BicepsFlexed,
  Calendar,
  Candy,
  Carrot,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Citrus,
  Cookie,
  Drumstick,
  Egg,
  Fish,
  Flame,
  GlassWater,
  Info,
  Leaf,
  Milk,
  Moon,
  Nut,
  Plus,
  Receipt,
  RefreshCw,
  Salad,
  Shrimp,
  Sun,
  Sunrise,
  Target,
  TriangleAlert,
  UtensilsCrossed,
  Wallet,
  Wheat,
  Zap,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useRecipes } from "@/hooks/use-recipes";
import { cn, formatNumber, formatRupiah } from "@/lib/utils";
import {
  formatKcal,
  formatRupiahAtau,
  labelStatusAnggaran,
  labelStatusEnergi,
  statusKandidatLabel,
  statusKandidatTone,
} from "@/lib/session-display";
import {
  formatFaktorEkuivalen,
  formatPurchaseWeight,
} from "@/lib/shopping-display";
import type { Recipe } from "@/schemas/domain";
import type { MealItem, MealPlan } from "@/schemas/meal-plan";
import { labelKualitasData } from "@/lib/nutrition-display";
import { tampilanBahan } from "@/lib/ingredient-display";

const SLOT_LABELS: Readonly<Record<string, string>> = {
  pokok: "Pokok",
  hewani: "Hewani",
  nabati: "Nabati",
  sayur: "Sayur",
  buah: "Buah",
  susu: "Susu",
  selingan: "Selingan",
  hidangan: "Hidangan",
};

type PillTone = "green" | "red" | "amber" | "sky" | "slate";

const PILL_TONE: Readonly<Record<PillTone, string>> = {
  green:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  red: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function Pill({
  tone,
  icon: Icon,
  children,
}: {
  readonly tone: PillTone;
  readonly icon?: typeof Flame;
  readonly children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        PILL_TONE[tone],
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

const COMPONENT_BADGE_TONE: Readonly<Record<string, string>> = {
  pokok: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  hewani: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  nabati: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  sayur:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  buah: "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  susu: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  selingan:
    "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  hidangan: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const COMPONENT_THUMB: Readonly<
  Record<string, { readonly bg: string; readonly icon: typeof Flame }>
> = {
  pokok: { bg: "from-sky-100 to-amber-50 text-sky-700", icon: Wheat },
  hewani: { bg: "from-rose-100 to-orange-50 text-rose-700", icon: Drumstick },
  nabati: { bg: "from-amber-100 to-yellow-50 text-amber-700", icon: Bean },
  sayur: { bg: "from-emerald-100 to-lime-50 text-emerald-700", icon: Salad },
  buah: { bg: "from-orange-100 to-rose-50 text-orange-600", icon: Apple },
  susu: { bg: "from-sky-100 to-blue-50 text-sky-700", icon: Milk },
  selingan: { bg: "from-violet-100 to-fuchsia-50 text-violet-700", icon: Cookie },
  hidangan: {
    bg: "from-slate-100 to-slate-50 text-slate-600",
    icon: UtensilsCrossed,
  },
};

function IkonBahan({ kode, className }: { readonly kode: string; readonly className?: string }) {
  const kelas = cn("size-4 shrink-0", className);
  switch (kode) {
    case "egg":
      return <Egg className={kelas} aria-hidden="true" />;
    case "milk":
      return <Milk className={kelas} aria-hidden="true" />;
    case "bean":
      return <Bean className={kelas} aria-hidden="true" />;
    case "chicken":
      return <Drumstick className={kelas} aria-hidden="true" />;
    case "meat":
      return <Beef className={kelas} aria-hidden="true" />;
    case "fish":
      return <Fish className={kelas} aria-hidden="true" />;
    case "shrimp":
      return <Shrimp className={kelas} aria-hidden="true" />;
    case "wheat":
      return <Wheat className={kelas} aria-hidden="true" />;
    case "carrot":
      return <Carrot className={kelas} aria-hidden="true" />;
    case "citrus":
      return <Citrus className={kelas} aria-hidden="true" />;
    case "banana":
      return <Banana className={kelas} aria-hidden="true" />;
    case "apple":
      return <Apple className={kelas} aria-hidden="true" />;
    case "candy":
      return <Candy className={kelas} aria-hidden="true" />;
    case "flame":
      return <Flame className={kelas} aria-hidden="true" />;
    case "droplet":
      return <GlassWater className={kelas} aria-hidden="true" />;
    case "leaf":
      return <Leaf className={kelas} aria-hidden="true" />;
    case "nut":
      return <Nut className={kelas} aria-hidden="true" />;
    case "salad":
      return <Salad className={kelas} aria-hidden="true" />;
    case "protein":
      return <Drumstick className={kelas} aria-hidden="true" />;
    default:
      return <UtensilsCrossed className={kelas} aria-hidden="true" />;
  }
}

function MealSessionIcon({ slot }: { readonly slot: string }) {
  const key = slot.toLowerCase().replace(/_/g, "-");
  if (key.includes("sarapan")) {
    return <Sunrise className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />;
  }
  if (key.includes("siang")) {
    return <Sun className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />;
  }
  if (key.includes("malam")) {
    return <Moon className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />;
  }
  if (key.includes("selingan")) {
    return <Cookie className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />;
  }
  return <UtensilsCrossed className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />;
}

function MealThumbnail({
  item,
  recipe,
}: {
  readonly item: MealItem;
  readonly recipe?: Recipe;
}) {
  const thumb = COMPONENT_THUMB[item.slot] ?? {
    bg: "from-slate-100 to-slate-50 text-slate-600",
    icon: UtensilsCrossed,
  };
  if (recipe?.imageUrl) {
    return (
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
        <Image
          src={recipe.imageUrl}
          alt={recipe.imageAlt || item.name}
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>
    );
  }
  const Icon = thumb.icon;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br",
        thumb.bg,
      )}
    >
      <Icon className="size-7" strokeWidth={1.75} />
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.55),transparent_60%)]" />
    </div>
  );
}

function qualityTextTone(status: string | null | undefined): string {
  if (status === "verified" || status === "reviewed") return "text-emerald-600 dark:text-emerald-400";
  if (status === "estimated" || status === "unverified") return "text-amber-600 dark:text-amber-400";
  return "text-slate-500 dark:text-slate-400";
}

function qualityBadgeTone(status: string | null | undefined): PillTone {
  if (status === "verified" || status === "reviewed") return "green";
  if (status === "estimated" || status === "unverified") return "amber";
  return "slate";
}

const ENERGY_RING_RADIUS = 24;
const ENERGY_RING_CIRCUMFERENCE = 2 * Math.PI * ENERGY_RING_RADIUS;
const clampRatio = (value: number): number => Math.min(1, Math.max(0, value));

function nutrisiTersedia(
  item: MealItem,
  kunci: "kalori" | "protein",
  nilai: number,
  format: (n: number) => string,
): string {
  const meta = item.nutritionQuality?.[kunci];
  if (meta && (meta.status === "unknown" || meta.status === "not_available" || meta.value === null)) {
    return "Belum tersedia";
  }
  return format(nilai);
}

function labelKualitasItem(item: MealItem, kunci: "kalori" | "protein" | "serat"): string | null {
  const meta = item.nutritionQuality?.[kunci];
  return meta ? labelKualitasData(meta.status) : null;
}

function hasFamilyAllocation(meal: MealPlan["meals"][number]): boolean {
  return meal.budgetTargetSlot != null
    || meal.actualCostSlot != null
    || meal.remainingBudgetSlot != null
    || meal.targetEnergiKcal != null
    || meal.aktualEnergiKcal != null
    || meal.shortfallEnergiKcal != null
    || meal.budgetStatus != null
    || meal.energyStatus != null;
}

export interface MealPlanResultsProps {
  readonly plan: MealPlan;
  /** Tampilan ringkas untuk dashboard (tanpa daftar belanja & target anggota). */
  readonly compact?: boolean;
  /** Bila diisi, tiap komponen punya tombol "Jadwalkan" ke Meal Planner. */
  readonly onPlanItem?: (item: MealItem, slot: string) => void;
}

/** FR-10: hasil berupa PAKET makan per waktu, lengkap dengan biaya & peringatan. */
export function MealPlanResults({
  plan,
  compact = false,
  onPlanItem,
}: MealPlanResultsProps) {
  const recipesQuery = useRecipes();
  const recipeById = new Map(
    (recipesQuery.data ?? []).map((recipe) => [String(recipe.id), recipe]),
  );
  const infeasible = plan.status === "infeasible";
  const meals = compact && !infeasible ? plan.meals.slice(0, 2) : plan.meals;
  const warningList = plan.warnings.slice(
    0,
    compact && !infeasible ? 2 : plan.warnings.length,
  );

  return (
    <div className="space-y-5">
      {infeasible ? (
        <div className="glass-subtle rounded-2xl p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
            <AlertTriangle className="size-4" aria-hidden="true" />
            Paket belum bisa disusun lengkap
          </p>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
            {plan.reason ?? "Data menu belum mencukupi."}
          </p>
          {plan.suggestion ? (
            <p className="mt-2 text-sm font-medium text-stone-800 dark:text-stone-100">
              Saran: {plan.suggestion}
            </p>
          ) : null}
          {plan.minimumDibutuhkan !== null && plan.minimumDibutuhkan !== undefined ? (
            <p className="mt-2 text-xs font-medium text-stone-700 dark:text-stone-300">
              Minimum yang dibutuhkan: {formatRupiah(plan.minimumDibutuhkan)}
            </p>
          ) : null}
          {plan.slotDitinggalkan?.length ? (
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">
              Slot tanpa kandidat: {plan.slotDitinggalkan.join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="glass rounded-2xl p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
              {infeasible
                ? `Sesi makan yang tersedia (${plan.meals.length})`
                : `Paket makan ${plan.meals.length} waktu`}
            </p>
            <p className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-50">
              {formatRupiah(plan.totalDailyCost)}{" "}
              <span className="text-sm font-medium text-stone-500">
                {infeasible ? "biaya sesi terpilih" : "/ hari"} dari{" "}
                {formatRupiah(plan.dailyBudget)}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {infeasible ? (
              <Badge tone="danger">Rencana belum lengkap</Badge>
            ) : (
              <Badge tone={plan.withinBudget ? "brand" : "danger"}>
                {plan.withinBudget ? "Dalam anggaran" : "Melebihi anggaran"}
              </Badge>
            )}
            <Badge tone="neutral">
              {plan.requiredSlots.length} slot wajib
            </Badge>
          </div>
        </div>

        {plan.target.members.length ? (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-stone-500">
              Target gizi per anggota ({plan.target.members.length} orang)
            </summary>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {plan.target.members.map((member) => (
                <li key={member.name} className="text-xs text-stone-600 dark:text-stone-300">
                  <span className="font-semibold text-stone-800 dark:text-stone-100">
                    {member.name}
                  </span>{" "}
                  · {member.age} th · {member.bmi} BMI · {member.nutritionStatus} ·{" "}
                  {Math.round(member.energy)} kkal ({member.basis})
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>

      {warningList.length || plan.adjustments.length ? (
        <ul className="space-y-1.5 rounded-xl bg-harvest-50 p-4 text-xs leading-relaxed text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100">
          {[...plan.adjustments, ...warningList].map((message) => (
            <li key={message} className="flex gap-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {!compact && plan.status === "ok" && plan.meals.some((meal) => meal.summary) ? (
        <PemenuhanLegend />
      ) : null}

      <div className="flex flex-col gap-4">
        {meals.map((meal) => {
          const summary = meal.summary;
          const budgetStatus = meal.budgetStatus;
          const budgetWithin = budgetStatus === "dalam_anggaran";
          const budgetOver = budgetStatus === "melebihi_anggaran";
          const budgetTone: PillTone = budgetWithin ? "green" : budgetOver ? "red" : "slate";
          const budgetBadgeIcon = budgetWithin ? Check : budgetOver ? TriangleAlert : Info;
          const budgetRatio =
            meal.budgetTargetSlot != null &&
            meal.budgetTargetSlot > 0 &&
            meal.actualCostSlot != null
              ? clampRatio(meal.actualCostSlot / meal.budgetTargetSlot)
              : 0;
          const remainingNegative =
            meal.remainingBudgetSlot != null && meal.remainingBudgetSlot < 0;

          const energyStatus = meal.energyStatus;
          const energyMet = energyStatus === "terpenuhi";
          const energyLow = energyStatus === "tidak_terpenuhi";
          const energyTone: PillTone = energyMet ? "green" : energyLow ? "amber" : "slate";
          const energyBadgeIcon = energyMet ? Check : energyLow ? TriangleAlert : Info;
          const energyRatio =
            meal.targetEnergiKcal != null &&
            meal.targetEnergiKcal > 0 &&
            meal.aktualEnergiKcal != null
              ? clampRatio(meal.aktualEnergiKcal / meal.targetEnergiKcal)
              : 0;
          const energyRingClass = energyMet
            ? "stroke-emerald-500"
            : energyLow
              ? "stroke-amber-500"
              : "stroke-slate-300 dark:stroke-slate-600";
          const energyIconClass = energyMet
            ? "text-emerald-600 dark:text-emerald-400"
            : energyLow
              ? "text-amber-500 dark:text-amber-400"
              : "text-slate-500 dark:text-slate-400";
          const energyBarClass = energyMet
            ? "bg-emerald-500"
            : energyLow
              ? "bg-amber-500"
              : "bg-slate-400";
          const energyHighlightClass = energyMet
            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
            : energyLow
              ? "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              : "bg-slate-50 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300";
          const shortfallText =
            meal.shortfallEnergiKcal == null
              ? "Belum dapat dihitung"
              : meal.shortfallEnergiKcal > 0
                ? `-${formatNumber(meal.shortfallEnergiKcal)} kkal`
                : formatKcal(meal.shortfallEnergiKcal);

          const energyPct = summary?.energyPct ?? null;
          const energyPillTone: PillTone =
            energyPct == null
              ? "slate"
              : energyPct < 80
                ? "red"
                : energyPct > 160
                  ? "amber"
                  : "sky";
          const energyPillIcon = energyPct != null && energyPct < 80 ? CircleAlert : Zap;

          const kaloriQualityStatus = summary?.nutritionQuality?.kalori?.status;
          const nutritionPillTone = qualityBadgeTone(kaloriQualityStatus);
          const nutritionPillIcon =
            nutritionPillTone === "green"
              ? CircleCheck
              : nutritionPillTone === "amber"
                ? TriangleAlert
                : Info;

          return (
            <article
              key={meal.slot || meal.label}
              className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                    <MealSessionIcon slot={meal.slot} />
                    <span>
                      {meal.label}
                      {/* Dua slot selingan memakai label sama; pagi/sore hanya penanda kecil. */}
                      {meal.slot === "selingan_pagi" || meal.slot === "selingan_sore" ? (
                        <span className="ml-1 text-xs font-medium text-slate-400">
                          {meal.slot === "selingan_pagi" ? "pagi" : "sore"}
                        </span>
                      ) : null}
                    </span>
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                    Per porsi ekuivalen
                  </p>
                </div>
                {summary ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm tabular-nums">
                    <Banknote className="size-4" aria-hidden="true" />
                    {formatRupiah(summary.cost)}
                  </span>
                ) : (
                  <Badge tone={statusKandidatTone(meal.candidateStatus)}>
                    {statusKandidatLabel(meal.candidateStatus)}
                  </Badge>
                )}
              </header>

              {summary ? (
                <div className="flex flex-wrap items-center gap-2">
                  {meal.candidateStatus === "terpilih" ? (
                    <Pill tone="green" icon={Check}>
                      Kandidat terpilih
                    </Pill>
                  ) : null}
                  <Pill tone={energyPillTone} icon={energyPillIcon}>
                    Energi {energyPct != null ? `${Math.round(energyPct)}%` : "—"}
                  </Pill>
                  <Pill tone="sky" icon={BicepsFlexed}>
                    Protein {summary.proteinPct != null ? `${Math.round(summary.proteinPct)}%` : "—"}
                  </Pill>
                  <Pill tone={nutritionPillTone} icon={nutritionPillIcon}>
                    Gizi:{" "}
                    {kaloriQualityStatus
                      ? labelKualitasData(kaloriQualityStatus)
                      : "Belum diketahui"}
                  </Pill>
                  {summary.compliant ? (
                    <Pill tone="green" icon={CircleCheck}>
                      GGL aman
                    </Pill>
                  ) : (
                    <Pill tone="red" icon={CircleAlert}>
                      GGL tinggi
                    </Pill>
                  )}
                </div>
              ) : null}

              {hasFamilyAllocation(meal) ? (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  <section
                    aria-label="Anggaran keluarga"
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <Wallet className="size-4" aria-hidden="true" />
                        </span>
                        Anggaran Keluarga
                      </p>
                      <Pill tone={budgetTone} icon={budgetBadgeIcon}>
                        {labelStatusAnggaran(budgetStatus)}
                      </Pill>
                    </div>

                    <div className="mt-3.5 flex items-baseline justify-between gap-2 text-xs tabular-nums">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                        {formatRupiahAtau(meal.actualCostSlot, "—")}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatRupiahAtau(meal.budgetTargetSlot, "—")}
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(budgetRatio * 100)}
                      aria-label={`Pemakaian anggaran sesi: ${Math.round(budgetRatio * 100)}%`}
                    >
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-500",
                          budgetOver
                            ? "bg-red-500"
                            : budgetWithin
                              ? "bg-emerald-500"
                              : "bg-slate-400",
                        )}
                        style={{ width: `${budgetRatio * 100}%` }}
                      />
                    </div>

                    <dl className="mt-3 space-y-1.5 text-xs tabular-nums">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Target className="size-3.5" aria-hidden="true" />
                          Target Sesi
                        </dt>
                        <dd className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatRupiahAtau(meal.budgetTargetSlot)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Receipt className="size-3.5" aria-hidden="true" />
                          Biaya Aktual
                        </dt>
                        <dd className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatRupiahAtau(meal.actualCostSlot, "Belum dapat dihitung")}
                        </dd>
                      </div>
                    </dl>

                    <div
                      className={cn(
                        "mt-3 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums",
                        remainingNegative
                          ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                          : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
                      )}
                    >
                      <span>Sisa Anggaran</span>
                      <span>
                        {meal.remainingBudgetSlot != null
                          ? formatRupiah(meal.remainingBudgetSlot)
                          : "Belum dapat dihitung"}
                      </span>
                    </div>
                  </section>

                  <section
                    aria-label="Energi keluarga"
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                          <Flame className="size-4" aria-hidden="true" />
                        </span>
                        Energi Keluarga
                      </p>
                      <Pill tone={energyTone} icon={energyBadgeIcon}>
                        {labelStatusEnergi(energyStatus)}
                      </Pill>
                    </div>

                    <div className="mt-3.5 flex items-center gap-3">
                      <div className="relative flex size-14 shrink-0 items-center justify-center">
                        <svg
                          viewBox="0 0 56 56"
                          className="absolute inset-0 size-full -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="28"
                            cy="28"
                            r={ENERGY_RING_RADIUS}
                            fill="none"
                            strokeWidth="6"
                            className="stroke-slate-100 dark:stroke-slate-800"
                          />
                          <circle
                            cx="28"
                            cy="28"
                            r={ENERGY_RING_RADIUS}
                            fill="none"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={ENERGY_RING_CIRCUMFERENCE}
                            strokeDashoffset={
                              ENERGY_RING_CIRCUMFERENCE * (1 - energyRatio)
                            }
                            className={cn(
                              "transition-[stroke-dashoffset] duration-500",
                              energyRingClass,
                            )}
                          />
                        </svg>
                        <Flame className={cn("size-5", energyIconClass)} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                          <span className="text-xl leading-none font-black tracking-tight text-slate-900 dark:text-slate-50">
                            {meal.aktualEnergiKcal != null
                              ? formatNumber(meal.aktualEnergiKcal)
                              : "—"}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            / {formatKcal(meal.targetEnergiKcal)}
                          </span>
                        </p>
                        <div
                          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(energyRatio * 100)}
                          aria-label={`Energi sesi: ${Math.round(energyRatio * 100)}% dari target`}
                        >
                          <div
                            className={cn(
                              "h-full rounded-full transition-[width] duration-500",
                              energyBarClass,
                            )}
                            style={{ width: `${energyRatio * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <dl className="mt-3 space-y-1.5 text-xs tabular-nums">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Target className="size-3.5" aria-hidden="true" />
                          Target Sesi
                        </dt>
                        <dd className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatKcal(meal.targetEnergiKcal)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Flame className="size-3.5" aria-hidden="true" />
                          Aktual
                        </dt>
                        <dd className="font-semibold text-slate-800 dark:text-slate-200">
                          {meal.aktualEnergiKcal != null
                            ? formatKcal(meal.aktualEnergiKcal)
                            : "Belum tersedia"}
                        </dd>
                      </div>
                    </dl>

                    {energyStatus === "data_tidak_lengkap" ? (
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        Data kalori menu ini belum lengkap; aktual dan kekurangan tidak dapat
                        dihitung.
                      </p>
                    ) : null}

                    <div
                      className={cn(
                        "mt-3 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums",
                        energyHighlightClass,
                      )}
                    >
                      <span>Kekurangan</span>
                      <span>{shortfallText}</span>
                    </div>
                  </section>
                </div>
              ) : null}

              {hasFamilyAllocation(meal) || summary ? (
                <p className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                  <Info className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>
                    Per porsi ekuivalen: batas biaya {formatRupiah(meal.budgetPerPortion)} · biaya
                    paket {summary ? formatRupiah(summary.cost) : "belum tersedia"}.
                  </span>
                </p>
              ) : null}

              {meal.items.length > 0 ? (
                <section aria-label="Komponen menu">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Komponen Menu
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {meal.items.map((item) => {
                      const itemQualityStatus = item.nutritionQuality?.kalori?.status;
                      const itemQuality = labelKualitasItem(item, "kalori");
                      const ItemQualityIcon =
                        itemQualityStatus === "verified" || itemQualityStatus === "reviewed"
                          ? CircleCheck
                          : itemQualityStatus === "estimated" ||
                              itemQualityStatus === "unverified"
                            ? TriangleAlert
                            : Info;
                      const itemBadgeClass =
                        COMPONENT_BADGE_TONE[item.slot] ?? COMPONENT_BADGE_TONE.hidangan;
                      const itemMeta = `${
                        meal.energyStatus === "data_tidak_lengkap"
                          ? "Kalori belum tersedia"
                          : nutrisiTersedia(
                              item,
                              "kalori",
                              item.calories,
                              (n) => `${Math.round(n)} kkal`,
                            )
                      } · ${nutrisiTersedia(
                        item,
                        "protein",
                        item.protein,
                        (n) => `${n.toFixed(1)}g protein`,
                      )} · ${formatRupiah(item.cost)}`;
                      return (
                        <li
                          key={`${meal.slot || meal.label}-${item.recipeId}`}
                          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                        >
                          <Link
                            href={`/recipes/${item.recipeId}`}
                            className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                            title={`Buka detail ${item.name}`}
                          >
                            <MealThumbnail
                              item={item}
                              recipe={recipeById.get(String(item.recipeId))}
                            />
                            <div className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                                  itemBadgeClass,
                                )}
                              >
                                {SLOT_LABELS[item.slot] ?? item.slot}
                              </span>
                              <span className="mt-1 block truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700 group-hover:underline dark:text-slate-50 dark:group-hover:text-emerald-300">
                                {item.name}
                              </span>
                              <p
                                className="mt-0.5 truncate text-xs text-slate-600 tabular-nums dark:text-slate-400"
                                title={itemMeta}
                              >
                                {itemMeta}
                              </p>
                              {itemQuality ? (
                                <p
                                  className={cn(
                                    "mt-1 flex items-center gap-1 text-[11px]",
                                    qualityTextTone(itemQualityStatus),
                                  )}
                                >
                                  <ItemQualityIcon className="size-3 shrink-0" aria-hidden="true" />
                                  Status data gizi: {itemQuality}
                                </p>
                              ) : null}
                            </div>
                          </Link>
                          {onPlanItem ? (
                            <Button
                              size="sm"
                              intent="ghost"
                              className="mr-2 min-h-11 shrink-0"
                              aria-label={`Jadwalkan ${item.name}`}
                              title={`Jadwalkan ${item.name}`}
                              onClick={() => onPlanItem(item, meal.slot)}
                            >
                              <Plus className="size-4" aria-hidden="true" />
                            </Button>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}

              {summary ? null : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada rekomendasi untuk sesi ini.
                </p>
              )}

              {summary ? (
                <p className="mt-auto flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
                  <RefreshCw className="size-3.5 shrink-0" aria-hidden="true" />
                  {summary.components} Komponen · Sisa per ekuivalen{" "}
                  {summary.sisaAnggaran != null
                    ? formatRupiah(summary.sisaAnggaran)
                    : "belum tersedia"}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      {plan.snacks.length ? (
        <div className="glass-subtle rounded-2xl p-4">
          <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">Selingan</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {plan.snacks.map((snack) => (
              <li key={`${snack.label}-${snack.recipeId}`}>
                <Badge tone="neutral">
                  {snack.name} · {formatRupiah(snack.cost)}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!compact && plan.belanja?.peringatan.length ? (
        <ul className="space-y-1 rounded-xl bg-harvest-50 p-3 text-[11px] leading-relaxed text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100">
          {plan.belanja.peringatan.map((pesan) => (
            <li key={pesan} className="flex gap-1.5">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              <span>{pesan}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {!compact ? (
        plan.belanja ? (
          <details
            open
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2.5 [&::-webkit-details-marker]:hidden">
              <ChevronDown
                className="size-4 shrink-0 text-slate-500 transition group-open:rotate-180 dark:text-slate-400"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                {plan.belanja.label}
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {plan.belanja.baris.length} Bahan
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {formatRupiahAtau(plan.belanja.totalBiaya, "Total belum tersedia")}
              </span>
            </summary>

            <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <p className="flex items-start gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>
                  Estimasi berdasarkan harga yang digunakan backend, bukan harga pasar aktual.
                  Berat adalah berat pembelian bruto setelah penyesuaian BDD, bukan berat sajian.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>
                  Faktor ekuivalensi energi keluarga:{" "}
                  <strong className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatFaktorEkuivalen(plan.belanja.faktorPorsi)}
                  </strong>{" "}
                  &mdash; bukan jumlah orang atau jumlah porsi fisik.
                </span>
              </p>
            </div>

            {plan.belanja.baris.length ? (
              <ul className="mt-2 grid grid-cols-1 gap-x-8 md:grid-cols-2">
                {plan.belanja.baris.map((row) => {
                  const tampil = tampilanBahan(row.namaBahan, row.kategori);
                  return (
                    <li
                      key={`${row.ingredientId ?? row.namaBahan}-${row.namaBahan}`}
                      className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-xs dark:border-slate-800"
                    >
                      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                        <IkonBahan
                          kode={tampil.icon}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span
                          className="min-w-0 max-w-full truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100"
                          title={row.namaBahan}
                        >
                          {row.namaBahan}
                        </span>
                        {row.ingredientId !== null ? (
                          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            ID {row.ingredientId}
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            tampil.badgeClass,
                          )}
                        >
                          {tampil.label}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs tabular-nums">
                        <span className="font-bold text-slate-900 dark:text-slate-50">
                          {formatPurchaseWeight(row.gram, row.kg)}
                        </span>
                        <span className="mx-1 text-slate-300 dark:text-slate-600">&middot;</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatRupiah(row.biaya)}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Belum ada bahan pada daftar belanja.
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">
                Total:{" "}
                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                  {plan.belanja.baris.length} Bahan
                </strong>{" "}
                &middot; Estimasi Pembelian Bruto
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                Total Biaya:{" "}
                {formatRupiahAtau(plan.belanja.totalBiaya, "Total belum dapat dihitung")}
              </span>
            </div>
          </details>
        ) : plan.status === "ok" ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daftar belanja belum tersedia.
          </p>
        ) : null
      ) : null}
      {!compact && plan.status === "ok" ? (
        <>
          <DailyNutritionSummary summary={plan.ringkasanNutrisiHarian} />
          <PlanExplanation plan={plan} />
        </>
      ) : null}
    </div>
  );
}
