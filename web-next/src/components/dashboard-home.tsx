"use client";

import {
  CalendarDays,
  History,
  ShoppingBasket,
  Sparkles,
  User,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ErrorState } from "@/components/error-state";
import { FamilyProfileDialog } from "@/components/family-profile-dialog";
import { MealPlanResults } from "@/components/meal-plan-results";
import {
  Badge,
  Button,
  ButtonLink,
  GlassCard,
  RecipeCardSkeleton,
  Skeleton,
} from "@/components/ui";
import { useHistory } from "@/hooks/use-history";
import { useMealPlan } from "@/hooks/use-meal-planner";
import { usePlanTargets, useProfile } from "@/hooks/use-profile";
import { useRecommendations } from "@/hooks/use-recommendations";
import { useSession } from "@/hooks/use-session";
import { useShoppingList } from "@/hooks/use-shopping-list";
import {
  DAY_LABELS,
  DEFAULT_WEEK_ID,
  GOAL_LABELS,
  MEAL_SLOT_LABELS,
  todayDayOfWeek,
} from "@/lib/constants";
import { cn, formatDateId, formatNumber, formatRupiah } from "@/lib/utils";
import { defaultMealSlots } from "@/schemas/explore";
import type { ExploreFormData } from "@/schemas/explore";
import type { RecommendationGoal } from "@/schemas/domain";
import type { FamilyProfile } from "@/schemas/profile";
import { useExploreStore } from "@/stores/explore-store";

const toPayload = (profile: FamilyProfile, goal: RecommendationGoal): ExploreFormData => {
  const mealSlots = defaultMealSlots(profile.mealsPerDay);
  return {
    dailyBudget: profile.dailyBudget,
    goal,
    mealSlots,
    members: profile.members.map((member) => ({
      name: member.name,
      age: member.age,
      gender: member.gender,
      weightKg: member.weightKg,
      heightCm: member.heightCm ?? 160,
      activityLevel: member.activityLevel,
      allergies: member.allergies,
    })),
    preferences: profile.preferences,
    allergies: profile.avoidedIngredients,
    location: profile.region,
    mealsPerDay: mealSlots.length,
    includeSusu: profile.includeSusu,
  };
};

function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  linkLabel,
  loading = false,
  progress,
  tone = "brand",
  children,
}: {
  readonly icon: typeof CalendarDays;
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
  readonly href: string;
  readonly linkLabel: string;
  readonly loading?: boolean;
  readonly progress?: number;
  readonly tone?: "brand" | "danger" | "harvest";
  readonly children?: ReactNode;
}) {
  const iconTone =
    tone === "danger"
      ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
      : tone === "harvest"
        ? "bg-harvest-100 text-harvest-800 dark:bg-harvest-950/60 dark:text-harvest-200"
        : "bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300";
  const barTone =
    tone === "danger" ? "bg-red-500" : tone === "harvest" ? "bg-harvest-500" : "bg-brand-600";

  return (
    <GlassCard radius="2xl" className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">{label}</p>
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", iconTone)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>

      {loading ? (
        <div className="mt-3 space-y-2" aria-busy="true">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-full" />
        </div>
      ) : (
        <>
          <p className="mt-3 text-2xl font-black tracking-tight text-stone-900 tabular-nums dark:text-stone-50">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              {hint}
            </p>
          ) : null}
        </>
      )}

      {children}

      {progress !== undefined && !loading ? (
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

      <Link
        href={href}
        className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 text-xs font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
      >
        {linkLabel}
      </Link>
    </GlassCard>
  );
}

/** FR-07: halaman utama dashboard. */
export function DashboardHome() {
  const { data: user } = useSession();
  const profileQuery = useProfile();
  const profile = profileQuery.data ?? null;
  const targetsQuery = usePlanTargets();
  const lastExploreGoal = useExploreStore((state) => state.payload?.goal ?? null);
  const goal: RecommendationGoal = lastExploreGoal ?? "seimbang";
  const payload = profile ? toPayload(profile, goal) : null;
  const [mintaRekomendasi, setMintaRekomendasi] = useState(false);
  const recommendations = useRecommendations(mintaRekomendasi ? payload : null);
  const mealPlanQuery = useMealPlan(DEFAULT_WEEK_ID);
  const shoppingQuery = useShoppingList();
  const historyQuery = useHistory("all");
  const [detailTerbuka, setDetailTerbuka] = useState(false);

  const userName = user?.name ?? "Keluarga";
  const today = todayDayOfWeek();
  const todayLabel = DAY_LABELS[today];
  const todayDate = formatDateId(new Date().toISOString());

  const todayEntries = useMemo(
    () => (mealPlanQuery.data?.entries ?? []).filter((entry) => entry.day === today),
    [mealPlanQuery.data, today],
  );
  const weekEntries = useMemo(() => mealPlanQuery.data?.entries ?? [], [mealPlanQuery.data]);
  const plannedDays = useMemo(
    () => new Set(weekEntries.map((entry) => entry.day)).size,
    [weekEntries],
  );
  const recentHistory = useMemo(
    () => (historyQuery.data ?? []).slice(0, 3),
    [historyQuery.data],
  );
  const favoriteCount = useMemo(
    () => (historyQuery.data ?? []).filter((entry) => entry.favorite).length,
    [historyQuery.data],
  );

  const todayCost = todayEntries.reduce((total, entry) => total + entry.recipe.estimatedCost, 0);
  const recommendedCost = mintaRekomendasi ? (recommendations.data?.totalDailyCost ?? null) : null;
  const budget = profile?.dailyBudget ?? null;
  const hasTodayPlan = todayEntries.length > 0;
  const budgetCost = hasTodayPlan ? todayCost : recommendedCost;
  const overBudget = budgetCost !== null && budget !== null && budgetCost > budget;
  const budgetProgress =
    budgetCost !== null && budget !== null && budget > 0
      ? (budgetCost / budget) * 100
      : undefined;
  const budgetHint =
    budget === null
      ? "Lengkapi profil untuk melihat anggaran."
      : budgetCost === null
        ? "Belum ada estimasi biaya."
        : hasTodayPlan
          ? `Menu terjadwal hari ini • dari ${formatRupiah(budget)}`
          : `Estimasi rekomendasi • dari ${formatRupiah(budget)}`;

  const shoppingList = shoppingQuery.data;
  const shoppingItems = shoppingList?.items ?? [];
  const checkedItems = shoppingItems.filter((item) => item.checked).length;
  const shoppingProgress =
    shoppingItems.length > 0 ? (checkedItems / shoppingItems.length) * 100 : undefined;

  const targets = targetsQuery.data;

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p
            className="text-xs font-medium text-brand-700 dark:text-brand-300"
            suppressHydrationWarning
          >
            {todayLabel}, {todayDate}
          </p>
          <h1
            id="dashboard-title"
            className="mt-2 font-editorial text-[2rem] leading-[1.1] font-medium tracking-[-0.01em] text-balance text-stone-900 md:text-[2.6rem] dark:text-stone-50"
          >
            Halo, {userName}
          </h1>
          <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-pretty text-stone-500 dark:text-stone-400">
            Temukan pilihan makanan yang sesuai kebutuhan keluarga dan anggaran harianmu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href={profile ? "/explore" : "/onboarding/family"} size="md">
            <Sparkles className="size-4" aria-hidden="true" />
            {profile ? "Buat rekomendasi" : "Lengkapi profil"}
          </ButtonLink>
          <ButtonLink href="/meal-planner" intent="secondary" size="md">
            <CalendarDays className="size-4" aria-hidden="true" />
            Perencana Makan
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="today-summary-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="today-summary-title"
              className="text-lg font-bold text-stone-900 dark:text-stone-50"
            >
              Ringkasan hari ini
            </h2>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Menu, anggaran, belanja, dan progres jadwal keluarga.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={UtensilsCrossed}
            label="Menu hari ini"
            value={hasTodayPlan ? `${todayEntries.length} menu` : "Belum ada"}
            hint={
              mealPlanQuery.isError
                ? "Jadwal gagal dimuat."
                : hasTodayPlan
                  ? todayEntries
                      .slice(0, 2)
                      .map((entry) => `${MEAL_SLOT_LABELS[entry.slot]}: ${entry.recipe.name}`)
                      .join(" • ")
                  : `Belum ada jadwal untuk ${todayLabel}.`
            }
            href="/meal-planner"
            linkLabel="Atur jadwal"
            loading={mealPlanQuery.isPending}
          />
          <SummaryCard
            icon={Wallet}
            label="Anggaran hari ini"
            value={budgetCost !== null ? formatRupiah(Math.round(budgetCost)) : "—"}
            hint={budgetHint}
            href="/explore"
            linkLabel="Buka Jelajahi"
            loading={mealPlanQuery.isPending || (mintaRekomendasi && recommendations.isPending)}
            progress={budgetProgress}
            tone={overBudget ? "danger" : "brand"}
          />
          <SummaryCard
            icon={ShoppingBasket}
            label="Daftar belanja"
            value={
              shoppingItems.length > 0
                ? formatRupiah(Math.round(shoppingList?.totalEstimatedCost ?? 0))
                : "Belum ada"
            }
            hint={
              shoppingQuery.isError
                ? "Daftar belanja gagal dimuat."
                : shoppingItems.length > 0
                  ? `${checkedItems}/${shoppingItems.length} bahan sudah dibeli`
                  : "Buat daftar dari Perencana Makan."
            }
            href="/shopping-list"
            linkLabel="Buka daftar belanja"
            loading={shoppingQuery.isPending}
            progress={shoppingProgress}
          />
          <SummaryCard
            icon={CalendarDays}
            label="Progres pekan ini"
            value={`${plannedDays}/7 hari`}
            hint={
              mealPlanQuery.isError
                ? "Jadwal gagal dimuat."
                : `${weekEntries.length} menu terjadwal${favoriteCount > 0 ? ` • ${favoriteCount} favorit` : ""}`
            }
            href="/meal-planner"
            linkLabel="Lihat perencana makan"
            loading={mealPlanQuery.isPending}
            progress={(plannedDays / 7) * 100}
          />
        </div>
      </section>

      {profileQuery.isPending ? (
        <div className="glass-subtle h-32 animate-pulse rounded-2xl" />
      ) : !profile ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/40">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            Profil keluarga belum lengkap
          </p>
          <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
            Lengkapi data keluarga agar rekomendasi menu dapat disesuaikan dengan kebutuhanmu.
          </p>
          <div className="mt-4">
            <ButtonLink href="/onboarding/family">Lengkapi Profil</ButtonLink>
          </div>
        </div>
      ) : (
        <GlassCard radius="2xl" className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 p-5 md:p-6 dark:border-stone-800">
            <div>
              <div className="flex items-center gap-2">
                <User className="size-[18px] text-brand-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                  Profil Keluarga
                </h2>
              </div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                Data keluarga digunakan sebagai dasar penyusunan rekomendasi menu.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ButtonLink
                href="/onboarding/family?edit=1"
                intent="ghost"
                size="sm"
                className="min-h-11"
              >
                Ubah profil
              </ButtonLink>
              <Button
                intent="secondary"
                size="sm"
                className="min-h-11"
                onClick={() => setDetailTerbuka(true)}
                aria-haspopup="dialog"
              >
                Lihat detail
              </Button>
            </div>
          </div>

          <div className="grid sm:grid-cols-3">
            <div className="border-b border-stone-100 p-5 sm:border-r sm:border-b-0 dark:border-stone-800">
              <p className="text-[11px] font-medium text-stone-400">Anggota keluarga</p>
              <p className="mt-1 text-xl font-bold text-stone-900 dark:text-stone-50">
                {profile.members.length} orang
              </p>
              <p className="mt-1 truncate text-xs text-stone-500 dark:text-stone-400">
                {profile.members
                  .slice(0, 3)
                  .map((member) => member.name)
                  .join(", ")}
                {profile.members.length > 3 ? ` +${profile.members.length - 3}` : ""}
              </p>
            </div>
            <div className="border-b border-stone-100 p-5 sm:border-r sm:border-b-0 dark:border-stone-800">
              <p className="text-[11px] font-medium text-stone-400">Anggaran harian</p>
              <p className="mt-1 text-xl font-bold text-stone-900 dark:text-stone-50">
                {formatRupiah(profile.dailyBudget)}
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Anggaran keluarga per hari
              </p>
            </div>
            <div className="p-5">
              <p className="text-[11px] font-medium text-stone-400">Wilayah</p>
              <p className="mt-1 text-xl font-bold text-stone-900 dark:text-stone-50">
                {profile.region}
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Fokus pangan lokal Madiun
              </p>
            </div>
          </div>

          {targets ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-stone-100 px-5 py-3 text-xs text-stone-500 md:px-6 dark:border-stone-800 dark:text-stone-400">
              <span className="font-semibold text-stone-600 dark:text-stone-300">
                Target gizi harian
              </span>
              <span>
                Energi{" "}
                <strong className="text-stone-800 dark:text-stone-100">
                  {formatNumber(Math.round(targets.dailyEnergy))} kkal
                </strong>
              </span>
              <span>
                Protein{" "}
                <strong className="text-stone-800 dark:text-stone-100">
                  {formatNumber(Math.round(targets.dailyProtein))} g
                </strong>
              </span>
            </div>
          ) : null}

          {profile.avoidedIngredients.length > 0 ? (
            <div className="border-t border-stone-100 px-5 py-3 md:px-6 dark:border-stone-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  Pantangan:
                </span>
                {profile.avoidedIngredients.map((item) => (
                  <Badge key={item} tone="danger">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </GlassCard>
      )}

      {profile ? (
        <FamilyProfileDialog
          profile={profile}
          open={detailTerbuka}
          onOpenChange={setDetailTerbuka}
        />
      ) : null}

      <section aria-labelledby="recommendation-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="recommendation-title"
              className="text-xl font-bold text-stone-900 dark:text-stone-50"
            >
              Menu untuk keluargamu
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              {profile
                ? `Disesuaikan dengan profil, anggaran ${formatRupiah(profile.dailyBudget)}, dan tujuan ${GOAL_LABELS[goal]}.`
                : "Lengkapi profil keluarga untuk mendapatkan rekomendasi."}
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            Atur di Jelajahi
          </Link>
        </div>

        {!profile ? (
          <div className="glass-subtle rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              Belum ada rekomendasi
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              Lengkapi profil keluarga terlebih dahulu, lalu buat rekomendasi melalui Jelajahi.
            </p>
            <div className="mt-4">
              <ButtonLink href="/onboarding/family">Lengkapi Profil</ButtonLink>
            </div>
          </div>
        ) : !mintaRekomendasi ? (
          <div className="glass-subtle rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              Rekomendasi tidak dimuat otomatis
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              Supaya kuota rekomendasi (5x per jam) tidak terpakai hanya dengan membuka Dasbor,
              muat rekomendasi saat dibutuhkan.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button intent="primary" onClick={() => setMintaRekomendasi(true)}>
                Tampilkan rekomendasi
              </Button>
              <ButtonLink href="/explore" intent="secondary">
                Atur di Jelajahi
              </ButtonLink>
            </div>
          </div>
        ) : recommendations.isPending ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <RecipeCardSkeleton key={index} />
            ))}
          </div>
        ) : recommendations.isError ? (
          <ErrorState
            title="Rekomendasi belum dapat dimuat"
            message={
              recommendations.error instanceof Error
                ? recommendations.error.message
                : "Terjadi kesalahan."
            }
            action={
              <Button
                intent="danger"
                onClick={() => void recommendations.refetch()}
                loading={recommendations.isFetching}
              >
                Coba Lagi
              </Button>
            }
          />
        ) : !recommendations.data || recommendations.data.meals.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              Belum ada rekomendasi
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              Coba buat rekomendasi menu melalui Jelajahi berdasarkan kebutuhan keluarga.
            </p>
            <div className="mt-4">
              <ButtonLink href="/explore">Buka Jelajahi</ButtonLink>
            </div>
          </div>
        ) : (
          <MealPlanResults plan={recommendations.data} compact />
        )}
      </section>

      <section aria-labelledby="activity-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="activity-title"
              className="text-xl font-bold text-stone-900 dark:text-stone-50"
            >
              Aktivitas terakhir
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Menu yang terakhir kamu simpan dari Jelajahi atau Perencana Makan.
            </p>
          </div>
          <Link
            href="/history"
            className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            Lihat riwayat
          </Link>
        </div>

        {historyQuery.isPending ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
        ) : historyQuery.isError ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Riwayat belum dapat dimuat.
          </p>
        ) : recentHistory.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-5 text-sm text-stone-500 dark:text-stone-400">
            Belum ada riwayat. Simpan rekomendasi dari Jelajahi atau Perencana Makan.
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {recentHistory.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={`/recipes/${entry.recipe.id}`}
                  className="glass flex h-full items-start gap-3 rounded-2xl p-4 transition hover:border-brand-200 dark:hover:border-brand-800"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                    <History className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-stone-800 dark:text-stone-100">
                      {entry.recipe.name}
                    </span>
                    <span className="mt-1 block text-[11px] text-stone-500 dark:text-stone-400">
                      {entry.kind === "meal-plan" ? "Perencana Makan" : "Jelajahi"} •{" "}
                      {formatDateId(entry.savedAt)}
                    </span>
                    {entry.favorite ? (
                      <Badge tone="harvest" className="mt-2">
                        Favorit
                      </Badge>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t border-stone-200 pt-4 dark:border-stone-800">
        <p className="max-w-[75ch] text-xs leading-relaxed text-pretty text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-stone-700 dark:text-stone-200">Saran.</span>{" "}
          Kombinasikan bahan lokal dengan sumber protein agar menu tetap sederhana, terjangkau, dan
          bergizi.
        </p>
      </section>
    </div>
  );
}
