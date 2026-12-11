"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, School as SchoolIcon, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Reveal } from "@/components/motion/reveal";
import { Badge, Button, ButtonLink, GlassCard, Skeleton } from "@/components/ui";
import { useMealPlan } from "@/hooks/use-meal-planner";
import { useBudgetPolicies, useSchools } from "@/hooks/use-schools";
import { useSession } from "@/hooks/use-session";
import { DEFAULT_WEEK_ID, SPPG_DAYS, SPPG_REQUIRED_COMPONENTS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import type { MealPlanEntry } from "@/schemas/domain";
import {
  BENEFICIARY_LEVEL_LABELS,
  SERVING_TIME_LABELS,
  servingTimeOf,
  totalStudents,
} from "@/schemas/school";
import type { BeneficiaryGroup, School } from "@/schemas/school";
import { useSppgStore } from "@/stores/sppg-store";

const REQUIRED_TOTAL = SPPG_DAYS.length * SPPG_REQUIRED_COMPONENTS.length;

type GroupReadiness = {
  /** Komponen wajib yang sudah terisi (maks. 6 hari x 5 komponen). */
  readonly filled: number;
  /** Hari yang kelima komponen wajibnya sudah lengkap. */
  readonly completeDays: number;
  /** Rata-rata biaya bahan per porsi pada hari yang sudah terisi. */
  readonly costPerDay: number | null;
  /** Hari yang biayanya melewati pagu kelompok. */
  readonly overDays: number;
  readonly isReady: boolean;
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
): GroupReadiness {
  const byDay = new Map<string, { components: Set<string>; cost: number }>();
  for (const day of SPPG_DAYS) byDay.set(day, { components: new Set(), cost: 0 });

  for (const entry of entries) {
    if (String(entry.groupId) !== String(group.id)) continue;
    const day = byDay.get(entry.day);
    if (!day) continue;
    if (entry.component) day.components.add(entry.component);
    // Sama dengan planner: estimatedCost adalah harga satu resep utuh.
    day.cost += entry.recipe.estimatedCost / entry.recipe.servings;
  }

  let filled = 0;
  let completeDays = 0;
  const costs: number[] = [];

  for (const day of byDay.values()) {
    if (day.components.size === 0) continue;
    filled += SPPG_REQUIRED_COMPONENTS.filter((component) =>
      day.components.has(component),
    ).length;
    if (SPPG_REQUIRED_COMPONENTS.every((component) => day.components.has(component))) {
      completeDays += 1;
    }
    costs.push(day.cost);
  }

  const budget = group.budgetPerPortion;
  return {
    filled,
    completeDays,
    costPerDay:
      costs.length > 0
        ? costs.reduce((total, cost) => total + cost, 0) / costs.length
        : null,
    overDays: budget === null ? 0 : costs.filter((cost) => cost > budget).length,
    isReady: completeDays === SPPG_DAYS.length,
  };
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof SchoolIcon;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <GlassCard className="lift p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-stone-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-stone-900 tabular-nums">{value}</p>
          {hint ? <p className="mt-1 text-[11px] text-stone-400">{hint}</p> : null}
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </GlassCard>
  );
}

/** Dashboard khusus Petugas SPPG (bukan dashboard masyarakat umum). */
export function SppgDashboard() {
  const router = useRouter();
  const { data: user } = useSession();
  const schoolsQuery = useSchools();
  const budgetQuery = useBudgetPolicies();
  // Semua paket MBG milik petugas: satu permintaan, bukan satu per kelompok.
  const planQuery = useMealPlan(DEFAULT_WEEK_ID, {
    schoolId: null,
    groupId: null,
    sppgAll: true,
  });
  const setContext = useSppgStore((state) => state.setContext);

  const schools = useMemo(() => schoolsQuery.data ?? [], [schoolsQuery.data]);
  const groups = useMemo(
    () =>
      schools.flatMap((school) =>
        school.groups.map((group) => ({ school, group })),
      ),
    [schools],
  );

  const schoolCount = schools.length;
  const studentCount = schools.reduce((total, school) => total + totalStudents(school), 0);
  const groupCount = groups.length;

  const readiness = useMemo(() => {
    const map = new Map<number, GroupReadiness>();
    if (!planQuery.data) return map;
    for (const { group } of groups) {
      map.set(group.id, readinessOf(group, planQuery.data.entries));
    }
    return map;
  }, [groups, planQuery.data]);

  const readyCount = planQuery.isSuccess
    ? groups.filter(({ group }) => readiness.get(group.id)?.isReady).length
    : null;
  const notReadyCount = readyCount === null ? null : groupCount - readyCount;
  const overBudgetCount = planQuery.isSuccess
    ? groups.filter(({ group }) => (readiness.get(group.id)?.overDays ?? 0) > 0).length
    : 0;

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

  return (
    <div className="space-y-7">
      <Reveal className="animate-fade-up">
        <p className="text-xs font-medium text-brand-700">Dashboard Petugas SPPG</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 md:text-3xl">
              Halo, {user?.name ?? "Petugas"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-500">
              {officer
                ? `${officer.sppgUnit} • ${officer.region}`
                : "Kelola sekolah, kelompok penerima, dan rencana menu massal."}
            </p>
          </div>
          <Badge tone="brand" className="px-2.5 py-1 text-xs">
            SPPG
          </Badge>
        </div>
      </Reveal>

      <div aria-busy={schoolsQuery.isPending || planQuery.isPending || undefined}>
        {schoolsQuery.isPending ? (
          <>
            <p role="status" className="sr-only">
              Memuat ringkasan sekolah…
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((index) => (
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
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={SchoolIcon} label="Sekolah dikelola" value={String(schoolCount)} />
            <StatCard
              icon={Users}
              label="Penerima manfaat"
              value={studentCount.toLocaleString("id-ID")}
              hint={`${groupCount} kelompok penerima`}
            />
            <StatCard
              icon={CheckCircle2}
              label="Rencana pekan ini"
              value={readyCount === null || groupCount === 0 ? "—" : `${readyCount}/${groupCount}`}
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
            />
          </div>
        )}
      </div>

      {/* Budget policy notice */}
      {!budgetQuery.isPending && !budgetQuery.isError && configured.length === 0 ? (
        <GlassCard tone="subtle" className="border-harvest-300/60 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 size-5 shrink-0 text-harvest-600"
              aria-hidden="true"
            />
            <p className="text-sm text-harvest-900 dark:text-harvest-100">
              Batas anggaran bahan pangan per porsi <strong>belum dikonfigurasi</strong>. Sistem
              tidak menetapkan angka default. Perencanaan tetap bisa dibuat, dan peringatan
              anggaran akan muncul setelah admin memverifikasi kebijakan resmi.
            </p>
          </div>
        </GlassCard>
      ) : null}

      {/* School list */}
      {schoolsQuery.isSuccess ? (
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">Sekolah yang Dikelola</h2>
              <p className="mt-1 text-xs text-stone-500">
                {planQuery.isPending
                  ? "Memuat rencana pekan ini…"
                  : planQuery.isError
                    ? "Rencana pekan ini gagal dimuat."
                    : overBudgetCount > 0
                      ? `${notReadyCount} kelompok belum lengkap • ${overBudgetCount} melebihi pagu`
                      : `${notReadyCount} kelompok belum lengkap`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {planQuery.isError ? (
                <Button
                  size="sm"
                  intent="ghost"
                  onClick={() => void planQuery.refetch()}
                  loading={planQuery.isFetching}
                >
                  Muat ulang
                </Button>
              ) : null}
              <Link href="/sppg/schools" className="text-xs font-semibold text-brand-700">
                Kelola
              </Link>
            </div>
          </div>

          {schools.length === 0 ? (
            <EmptyState
              title="Belum ada sekolah"
              description="Tambahkan sekolah dan jumlah siswa per kelompok penerima manfaat untuk mulai menyusun rencana menu."
              action={<ButtonLink href="/sppg/schools">Tambah Sekolah</ButtonLink>}
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {schools.map((school) => (
                <GlassCard key={school.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-stone-900">{school.name}</p>
                      <p className="mt-0.5 text-xs text-stone-500">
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
                        const progress = stat
                          ? Math.round((stat.filled / REQUIRED_TOTAL) * 100)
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
                                <p className="mt-0.5 text-[11px] text-stone-500">
                                  {stat
                                    ? `${stat.filled}/${REQUIRED_TOTAL} komponen • ${stat.completeDays}/${SPPG_DAYS.length} hari lengkap`
                                    : planQuery.isPending
                                      ? "Memuat rencana…"
                                      : "Rencana belum tersedia"}
                                </p>
                              </div>
                              <Badge tone={tone}>{badgeText}</Badge>
                            </div>

                            <div
                              className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={REQUIRED_TOTAL}
                              aria-valuenow={stat?.filled ?? 0}
                              aria-label={`Kelengkapan rencana ${groupLabel(group)}: ${stat?.filled ?? 0} dari ${REQUIRED_TOTAL} komponen`}
                            >
                              <div
                                className="h-full rounded-full bg-brand-600"
                                style={{ width: `${progress}%` }}
                              />
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[11px] text-stone-500">
                                {stat?.costPerDay != null
                                  ? `${formatRupiah(Math.round(stat.costPerDay))} / ${
                                      budget === null
                                        ? "pagu belum diatur"
                                        : formatRupiah(budget)
                                    } per porsi${overBudget ? ` • ${stat.overDays} hari melebihi` : ""}`
                                  : "Belum ada komponen"}
                              </p>
                              <Button
                                size="sm"
                                intent="ghost"
                                onClick={() => openPlanner(school, group)}
                                aria-label={`${stat?.isReady ? "Buka" : "Lengkapi"} rencana ${school.name} ${groupLabel(group)}`}
                              >
                                {stat?.isReady ? "Buka" : "Lengkapi"}
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <p className="mt-3 text-xs text-stone-500">
                    Total <strong className="text-stone-700">{totalStudents(school)}</strong> siswa
                  </p>
                </GlassCard>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
