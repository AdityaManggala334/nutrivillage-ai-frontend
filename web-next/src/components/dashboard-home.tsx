"use client";

import { ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ErrorState } from "@/components/error-state";
import { FamilyProfileDialog } from "@/components/family-profile-dialog";
import { Badge, Button, ButtonLink, RecipeCardSkeleton } from "@/components/ui";
import { MealPlanResults } from "@/components/meal-plan-results";
import { useRecommendations } from "@/hooks/use-recommendations";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { MEAL_SLOT_OPTIONS } from "@/schemas/explore";
import { formatRupiah } from "@/lib/utils";
import type { ExploreFormData } from "@/schemas/explore";
import type { FamilyProfile } from "@/schemas/profile";

const toPayload = (profile: FamilyProfile): ExploreFormData => ({
  dailyBudget: profile.dailyBudget,
  goal: "seimbang",
  // Dashboard memakai slot default (n pertama) sesuai mealsPerDay profil.
  mealSlots: MEAL_SLOT_OPTIONS.map((o) => o.value).slice(0, Math.min(Math.max(profile.mealsPerDay, 1), 5)),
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
  mealsPerDay: profile.mealsPerDay,
  includeSusu: profile.includeSusu,
});

/** FR-07: halaman utama dashboard. */
export function DashboardHome() {
  const { data: user } = useSession();
  const profileQuery = useProfile();
  const profile = profileQuery.data ?? null;
  const payload = profile ? toPayload(profile) : null;
  const recommendations = useRecommendations(payload);
  const [detailTerbuka, setDetailTerbuka] = useState(false);

  const userName = user?.name ?? "Keluarga";

  return (
    <div className="space-y-7">
      {/* Sapaan — satu judul, tanpa label kecil di atasnya */}
      <section>
        <h1
          id="dashboard-title"
          className="font-editorial text-[2rem] leading-[1.1] font-medium tracking-[-0.01em] text-balance text-stone-900 md:text-[2.6rem] dark:text-stone-50"
        >
          Halo, {userName}
        </h1>
        <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-pretty text-stone-500 dark:text-stone-400">
          Temukan pilihan makanan yang sesuai kebutuhan keluarga dan budget harianmu.
        </p>
      </section>

      {/* Profile summary — sengaja dipertahankan seperti versi lama */}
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
        <section className="glass overflow-hidden rounded-2xl">
          <div className="flex items-start justify-between gap-5 border-b border-stone-100 p-5 md:p-6">
            <div>
              <div className="flex items-center gap-2">
                <User className="size-[18px] text-brand-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-stone-900">Profil Keluarga</h2>
              </div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-500">
                Data keluarga digunakan sebagai dasar penyusunan rekomendasi menu.
              </p>
            </div>
            {/* B2: tombol ini dulu menuju /onboarding, yang langsung
                meng-redirect balik ke dashboard jika profil sudah lengkap -
                terlihat seperti tombol yang hanya me-refresh halaman. */}
            <button
              type="button"
              onClick={() => setDetailTerbuka(true)}
              className="hidden items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900 sm:flex"
            >
              Lihat detail
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3">
            <div className="border-b border-stone-100 p-5 sm:border-r sm:border-b-0">
              <p className="text-[11px] font-medium text-stone-400">Anggota keluarga</p>
              <p className="mt-1 text-xl font-bold text-stone-900">{profile.members.length} orang</p>
              <p className="mt-1 truncate text-xs text-stone-500">
                {profile.members
                  .slice(0, 3)
                  .map((member) => member.name)
                  .join(", ")}
                {profile.members.length > 3 ? ` +${profile.members.length - 3}` : ""}
              </p>
            </div>
            <div className="border-b border-stone-100 p-5 sm:border-r sm:border-b-0">
              <p className="text-[11px] font-medium text-stone-400">Budget harian</p>
              <p className="mt-1 text-xl font-bold text-stone-900">
                {formatRupiah(profile.dailyBudget)}
              </p>
              <p className="mt-1 text-xs text-stone-500">Anggaran keluarga per hari</p>
            </div>
            <div className="p-5">
              <p className="text-[11px] font-medium text-stone-400">Wilayah</p>
              <p className="mt-1 text-xl font-bold text-stone-900">{profile.region}</p>
              <p className="mt-1 text-xs text-stone-500">Fokus pangan lokal Madiun</p>
            </div>
          </div>

          {profile.avoidedIngredients.length > 0 ? (
            <div className="border-t border-stone-100 px-5 py-3 md:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-stone-500">Pantangan:</span>
                {profile.avoidedIngredients.map((item) => (
                  <Badge key={item} tone="danger">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* B2: modal detail profil keluarga dari Beranda */}
      {profile ? (
        <FamilyProfileDialog
          profile={profile}
          open={detailTerbuka}
          onOpenChange={setDetailTerbuka}
        />
      ) : null}

      {/* Rekomendasi — lebar penuh setelah kolom kanan dihapus */}
      <section aria-labelledby="recommendation-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="recommendation-title" className="text-xl font-bold text-stone-900 dark:text-stone-50">
              Menu untuk keluargamu
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Disesuaikan dengan profil dan budget keluarga.
            </p>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            Lihat semua
          </Link>
        </div>

        {!profile ? (
          <div className="glass-subtle rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-stone-800">Belum ada rekomendasi</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
              Lengkapi profil keluarga terlebih dahulu, lalu buat rekomendasi melalui Explore.
            </p>
            <div className="mt-4">
              <ButtonLink href="/onboarding/family">Lengkapi Profil</ButtonLink>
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
            <p className="text-sm font-semibold text-stone-800">Belum ada rekomendasi</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
              Coba buat rekomendasi menu melalui Explore berdasarkan kebutuhan keluarga.
            </p>
            <div className="mt-4">
              <ButtonLink href="/explore">Buka Explore</ButtonLink>
            </div>
          </div>
        ) : (
          <MealPlanResults plan={recommendations.data!} compact />
        )}
      </section>

      {/* Catatan penutup — teks biasa, bukan kartu berwarna */}
      <section className="border-t border-stone-200 pt-4 dark:border-stone-800">
        <p className="max-w-[75ch] text-xs leading-relaxed text-pretty text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-stone-700 dark:text-stone-200">Tips.</span> Kombinasikan
          bahan lokal dengan sumber protein agar menu tetap sederhana, terjangkau, dan bergizi.
        </p>
      </section>
    </div>
  );
}
