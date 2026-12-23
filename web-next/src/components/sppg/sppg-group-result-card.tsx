"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Apple,
  Banknote,
  Bean,
  BicepsFlexed,
  Calendar,
  Check,
  CircleAlert,
  CircleCheck,
  Drumstick,
  Flame,
  Info,
  Milk,
  Plus,
  Receipt,
  RefreshCw,
  Salad,
  School,
  Target,
  TriangleAlert,
  UtensilsCrossed,
  Wallet,
  Wheat,
  Zap,
} from "lucide-react";
import { Bar, LimitBar } from "@/components/explore/gizi-bar";
import { Button } from "@/components/ui";
import { cn, formatRupiah } from "@/lib/utils";
import { labelKualitasData } from "@/lib/nutrition-display";
import { SPPG_COMPONENT_LABELS } from "@/lib/constants";
import type { Recipe, SppgComponent } from "@/schemas/domain";
import type { SppgPlan } from "@/schemas/sppg-plan";
import {
  BENEFICIARY_LEVEL_LABELS,
  SERVING_TIME_LABELS,
  servingTimeOf,
  type BeneficiaryLevel,
} from "@/schemas/school";

const BATAS_GULA_G = 15;
const BATAS_NATRIUM_MG = 600;

type PillTone = "green" | "red" | "amber" | "sky" | "slate";

const PILL_TONE: Readonly<Record<PillTone, string>> = {
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  red: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const SLOT_LABELS: Readonly<Record<string, string>> = {
  pokok: "Pokok",
  hewani: "Hewani",
  nabati: "Nabati",
  sayur: "Sayur",
  buah: "Buah",
  susu: "Susu",
};

const COMPONENT_BADGE_TONE: Readonly<Record<string, string>> = {
  pokok: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  hewani: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  nabati: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  sayur: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  buah: "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  susu: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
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

function EnergyRing({ pct }: { readonly pct: number }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, pct / 100));
  const low = pct < 80;
  const high = pct > 160;
  const ring = low ? "stroke-red-500" : high ? "stroke-amber-500" : "stroke-emerald-500";
  const icon = low
    ? "text-red-500 dark:text-red-400"
    : high
      ? "text-amber-500 dark:text-amber-400"
      : "text-emerald-600 dark:text-emerald-400";
  return (
    <div className="relative flex size-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className={cn("transition-[stroke-dashoffset] duration-500", ring)}
        />
      </svg>
      <Flame className={cn("size-5", icon)} aria-hidden="true" />
    </div>
  );
}

function ItemThumbnail({
  item,
  recipe,
}: {
  readonly item: SppgPlan["groups"][number]["items"][number];
  readonly recipe?: Recipe;
}) {
  const thumb = COMPONENT_THUMB[item.slot] ?? {
    bg: "from-slate-100 to-slate-50 text-slate-600",
    icon: UtensilsCrossed,
  };
  if (recipe?.imageUrl) {
    return (
      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:size-16 dark:bg-slate-800">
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
        "relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br sm:size-16",
        thumb.bg,
      )}
    >
      <Icon className="size-7" strokeWidth={1.75} />
    </div>
  );
}

function qualityTone(status: string | null | undefined): string {
  if (status === "verified" || status === "reviewed") {
    return "text-emerald-600 dark:text-emerald-400";
  }
  if (status === "estimated" || status === "unverified") {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-slate-500 dark:text-slate-400";
}

export interface SppgGroupResultCardProps {
  readonly group: SppgPlan["groups"][number];
  readonly index: number;
  readonly planHash: string;
  readonly recipeById: ReadonlyMap<string, Recipe>;
  readonly onAddItem: (target: {
    readonly recipeId: string;
    readonly recipeName: string;
    readonly component: SppgComponent;
    readonly level: BeneficiaryLevel;
  }) => void;
  readonly onUseMinimum: (level: BeneficiaryLevel, minimum: number) => void;
}

/** Kartu hasil rekomendasi satu kelompok SPPG — bentuk mengikuti hasil keluarga. */
export function SppgGroupResultCard({
  group,
  index,
  planHash,
  recipeById,
  onAddItem,
  onUseMinimum,
}: SppgGroupResultCardProps) {
  const level = group.level as BeneficiaryLevel;
  const label = BENEFICIARY_LEVEL_LABELS[level] ?? group.label;
  const serving = SERVING_TIME_LABELS[servingTimeOf(level)];
  const incomplete = group.items.length === 0;
  const energyPct = Math.round(group.energyPct);
  const proteinPct = Math.round(group.proteinPct);
  const actualKcal = group.items.reduce((total, item) => total + item.calories, 0);
  const actualProtein = group.items.reduce((total, item) => total + item.protein, 0);
  const budgetRatio =
    group.budgetPerPortion > 0
      ? Math.min(1, Math.max(0, group.costPerPortion / group.budgetPerPortion))
      : 0;
  const energyRatio = Math.min(1, Math.max(0, group.energyPct / 100));
  const energyLow = group.energyPct < 80;
  const energyHigh = group.energyPct > 160;
  const energyBar = energyLow
    ? "bg-red-500"
    : energyHigh
      ? "bg-amber-500"
      : "bg-emerald-500";
  const groupHref = `/sppg/explore/${encodeURIComponent(level)}?h=${planHash}&g=${index}`;

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
            <School className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{label}</span>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            {group.students} siswa • {serving} • Paket MBG
          </p>
        </div>
        {incomplete ? (
          <Pill tone="red" icon={CircleAlert}>
            Anggaran tidak cukup
          </Pill>
        ) : (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-white shadow-sm tabular-nums",
              group.withinBudget ? "bg-emerald-600" : "bg-red-600",
            )}
          >
            <Banknote className="size-4" aria-hidden="true" />
            {formatRupiah(Math.round(group.costPerPortion))}
            <span className="text-xs font-medium">/porsi</span>
          </span>
        )}
      </header>

      {!incomplete ? (
        <div className="flex flex-wrap items-center gap-2">
          <Pill
            tone={group.withinBudget ? "green" : "red"}
            icon={group.withinBudget ? Check : TriangleAlert}
          >
            {group.withinBudget ? "Dalam anggaran" : "Melebihi anggaran"}
          </Pill>
          <Pill tone={energyLow ? "red" : energyHigh ? "amber" : "sky"} icon={Zap}>
            Energi {energyPct}%
          </Pill>
          <Pill tone={proteinPct < 80 ? "red" : proteinPct > 160 ? "amber" : "sky"} icon={BicepsFlexed}>
            Protein {proteinPct}%
          </Pill>
          <Pill
            tone={group.gglaCompliant ? "green" : "red"}
            icon={group.gglaCompliant ? CircleCheck : CircleAlert}
          >
            GGL {group.gglaCompliant ? "aman" : "tinggi"}
          </Pill>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <section
          aria-label="Anggaran kelompok"
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Wallet className="size-4" aria-hidden="true" />
              </span>
              Anggaran Kelompok
            </p>
            <Pill
              tone={incomplete ? "slate" : group.withinBudget ? "green" : "red"}
              icon={incomplete ? Info : group.withinBudget ? Check : TriangleAlert}
            >
              {incomplete
                ? "Belum ada paket"
                : group.withinBudget
                  ? "Dalam anggaran"
                  : "Melebihi anggaran"}
            </Pill>
          </div>

          <div className="mt-3.5 flex items-baseline justify-between gap-2 text-xs tabular-nums">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
              {incomplete ? "—" : formatRupiah(Math.round(group.costPerPortion))}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {formatRupiah(Math.round(group.budgetPerPortion))} /porsi
            </span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(budgetRatio * 100)}
            aria-label={`Pemakaian anggaran kelompok: ${Math.round(budgetRatio * 100)}%`}
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-500",
                !group.withinBudget ? "bg-red-500" : "bg-emerald-500",
              )}
              style={{ width: `${budgetRatio * 100}%` }}
            />
          </div>

          <dl className="mt-3 space-y-1.5 text-xs tabular-nums">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Target className="size-3.5" aria-hidden="true" />
                Target pagu/porsi
              </dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-200">
                {formatRupiah(Math.round(group.budgetPerPortion))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Receipt className="size-3.5" aria-hidden="true" />
                Biaya aktual/porsi
              </dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-200">
                {incomplete ? "Belum dapat dihitung" : formatRupiah(Math.round(group.costPerPortion))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <School className="size-3.5" aria-hidden="true" />
                Total {group.students} porsi
              </dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-200">
                {formatRupiah(Math.round(group.batchCost))} dari{" "}
                {formatRupiah(Math.round(group.batchBudget))}
              </dd>
            </div>
          </dl>

          <div
            className={cn(
              "mt-3 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums",
              incomplete || !group.withinBudget
                ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
            )}
          >
            <span>{incomplete ? "Minimum dibutuhkan" : "Sisa anggaran/porsi"}</span>
            <span>
              {incomplete
                ? group.minimumBudget
                  ? `${formatRupiah(Math.ceil(group.minimumBudget))}/porsi`
                  : "Belum tersedia"
                : formatRupiah(group.remainingBudget)}
            </span>
          </div>
        </section>

        <section
          aria-label="Gizi per porsi"
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <span className="flex size-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                <Flame className="size-4" aria-hidden="true" />
              </span>
              Gizi per Porsi
            </p>
            {!incomplete ? (
              <Pill tone={energyLow ? "red" : energyHigh ? "amber" : "green"}>
                {energyLow ? "Energi kurang" : energyHigh ? "Energi berlebih" : "Energi sesuai"}
              </Pill>
            ) : null}
          </div>

          {incomplete ? (
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Belum ada komponen menu yang bisa dihitung karena anggaran tidak cukup.
            </p>
          ) : (
            <>
              <div className="mt-3.5 flex items-center gap-3">
                <EnergyRing pct={group.energyPct} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                    <span className="text-xl leading-none font-black tracking-tight text-slate-900 dark:text-slate-50">
                      {Math.round(actualKcal)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      / {Math.round(group.targetKcal)} kkal
                    </span>
                  </p>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(energyRatio * 100)}
                    aria-label={`Energi: ${Math.round(group.energyPct)}% dari target`}
                  >
                    <div
                      className={cn("h-full rounded-full transition-[width] duration-500", energyBar)}
                      style={{ width: `${energyRatio * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <BicepsFlexed className="size-3.5" aria-hidden="true" />
                    Protein
                  </dt>
                  <dd className="font-semibold text-slate-800 dark:text-slate-200">
                    {actualProtein.toFixed(1)} / {group.targetProtein.toFixed(1)} g ({proteinPct}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Target className="size-3.5" aria-hidden="true" />
                    Target porsi
                  </dt>
                  <dd className="font-semibold text-slate-800 dark:text-slate-200">
                    {Math.round(group.targetKcal)} kkal • {group.targetProtein.toFixed(1)} g protein
                  </dd>
                </div>
              </dl>

              <div className="mt-3 space-y-2">
                <Bar label="Protein" pct={group.proteinPct} />
                <LimitBar label="Gula" value={group.sugarG} limit={BATAS_GULA_G} unit="g" />
                <LimitBar
                  label="Natrium"
                  value={group.sodiumMg}
                  limit={BATAS_NATRIUM_MG}
                  unit="mg"
                />
              </div>
            </>
          )}
        </section>
      </div>

      {incomplete ? (
        <div className="space-y-2 rounded-xl bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800 dark:bg-red-950/40 dark:text-red-200">
          <p>
            Tidak ada paket yang muat di anggaran{" "}
            {formatRupiah(Math.round(group.budgetPerPortion))}/porsi untuk kelompok ini. Naikkan
            anggaran, atau kurangi komponen wajib. Sistem tidak menurunkan standar gizi secara
            diam-diam.
          </p>
          {group.minimumBudget ? (
            <Button
              type="button"
              size="sm"
              intent="secondary"
              onClick={() => onUseMinimum(level, group.minimumBudget ?? group.budgetPerPortion)}
            >
              Isi anggaran minimum {formatRupiah(Math.ceil(group.minimumBudget))}
            </Button>
          ) : null}
        </div>
      ) : (
        <section aria-label="Komponen menu">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Komponen Menu
          </p>
          <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {group.items.map((item) => {
              const recipe = recipeById.get(String(item.recipeId));
              const itemQualityStatus = item.nutritionQuality?.kalori?.status;
              const itemQuality = itemQualityStatus
                ? labelKualitasData(itemQualityStatus)
                : null;
              const QualityIcon =
                itemQualityStatus === "verified" || itemQualityStatus === "reviewed"
                  ? CircleCheck
                  : itemQualityStatus === "estimated" || itemQualityStatus === "unverified"
                    ? TriangleAlert
                    : Info;
              return (
                <li
                  key={`${group.level}-${item.recipeId}`}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <Link
                    href={`/sppg/explore/${encodeURIComponent(level)}/${item.recipeId}?h=${planHash}&g=${index}`}
                    className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                    title={`Buka detail ${item.name}`}
                  >
                    <ItemThumbnail item={item} recipe={recipe} />
                    <div className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                          COMPONENT_BADGE_TONE[item.slot] ?? PILL_TONE.slate,
                        )}
                      >
                        {SLOT_LABELS[item.slot] ?? SPPG_COMPONENT_LABELS[item.slot as SppgComponent] ?? item.slot}
                      </span>
                      <span className="mt-1 block truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700 group-hover:underline dark:text-slate-50 dark:group-hover:text-emerald-300">
                        {item.name}
                      </span>
                      <p className="mt-0.5 truncate text-xs text-slate-600 tabular-nums dark:text-slate-400">
                        {Math.round(item.calories)} kkal · {item.protein.toFixed(1)}g protein ·{" "}
                        {formatRupiah(Math.round(item.cost))}
                      </p>
                      {itemQuality ? (
                        <p
                          className={cn(
                            "mt-1 flex items-center gap-1 text-[11px]",
                            qualityTone(itemQualityStatus),
                          )}
                        >
                          <QualityIcon className="size-3 shrink-0" aria-hidden="true" />
                          Status data gizi: {itemQuality}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    intent="ghost"
                    className="mr-2 min-h-11 shrink-0"
                    aria-label={`Rencanakan ${item.name}`}
                    title={`Rencanakan ${item.name}`}
                    onClick={() =>
                      onAddItem({
                        recipeId: String(item.recipeId),
                        recipeName: item.name,
                        component: item.slot as SppgComponent,
                        level,
                      })
                    }
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p className="flex items-center gap-1.5 tabular-nums">
          <RefreshCw className="size-3.5 shrink-0" aria-hidden="true" />
          {group.items.length} komponen · {formatRupiah(Math.round(group.batchCost))} untuk{" "}
          {group.students} porsi
        </p>
        <Link
          href={groupHref}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
        >
          Lihat rincian paket
        </Link>
      </div>
    </article>
  );
}
