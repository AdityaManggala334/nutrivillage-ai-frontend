"use client";

import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  School as SchoolIcon,
  Search,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Reveal } from "@/components/motion/reveal";
import {
  Badge,
  Button,
  ButtonLink,
  GlassCard,
  Input,
  Select,
  Skeleton,
} from "@/components/ui";
import { useMealPlan } from "@/hooks/use-meal-planner";
import { useBudgetPolicies, useSchools } from "@/hooks/use-schools";
import { useSession } from "@/hooks/use-session";
import {
  DAY_LABELS,
  DEFAULT_WEEK_ID,
  SPPG_COMPONENT_LABELS,
  SPPG_REQUIRED_COMPONENTS,
  todayDayOfWeek,
} from "@/lib/constants";
import { cn, formatDateId, formatRupiah } from "@/lib/utils";
import type { DayOfWeek, MealPlanEntry, SppgComponent } from "@/schemas/domain";
import {
  BENEFICIARY_LEVEL_LABELS,
  SERVING_TIME_LABELS,
  distributionDaysOf,
  servingTimeOf,
  totalStudents,
} from "@/schemas/school";
import type { BeneficiaryGroup, School } from "@/schemas/school";
import { useSppgStore } from "@/stores/sppg-store";

const requiredTotalOf = (days: number): number =>
  days * SPPG_REQUIRED_COMPONENTS.length;

type GroupReadiness = {
  readonly filled: number;
  readonly completeDays: number;
  readonly plannedDays: number;
  readonly costPerDay: number | null;
  readonly overDays: number;
  readonly isReady: boolean;
  readonly missing: ReadonlyArray<{ readonly component: SppgComponent; readonly days: number }>;
};

type CostSummary = {
  readonly plannedCost: number;
  readonly plannedBudget: number;
  readonly hasPlanned: boolean;
  readonly allBudgetConfigured: boolean;
  readonly shoppingCost: number;
};

type ActionItem = {
  readonly key: string;
  readonly tone: "danger" | "harvest" | "neutral";
  readonly statusLabel: string;
  readonly school: School;
  readonly group: BeneficiaryGroup;
  readonly detail: string;
  readonly action: "planner" | "schools";
  readonly actionLabel: string;
};

type TodayGroup = {
  readonly school: School;
  readonly group: BeneficiaryGroup;
  readonly entries: readonly MealPlanEntry[];
};

function groupLabel(group: BeneficiaryGroup): string {
  return group.level === "lainnya" && group.label
    ? group.label
    : BENEFICIARY_LEVEL_LABELS[group.level];
}

/** Ringkas rencana satu kelompok menjadi angka yang bisa ditindaklanjuti. */
function readinessOf(
  group: BeneficiaryGroup,
  entries: readonly MealPlanEntry[],
  days: readonly DayOfWeek[],
): GroupReadiness {
  const byDay = new Map<DayOfWeek, { components: Set<SppgComponent>; cost: number }>();
  for (const day of days) byDay.set(day, { components: new Set(), cost: 0 });

  for (const entry of entries) {
    if (String(entry.groupId) !== String(group.id)) continue;
    const day = byDay.get(entry.day);
    if (!day) continue;
    if (entry.component) day.components.add(entry.component);
    // Backend menyimpan estimatedCost sebagai biaya per porsi.
    day.cost += entry.recipe.estimatedCost;
  }

  let filled = 0;
  let completeDays = 0;
  let plannedDays = 0;
  const costs: number[] = [];

  for (const day of byDay.values()) {
    if (day.components.size === 0) continue;
    plannedDays += 1;
    filled += SPPG_REQUIRED_COMPONENTS.filter((component) =>
      day.components.has(component),
    ).length;
    if (SPPG_REQUIRED_COMPONENTS.every((component) => day.components.has(component))) {
      completeDays += 1;
    }
    costs.push(day.cost);
  }

  const missing = SPPG_REQUIRED_COMPONENTS.map((component) => ({
    component,
    days: days.filter((day) => {
      const item = byDay.get(day);
      return item !== undefined && item.components.size > 0 && !item.components.has(component);
    }).length,
  }))
    .filter((item) => item.days > 0)
    .sort((a, b) => b.days - a.days);

  const budget = group.budgetPerPortion;
  return {
    filled,
    completeDays,
    plannedDays,
    costPerDay:
      costs.length > 0
        ? costs.reduce((total, cost) => total + cost, 0) / costs.length
        : null,
    overDays: budget === null ? 0 : costs.filter((cost) => cost > budget).length,
    isReady: completeDays === days.length,
    missing,
  };
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  progress,
  tone = "brand",
}: {
  readonly icon: typeof SchoolIcon;
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
  readonly progress?: number;
  readonly tone?: "brand" | "danger" | "harvest";
}) {
  const iconTone =
    tone === "danger"
      ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
      : tone === "harvest"
        ? "bg-harvest-100 text-harvest-800 dark:bg-harvest-950/60 dark:text-harvest-200"
        : "bg-brand-600 text-white";
  const barTone =
    tone === "danger" ? "bg-red-500" : tone === "harvest" ? "bg-harvest-500" : "bg-brand-600";

  return (
    <GlassCard radius="2xl" className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">{label}</p>
          <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 tabular-nums dark:text-stone-50">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              {hint}
            </p>
          ) : null}
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", iconTone)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>

      {progress !== undefined ? (
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.max(0, Math.round(progress)))}
          aria-label={`${label}: ${Math.min(100, Math.max(0, Math.round(progress)))}%`}
        >
          <div
            className={cn("h-full rounded-full", barTone)}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      ) : null}
    </GlassCard>
  );
}

function ActionQueueCard({
  items,
  groupCount,
  isPending,
  isError,
  onOpen,
}: {
  readonly items: readonly ActionItem[];
  readonly groupCount: number;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly onOpen: (school: School, group: BeneficiaryGroup) => void;
}) {
  const visible = items.slice(0, 4);

  return (
    <GlassCard radius="2xl" className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-50">
            <ClipboardList className="size-[18px] text-brand-600" aria-hidden="true" />
            Perlu Tindakan
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Prioritas dari status rencana pekan ini.
          </p>
        </div>
        {items.length > 0 ? (
          <Badge tone="danger">{items.length} kelompok</Badge>
        ) : null}
      </div>

      {isPending ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
          Rencana belum dapat dimuat.
        </p>
      ) : groupCount === 0 ? (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
          Belum ada kelompok penerima.
        </p>
      ) : items.length === 0 ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Semua kelompok siap. Tidak ada rencana yang melebihi pagu atau belum lengkap.</p>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
            {visible.map((item) => (
              <li
                key={item.key}
                className="flex flex-wrap items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        item.tone === "danger"
                          ? "danger"
                          : item.tone === "harvest"
                            ? "harvest"
                            : "neutral"
                      }
                    >
                      {item.statusLabel}
                    </Badge>
                    <p className="truncate text-sm font-semibold text-stone-800 dark:text-stone-100">
                      {item.school.name}
                    </p>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    {item.detail}
                  </p>
                </div>
                {item.action === "schools" ? (
                  <ButtonLink
                    href="/sppg/schools"
                    intent="secondary"
                    size="sm"
                    className="min-h-11 shrink-0"
                  >
                    {item.actionLabel}
                  </ButtonLink>
                ) : (
                  <Button
                    size="sm"
                    intent={item.tone === "danger" ? "danger" : "primary"}
                    className="min-h-11 shrink-0"
                    onClick={() => onOpen(item.school, item.group)}
                    aria-label={`${item.actionLabel} rencana ${item.school.name} ${groupLabel(item.group)}`}
                  >
                    {item.actionLabel}
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {items.length > visible.length ? (
            <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
              {items.length - visible.length} kelompok lain perlu ditinjau di{" "}
              <Link
                href="/sppg/schools"
                className="font-semibold text-brand-700 dark:text-brand-300"
              >
                Data Sekolah
              </Link>
              .
            </p>
          ) : null}
        </>
      )}
    </GlassCard>
  );
}

function TodayMenuCard({
  todayLabel,
  isDistributionDay,
  groups,
  isPending,
  isError,
  onOpen,
}: {
  readonly todayLabel: string;
  readonly isDistributionDay: boolean;
  readonly groups: readonly TodayGroup[];
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly onOpen: (school: School, group: BeneficiaryGroup) => void;
}) {
  return (
    <GlassCard radius="2xl" className="p-5">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-50">
          <CalendarDays className="size-[18px] text-brand-600" aria-hidden="true" />
          Menu Hari Ini
        </h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          {todayLabel} • jadwal distribusi MBG.
        </p>
      </div>

      {!isDistributionDay ? (
        <div className="mt-4 rounded-xl bg-stone-50 p-3 dark:bg-stone-800/60">
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Tidak ada distribusi MBG pada hari {todayLabel}.
          </p>
          <ButtonLink
            href="/sppg/meal-planner"
            intent="secondary"
            size="sm"
            className="mt-3 min-h-11"
          >
            Lihat Rencana Pekan Ini
          </ButtonLink>
        </div>
      ) : isPending ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          {[0, 1].map((index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
          Rencana belum dapat dimuat.
        </p>
      ) : groups.length === 0 ? (
        <div className="mt-4 rounded-xl bg-stone-50 p-3 dark:bg-stone-800/60">
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Belum ada menu terjadwal untuk hari ini.
          </p>
          <ButtonLink href="/sppg/meal-planner" size="sm" className="mt-3 min-h-11">
            Susun Menu
          </ButtonLink>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
            {groups.slice(0, 3).map(({ school, group, entries }) => (
              <li
                key={group.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-800 dark:text-stone-100">
                    {school.name}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                    {groupLabel(group)} • {group.studentCount} porsi •{" "}
                    {SERVING_TIME_LABELS[servingTimeOf(group.level)]}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                    {entries.map((entry) => entry.recipe.name).join(" • ")}
                  </p>
                </div>
                <Button
                  size="sm"
                  intent="secondary"
                  className="min-h-11 shrink-0"
                  onClick={() => onOpen(school, group)}
                  aria-label={`Buka menu ${school.name} ${groupLabel(group)}`}
                >
                  Buka
                </Button>
              </li>
            ))}
          </ul>
          {groups.length > 3 ? (
            <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
              +{groups.length - 3} kelompok lain juga mendapat menu hari ini.
            </p>
          ) : null}
        </>
      )}
    </GlassCard>
  );
}

function BudgetCard({
  summary,
  isPending,
  isError,
}: {
  readonly summary: CostSummary | null;
  readonly isPending: boolean;
  readonly isError: boolean;
}) {
  const progress =
    summary && summary.allBudgetConfigured && summary.plannedBudget > 0
      ? (summary.plannedCost / summary.plannedBudget) * 100
      : null;
  const over =
    summary?.allBudgetConfigured === true && summary.plannedCost > summary.plannedBudget;

  return (
    <GlassCard radius="2xl" className="p-5">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-50">
          <Wallet className="size-[18px] text-brand-600" aria-hidden="true" />
          Anggaran & Belanja
        </h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Estimasi biaya bahan pangan dari rencana yang sudah disusun.
        </p>
      </div>

      {isPending ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : isError ? (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
          Rencana belum dapat dimuat.
        </p>
      ) : !summary?.hasPlanned ? (
        <div className="mt-4 rounded-xl bg-stone-50 p-3 dark:bg-stone-800/60">
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Belum ada rencana menu pada pekan ini.
          </p>
          <ButtonLink href="/sppg/meal-planner" size="sm" className="mt-3 min-h-11">
            Susun Menu
          </ButtonLink>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Estimasi biaya rencana
              </p>
              <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 tabular-nums dark:text-stone-50">
                {formatRupiah(Math.round(summary.plannedCost))}
              </p>
            </div>
            {summary.allBudgetConfigured ? (
              <Badge tone={over ? "danger" : "brand"}>
                {over ? "Melebihi pagu" : "Dalam pagu"}
              </Badge>
            ) : (
              <Badge tone="neutral">Pagu belum lengkap</Badge>
            )}
          </div>

          {progress !== null ? (
            <>
              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.round(progress))}
                aria-label={`Pemakaian pagu: ${Math.round(progress)}%`}
              >
                <div
                  className={cn("h-full rounded-full", over ? "bg-red-500" : "bg-brand-600")}
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                Pagu untuk hari terencana {formatRupiah(Math.round(summary.plannedBudget))} •{" "}
                {Math.round(progress)}% terpakai.
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
              Sebagian kelompok belum memiliki pagu per porsi.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 dark:border-stone-800">
            <div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Estimasi belanja bahan
              </p>
              <p className="mt-0.5 text-sm font-bold text-stone-800 tabular-nums dark:text-stone-100">
                {formatRupiah(Math.round(summary.shoppingCost))}
              </p>
            </div>
            <ButtonLink
              href="/sppg/shopping-list"
              intent="secondary"
              size="sm"
              className="min-h-11"
            >
              Buka Daftar Belanja
            </ButtonLink>
          </div>
        </>
      )}
    </GlassCard>
  );
}

/** Dashboard khusus Petugas SPPG (bukan dashboard masyarakat umum). */
export function SppgDashboard() {
  const router = useRouter();
  const { data: user } = useSession();
  const schoolsQuery = useSchools();
  const budgetQuery = useBudgetPolicies();
  const planQuery = useMealPlan(DEFAULT_WEEK_ID, {
    schoolId: null,
    groupId: null,
    sppgAll: true,
  });
  const setContext = useSppgStore((state) => state.setContext);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "attention" | "ready">("all");

  const schools = useMemo(() => schoolsQuery.data ?? [], [schoolsQuery.data]);
  const groups = useMemo(
    () =>
      schools.flatMap((school) =>
        school.groups.map((group) => ({ school, group })),
      ),
    [schools],
  );

  const schoolCount = schools.length;
  const activeSchoolCount = schools.filter((school) => school.isActive).length;
  const studentCount = schools.reduce((total, school) => total + totalStudents(school), 0);
  const groupCount = groups.length;
  const budgetMissingCount = groups.filter(({ group }) => group.budgetPerPortion === null).length;

  const readiness = useMemo(() => {
    const map = new Map<number, GroupReadiness>();
    if (!planQuery.data) return map;
    for (const { school, group } of groups) {
      const days = distributionDaysOf(school.includeSaturday);
      map.set(group.id, readinessOf(group, planQuery.data.entries, days));
    }
    return map;
  }, [groups, planQuery.data]);

  const readyCount = planQuery.isSuccess
    ? groups.filter(({ group }) => readiness.get(group.id)?.isReady).length
    : null;
  const notReadyCount = readyCount === null ? null : groupCount - readyCount;
  const overBudgetCount = planQuery.isSuccess
    ? groups.filter(({ group }) => (readiness.get(group.id)?.overDays ?? 0) > 0).length
    : null;

  const totalForSchool = (school: School): number =>
    requiredTotalOf(distributionDaysOf(school.includeSaturday).length);

  const actionItems = useMemo<ActionItem[]>(() => {
    if (!planQuery.data) return [];
    const items: ActionItem[] = [];
    for (const { school, group } of groups) {
      const stat = readiness.get(group.id);
      if (!stat) continue;
      const name = groupLabel(group);
      if (stat.overDays > 0) {
        items.push({
          key: `over-${group.id}`,
          tone: "danger",
          statusLabel: "Melebihi pagu",
          school,
          group,
          detail: `${name} • ${stat.overDays} hari melebihi pagu ${formatRupiah(group.budgetPerPortion ?? 0)}`,
          action: "planner",
          actionLabel: "Tinjau",
        });
      } else if (!stat.isReady) {
        items.push({
          key: `incomplete-${group.id}`,
          tone: "harvest",
          statusLabel: "Belum lengkap",
          school,
          group,
          detail:
            stat.filled === 0
              ? `${name} • belum ada menu terjadwal`
              : `${name} • ${stat.filled}/${totalForSchool(school)} komponen • ${stat.completeDays}/${totalForSchool(school) / SPPG_REQUIRED_COMPONENTS.length} hari lengkap`,
          action: "planner",
          actionLabel: "Lengkapi",
        });
      } else if (group.budgetPerPortion === null) {
        items.push({
          key: `budget-${group.id}`,
          tone: "neutral",
          statusLabel: "Pagu belum diatur",
          school,
          group,
          detail: `${name} • ${group.studentCount} porsi • biaya belum bisa dibandingkan pagu`,
          action: "schools",
          actionLabel: "Atur pagu",
        });
      }
    }
    const order = { danger: 0, harvest: 1, neutral: 2 } as const;
    return items.sort((a, b) => order[a.tone] - order[b.tone]);
  }, [groups, planQuery.data, readiness]);

  const costSummary = useMemo<CostSummary | null>(() => {
    if (!planQuery.data) return null;
    const groupById = new Map(groups.map(({ group }) => [Number(group.id), group]));
    let plannedCost = 0;
    let plannedBudget = 0;
    let hasPlanned = false;
    let allBudgetConfigured = true;

    for (const { group } of groups) {
      const stat = readiness.get(group.id);
      if (!stat || stat.plannedDays === 0 || stat.costPerDay === null) continue;
      hasPlanned = true;
      plannedCost += stat.costPerDay * group.studentCount * stat.plannedDays;
      if (group.budgetPerPortion === null) allBudgetConfigured = false;
      else plannedBudget += group.budgetPerPortion * group.studentCount * stat.plannedDays;
    }

    let shoppingCost = 0;
    for (const entry of planQuery.data.entries) {
      if (!entry.groupId || !entry.component) continue;
      const group = groupById.get(Number(entry.groupId));
      if (!group) continue;
      const factor = group.studentCount / entry.recipe.servings;
      for (const ingredient of entry.recipe.ingredients) {
        shoppingCost += ingredient.estimatedPrice * factor;
      }
    }

    return { plannedCost, plannedBudget, hasPlanned, allBudgetConfigured, shoppingCost };
  }, [groups, planQuery.data, readiness]);

  const today = todayDayOfWeek();
  const todayLabel = DAY_LABELS[today];
  const isDistributionDay = groups.some(({ school }) =>
    distributionDaysOf(school.includeSaturday).includes(today),
  );
  const todayGroups = useMemo<TodayGroup[]>(() => {
    if (!planQuery.data || !isDistributionDay) return [];
    const lookup = new Map<number, { school: School; group: BeneficiaryGroup }>();
    for (const item of groups) lookup.set(Number(item.group.id), item);
    const map = new Map<number, TodayGroup>();
    for (const entry of planQuery.data.entries) {
      if (entry.day !== today) continue;
      const groupId = entry.groupId ? Number(entry.groupId) : NaN;
      const info = lookup.get(groupId);
      if (!info) continue;
      if (!distributionDaysOf(info.school.includeSaturday).includes(today)) continue;
      const current = map.get(groupId);
      map.set(
        groupId,
        current
          ? { ...current, entries: [...current.entries, entry] }
          : { ...info, entries: [entry] },
      );
    }
    return [...map.values()];
  }, [groups, isDistributionDay, planQuery.data, today]);

  const filteredSchools = useMemo(() => {
    const query = search.trim().toLowerCase();
    return schools.filter((school) => {
      if (
        query &&
        !`${school.name} ${school.region} ${school.npsn ?? ""}`.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (statusFilter === "all" || !planQuery.isSuccess) return true;
      const stats = school.groups.map((group) => readiness.get(group.id));
      const attention =
        school.groups.length === 0 ||
        stats.some((stat) => !stat || !stat.isReady || stat.overDays > 0);
      const ready =
        school.groups.length > 0 &&
        stats.every((stat) => stat !== undefined && stat.isReady && stat.overDays === 0);
      return statusFilter === "attention" ? attention : ready;
    });
  }, [planQuery.isSuccess, readiness, schools, search, statusFilter]);

  const policies = budgetQuery.data ?? [];
  const configured = policies.filter(
    (policy) => policy.verified && policy.amountPerPortion !== null,
  );
  const officer = user?.sppgOfficer ?? null;

  const openPlanner = (school: School, group: BeneficiaryGroup) => {
    setContext({
      rows: [{ level: group.level, studentCount: group.studentCount }],
      label: `${school.name} • ${groupLabel(group)}`,
      budgetPerPortion: group.budgetPerPortion,
      schoolId: String(school.id),
      groupId: String(group.id),
    });
    router.push("/sppg/meal-planner");
  };

  const needActionCount = planQuery.isSuccess ? actionItems.length : null;
  const readyProgress =
    readyCount !== null && groupCount > 0 ? (readyCount / groupCount) * 100 : undefined;

  return (
    <div className="space-y-7">
      <Reveal className="animate-fade-up">
        <p
          className="text-xs font-medium text-brand-700 dark:text-brand-300"
          suppressHydrationWarning
        >
          {todayLabel}, {formatDateId(new Date().toISOString())}
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 md:text-3xl dark:text-stone-50">
              Halo, {user?.name ?? "Petugas"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              {officer
                ? `${officer.sppgUnit} • ${officer.region}`
                : "Kelola sekolah, kelompok penerima, dan rencana menu massal."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <ButtonLink href="/sppg/meal-planner" size="md">
              <UtensilsCrossed className="size-4" aria-hidden="true" />
              Susun Menu
            </ButtonLink>
            <ButtonLink href="/sppg/schools" intent="secondary" size="md">
              Kelola Sekolah
            </ButtonLink>
            <Badge tone="brand" className="px-2.5 py-1 text-xs">
              SPPG
            </Badge>
          </div>
        </div>
      </Reveal>

      <div aria-busy={schoolsQuery.isPending || planQuery.isPending || undefined}>
        {schoolsQuery.isPending ? (
          <>
            <p role="status" className="sr-only">
              Memuat ringkasan sekolah…
            </p>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          </>
        ) : schoolsQuery.isError ? (
          <ErrorState
            title="Gagal memuat data sekolah"
            message={
              schoolsQuery.error instanceof Error
                ? schoolsQuery.error.message
                : "Terjadi kesalahan."
            }
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  intent="secondary"
                  onClick={() => schoolsQuery.refetch()}
                  loading={schoolsQuery.isFetching}
                >
                  Muat ulang
                </Button>
                <ButtonLink intent="ghost" href="/sppg/settings">
                  Buka Pengaturan
                </ButtonLink>
              </div>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={SchoolIcon}
              label="Sekolah dikelola"
              value={String(schoolCount)}
              hint={`${activeSchoolCount} aktif • ${groupCount} kelompok`}
            />
            <StatCard
              icon={Users}
              label="Penerima manfaat"
              value={studentCount.toLocaleString("id-ID")}
              hint={`${groupCount} kelompok penerima`}
            />
            <StatCard
              icon={CheckCircle2}
              label="Rencana pekan ini"
              value={
                readyCount === null || groupCount === 0 ? "—" : `${readyCount}/${groupCount}`
              }
              hint={
                groupCount === 0
                  ? "Belum ada kelompok"
                  : planQuery.isPending
                    ? "Memuat rencana…"
                    : planQuery.isError
                      ? "Rencana gagal dimuat"
                      : notReadyCount === 0
                        ? "Semua kelompok lengkap"
                        : `${notReadyCount} kelompok belum lengkap`
              }
              progress={readyProgress}
            />
            <StatCard
              icon={ClipboardList}
              label="Perlu tindakan"
              value={needActionCount === null ? "—" : String(needActionCount)}
              hint={
                groupCount === 0
                  ? "Belum ada kelompok"
                  : planQuery.isPending
                    ? "Memuat status…"
                    : planQuery.isError
                      ? "Rencana gagal dimuat"
                      : needActionCount === 0
                        ? "Semua kelompok siap"
                        : `${overBudgetCount ?? 0} melebihi pagu • ${notReadyCount ?? 0} belum lengkap${
                            budgetMissingCount > 0
                              ? ` • ${budgetMissingCount} pagu belum diatur`
                              : ""
                          }`
              }
              tone={needActionCount !== null && needActionCount > 0 ? "danger" : "brand"}
            />
          </div>
        )}
      </div>

      {!budgetQuery.isPending && !budgetQuery.isError && configured.length === 0 && budgetMissingCount > 0 ? (
        <GlassCard tone="subtle" radius="2xl" className="border-harvest-300/60 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 size-5 shrink-0 text-harvest-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-harvest-900 dark:text-harvest-100">
                  Sebagian kelompok belum memiliki pagu anggaran
                </p>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-harvest-900/80 dark:text-harvest-100/80">
                  Lengkapi batas anggaran per porsi pada kelompok tersebut. Perencanaan tetap bisa
                  dibuat, dan peringatan anggaran muncul setelah pagu diisi.
                </p>
              </div>
            </div>
            <ButtonLink
              href="/sppg/schools"
              intent="secondary"
              size="sm"
              className="min-h-11 shrink-0"
            >
              Kelola Pagu Kelompok
            </ButtonLink>
          </div>
        </GlassCard>
      ) : null}

      {planQuery.isError ? (
        <GlassCard tone="subtle" radius="2xl" className="border-red-200 p-4 dark:border-red-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
              Rencana pekan ini gagal dimuat.
            </p>
            <Button
              size="sm"
              intent="secondary"
              className="min-h-11"
              onClick={() => void planQuery.refetch()}
              loading={planQuery.isFetching}
            >
              Muat ulang
            </Button>
          </div>
        </GlassCard>
      ) : null}

      {schoolsQuery.isSuccess ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ActionQueueCard
            items={actionItems}
            groupCount={groupCount}
            isPending={planQuery.isPending}
            isError={planQuery.isError}
            onOpen={openPlanner}
          />
          <div className="space-y-4">
            <TodayMenuCard
              todayLabel={todayLabel}
              isDistributionDay={isDistributionDay}
              groups={todayGroups}
              isPending={planQuery.isPending}
              isError={planQuery.isError}
              onOpen={openPlanner}
            />
            <BudgetCard
              summary={costSummary}
              isPending={planQuery.isPending}
              isError={planQuery.isError}
            />
          </div>
        </div>
      ) : null}

      {schoolsQuery.isSuccess ? (
        <section aria-labelledby="school-list-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="school-list-title"
                className="text-lg font-bold text-stone-900 dark:text-stone-50"
              >
                Sekolah yang Dikelola
              </h2>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                {planQuery.isPending
                  ? "Memuat rencana pekan ini…"
                  : planQuery.isError
                    ? "Rencana pekan ini gagal dimuat."
                    : groupCount === 0
                      ? "Belum ada kelompok penerima."
                      : overBudgetCount && overBudgetCount > 0
                        ? `${notReadyCount} kelompok belum lengkap • ${overBudgetCount} melebihi pagu`
                        : `${notReadyCount} kelompok belum lengkap`}
              </p>
            </div>
            <ButtonLink
              href="/sppg/schools"
              intent="secondary"
              size="sm"
              className="min-h-11"
            >
              Kelola Sekolah
            </ButtonLink>
          </div>

          {schools.length === 0 ? (
            <EmptyState
              title="Belum ada sekolah"
              description="Tambahkan sekolah dan jumlah siswa per kelompok penerima manfaat untuk mulai menyusun rencana menu."
              action={<ButtonLink href="/sppg/schools">Tambah Sekolah</ButtonLink>}
            />
          ) : (
            <>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-500"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari sekolah atau wilayah..."
                    aria-label="Cari sekolah"
                    className="pl-9"
                  />
                </div>
                <div className="w-full sm:w-48">
                  <Select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "all" | "attention" | "ready")
                    }
                    aria-label="Filter status sekolah"
                  >
                    <option value="all">Semua status</option>
                    <option value="attention">Perlu tindakan</option>
                    <option value="ready">Siap</option>
                  </Select>
                </div>
              </div>

              {filteredSchools.length === 0 ? (
                <EmptyState
                  title="Tidak ada sekolah yang cocok"
                  description="Ubah kata kunci atau filter status untuk melihat sekolah lain."
                  action={
                    <Button
                      intent="secondary"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                      }}
                    >
                      Atur ulang filter
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {filteredSchools.map((school) => (
                    <GlassCard key={school.id} radius="2xl" className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-stone-900 dark:text-stone-50">
                            {school.name}
                          </p>
                          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                            {school.region}
                            {school.npsn ? ` • NPSN ${school.npsn}` : ""}
                          </p>
                        </div>
                        <Badge tone={school.isActive ? "brand" : "neutral"}>
                          {school.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>

                      {school.groups.length === 0 ? (
                        <p className="mt-3 text-xs text-stone-400">
                          Belum ada kelompok penerima.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          {school.groups.map((group) => {
                            const stat = readiness.get(group.id);
                            const budget = group.budgetPerPortion;
                            const requiredTotal = totalForSchool(school);
                            const dayCount = requiredTotal / SPPG_REQUIRED_COMPONENTS.length;
                            const progress = stat
                              ? Math.round((stat.filled / requiredTotal) * 100)
                              : 0;
                            const overBudget = (stat?.overDays ?? 0) > 0;
                            const tone = !stat
                              ? "neutral"
                              : overBudget
                                ? "danger"
                                : budget === null
                                  ? "neutral"
                                  : stat.isReady
                                    ? "brand"
                                    : "harvest";
                            const badgeText = !stat
                              ? planQuery.isPending
                                ? "Memuat"
                                : "Belum tersedia"
                              : overBudget
                                ? "Melebihi pagu"
                                : budget === null
                                  ? "Pagu belum diatur"
                                  : stat.isReady
                                    ? "Siap"
                                    : "Belum lengkap";
                            const unplannedDays = stat
                              ? dayCount - stat.plannedDays
                              : 0;
                            const missingText = stat
                              ? stat.filled === 0
                                ? "Belum ada menu"
                                : [
                                    stat.missing.length > 0
                                      ? `Kurang: ${stat.missing
                                          .slice(0, 2)
                                          .map(
                                            (item) =>
                                              `${SPPG_COMPONENT_LABELS[item.component]} (${item.days} hari)`,
                                          )
                                          .join(", ")}${
                                          stat.missing.length > 2
                                            ? ` +${stat.missing.length - 2} lainnya`
                                            : ""
                                        }`
                                      : null,
                                    unplannedDays > 0
                                      ? `${unplannedDays} hari belum terisi`
                                      : null,
                                  ]
                                    .filter((value): value is string => value !== null)
                                    .join(" • ")
                              : null;

                            return (
                              <div
                                key={group.id}
                                className="rounded-xl border border-stone-200/70 p-3 dark:border-stone-800"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-stone-800 dark:text-stone-100">
                                      {groupLabel(group)} • {group.studentCount} porsi •{" "}
                                      {SERVING_TIME_LABELS[servingTimeOf(group.level)]}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                                      {stat
                                        ? `${stat.filled}/${requiredTotal} komponen • ${stat.completeDays}/${dayCount} hari lengkap`
                                        : planQuery.isPending
                                          ? "Memuat rencana…"
                                          : "Rencana belum tersedia"}
                                    </p>
                                    {missingText ? (
                                      <p className="mt-1 text-[11px] leading-relaxed text-harvest-700 dark:text-harvest-300">
                                        {missingText}
                                      </p>
                                    ) : null}
                                  </div>
                                  <Badge tone={tone}>{badgeText}</Badge>
                                </div>

                                <div
                                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
                                  role="progressbar"
                                  aria-valuemin={0}
                                  aria-valuemax={requiredTotal}
                                  aria-valuenow={stat?.filled ?? 0}
                                  aria-label={`Kelengkapan rencana ${groupLabel(group)}: ${stat?.filled ?? 0} dari ${requiredTotal} komponen`}
                                >
                                  <div
                                    className={cn(
                                      "h-full rounded-full",
                                      overBudget ? "bg-red-500" : "bg-brand-600",
                                    )}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>

                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                    {stat?.costPerDay != null
                                      ? `${formatRupiah(Math.round(stat.costPerDay))} per porsi${
                                          budget === null
                                            ? " • pagu belum diatur"
                                            : ` • pagu ${formatRupiah(budget)}${
                                                overBudget
                                                  ? ` (${stat.overDays} hari melebihi)`
                                                  : ""
                                              }`
                                        }`
                                      : "Belum ada komponen"}
                                  </p>
                                  <Button
                                    size="sm"
                                    intent={stat?.isReady ? "secondary" : "primary"}
                                    className="min-h-11 shrink-0"
                                    onClick={() => openPlanner(school, group)}
                                    aria-label={`${stat?.isReady ? "Buka" : "Lengkapi"} rencana ${school.name} ${groupLabel(group)}`}
                                  >
                                    {stat?.isReady ? "Buka" : "Lengkapi"}
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
                        {school.groups.length} kelompok •{" "}
                        <strong className="text-stone-700 dark:text-stone-200">
                          {totalStudents(school)}
                        </strong>{" "}
                        siswa
                      </p>
                    </GlassCard>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
