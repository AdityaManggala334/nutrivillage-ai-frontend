"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AiExplanation } from "@/components/ai-explanation";
import { DetailMenuTabs } from "@/components/detail-menu-tabs";
import { ShareBar } from "@/components/explore/gizi-bar";
import { HargaMenuPanel } from "@/components/harga-menu-panel";
import { QuickNutrition } from "@/components/quick-nutrition";
import { RecipeImage } from "@/components/recipe-image";
import { RecipeIngredients } from "@/components/recipe-ingredients";
import { RecipeSteps } from "@/components/recipe-steps";
import { SppgMenuActions } from "@/components/sppg/sppg-menu-actions";
import { Badge, ButtonLink, GlassCard } from "@/components/ui";
import { SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import { labelKualitasData } from "@/lib/nutrition-display";
import type { Recipe, SppgComponent } from "@/schemas/domain";
import { SppgPlanSchema, type SppgPlan } from "@/schemas/sppg-plan";
import {
  BENEFICIARY_LEVEL_LABELS,
  SERVING_TIME_LABELS,
  servingTimeOf,
  type BeneficiaryLevel,
} from "@/schemas/school";
import { loadSppgPlan } from "@/stores/sppg-store";

const LEVELS = Object.keys(BENEFICIARY_LEVEL_LABELS) as BeneficiaryLevel[];

interface Props {
  readonly level: string;
  readonly groupIndex: number;
  readonly recipeId: number;
  readonly planHash: string;
  /** Detail resep dari halaman umum (gambar, gizi, bahan, cara masak). */
  readonly recipe: Recipe | null;
  /** Catatan keamanan pangan: server component, dirender di halaman. */
  readonly safetyNote?: ReactNode;
}

/**
 * Detail satu menu di dalam paket MBG satu jenjang.
 *
 * Tampilan ringkas: foto, ringkasan, harga menu, bahan, cara masak, gizi per
 * porsi, keamanan pangan, dan aksi. Detail penilaian paket (gizi mikro,
 * kontribusi, skor SAW) dilipat di bawah agar halaman tidak terlalu panjang.
 */
export function SppgMenuDetail({
  level,
  groupIndex,
  recipeId,
  planHash,
  recipe,
  safetyNote,
}: Props) {
  const [plan, setPlan] = useState<SppgPlan | null>(null);
  const [dimuat, setDimuat] = useState(false);

  useEffect(() => {
    const tersimpan = planHash ? loadSppgPlan<unknown>(planHash) : null;
    const parsed = SppgPlanSchema.safeParse(tersimpan);
    setPlan(parsed.success ? parsed.data : null);
    setDimuat(true);
  }, [planHash]);

  if (!dimuat) {
    return (
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat menu&hellip;
      </div>
    );
  }

  const group = plan?.groups[groupIndex] ?? null;
  const levelValid = LEVELS.includes(level as BeneficiaryLevel);
  const item = group?.items.find((entry) => entry.recipeId === recipeId) ?? null;
  const detailHref = `/sppg/explore/${encodeURIComponent(level)}?h=${planHash}&g=${groupIndex}`;

  if (!plan || !group || !item || !levelValid || group.level !== level) {
    return (
      <div className="space-y-4">
        <ButtonLink href={detailHref} intent="secondary">
          Kembali
        </ButtonLink>
        <GlassCard className="p-8 text-center">
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
            Menu tidak ditemukan
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
            Rincian menu dibaca dari paket yang sedang dibuka di tab ini. Kembali ke Explore, susun
            ulang rekomendasi, lalu klik menunya.
          </p>
          <ButtonLink href="/sppg/explore" intent="secondary" className="mt-4">
            Kembali ke Explore
          </ButtonLink>
        </GlassCard>
      </div>
    );
  }

  const label = BENEFICIARY_LEVEL_LABELS[group.level as BeneficiaryLevel] ?? group.label;
  const serving = SERVING_TIME_LABELS[servingTimeOf(group.level as BeneficiaryLevel)];
  const komponen =
    SPPG_COMPONENT_LABELS[item.slot as keyof typeof SPPG_COMPONENT_LABELS] ?? item.slot;

  const porsiKcal = group.items.reduce((total, entry) => total + entry.calories, 0);
  const porsiProtein = group.items.reduce((total, entry) => total + entry.protein, 0);
  const porsiBiaya = group.items.reduce((total, entry) => total + entry.cost, 0);
  const allergenMeta = item.allergenQuality;
  const allergenStatus =
    typeof allergenMeta?.status === "string" ? allergenMeta.status : "belum_diketahui";

  const nilaiItem = (
    kunci: string,
    nilai: number,
    unit: string,
    desimal = 0,
  ): string => {
    const meta = item.nutritionQuality?.[kunci];
    if (meta && (meta.status === "unknown" || meta.status === "not_available" || meta.value === null)) {
      return "Belum tersedia";
    }
    const teks = desimal > 0 ? nilai.toFixed(desimal) : String(Math.round(nilai));
    return `${teks} ${unit}`;
  };
  const statusItem = (kunci: string): string | null => {
    const meta = item.nutritionQuality?.[kunci];
    return meta ? labelKualitasData(meta.status) : null;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <ButtonLink href={detailHref} intent="secondary">
          Kembali
        </ButtonLink>
        <ButtonLink href="/sppg/explore" intent="outline">
          Kembali ke Explore
        </ButtonLink>
      </div>

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-stone-500"
      >
        <Link href="/sppg/explore" className="hover:underline">
          Explore
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={detailHref} className="hover:underline">
          {label}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-stone-700 dark:text-stone-200">
          {item.name}
        </span>
      </nav>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="grid sm:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          {recipe ? (
            <RecipeImage
              imageKey={recipe.imageKey}
              imageUrl={recipe.imageUrl}
              alt={recipe.imageAlt}
              className="h-56 w-full sm:h-full sm:min-h-64"
              priority
            />
          ) : null}
          <div className="space-y-3 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{komponen}</Badge>
              {recipe ? <Badge tone="neutral">{recipe.category}</Badge> : null}
              {recipe?.isLocal ? <Badge tone="harvest">Pangan lokal</Badge> : null}
              {recipe?.inSeason ? <Badge tone="info">Musim ini</Badge> : null}
              {item.allergens.length ? (
                <Badge tone="harvest">Alergen: {item.allergens.join(", ")}</Badge>
              ) : allergenStatus === "diketahui" ? (
                <Badge tone="neutral">Tidak ada alergen pada bukti tersedia</Badge>
              ) : (
                <Badge tone="neutral">Bukti alergen belum tersedia</Badge>
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 sm:text-3xl dark:text-stone-50">
              {item.name}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {recipe?.description ?? `Bagian dari paket ${label} — ${plan.school}.`}
            </p>
            <p className="text-xs text-stone-500">
              {group.students} siswa · sajian {serving} · {formatRupiah(item.cost)} per porsi
            </p>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-5">
          {recipe ? (
            <DetailMenuTabs
              jumlahBahan={recipe.ingredients.length}
              bahan={<RecipeIngredients recipe={recipe} />}
              langkah={<RecipeSteps recipe={recipe} />}
              biaya={<HargaMenuPanel recipe={recipe} />}
            />
          ) : null}

          <AiExplanation
            recipeId={String(item.recipeId)}
            audience={`petugas SPPG, satu porsi untuk siswa ${label}`}
          />

          {safetyNote}

          <details className="glass rounded-2xl p-4">
            <summary className="cursor-pointer text-sm font-semibold text-stone-800 dark:text-stone-100">
              Detail penilaian paket (gizi mikro, kontribusi, skor SAW)
            </summary>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <GlassCard className="p-5">
                <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                  Gizi mikro &amp; batas GGL
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  Angka dari mesin rekomendasi untuk porsi menu ini.
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-3">
                  <Nilai label="Kalsium" value={nilaiItem("kalsium_mg", item.calciumMg, "mg")} status={statusItem("kalsium_mg")} />
                  <Nilai label="Besi" value={nilaiItem("besi_mg", item.ironMg, "mg", 1)} status={statusItem("besi_mg")} />
                  <Nilai label="Vitamin A" value={nilaiItem("vitamin_a_mcg", item.vitaminAMcg, "mcg")} status={statusItem("vitamin_a_mcg")} />
                  <Nilai label="Vitamin C" value={nilaiItem("vitamin_c_mg", item.vitaminCMcg, "mg")} status={statusItem("vitamin_c_mg")} />
                  <Nilai label="Gula" value={nilaiItem("gula_g", item.sugarG, "g", 1)} status={statusItem("gula_g")} />
                  <Nilai label="Natrium" value={nilaiItem("natrium_mg", item.sodiumMg, "mg")} status={statusItem("natrium_mg")} />
                </dl>
              </GlassCard>

              <GlassCard className="p-5">
                <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                  Kontribusi pada paket
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  Perbandingan menu ini terhadap total satu porsi {label}.
                </p>
                <div className="mt-4 space-y-3">
                  <ShareBar
                    label={`Energi (${Math.round(item.calories)} dari ${Math.round(porsiKcal)} kkal)`}
                    value={item.calories}
                    total={porsiKcal}
                  />
                  <ShareBar
                    label={`Protein (${item.protein.toFixed(1)} dari ${porsiProtein.toFixed(1)} g)`}
                    value={item.protein}
                    total={porsiProtein}
                  />
                  <ShareBar
                    label={`Biaya (${formatRupiah(item.cost)} dari ${formatRupiah(porsiBiaya)})`}
                    value={item.cost}
                    total={porsiBiaya}
                  />
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
                  Batang bukan pemenuhan target gizi, melainkan porsi menu ini di dalam paket.
                  Skala penuh = seluruh porsi.
                </p>
              </GlassCard>
            </div>

            <div className="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800">
              <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                Skor kelayakan menu
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Skala 0–1 dari mesin SAW. Makin tinggi makin dipilih pada kriteria tersebut.
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <Nilai label="Gizi" value={item.scores.nutrition.toFixed(2)} />
                <Nilai label="Anggaran" value={item.scores.budget.toFixed(2)} />
                <Nilai label="Musim" value={item.scores.seasonal.toFixed(2)} />
                <Nilai label="Lokal" value={item.scores.local.toFixed(2)} />
                <Nilai label="Total" value={item.scores.total.toFixed(2)} />
              </dl>
            </div>
          </details>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          {recipe ? (
            <QuickNutrition
              nutrition={recipe.nutrition}
              servingLabel="per 1 porsi sajian"
            />
          ) : null}

          <GlassCard className="p-5">
            <p className="mb-4 text-sm font-semibold text-stone-800 dark:text-stone-100">
              Aksi Menu
            </p>
            <SppgMenuActions
              recipeId={item.recipeId}
              recipeName={item.name}
              component={item.slot as SppgComponent}
              level={group.level as BeneficiaryLevel}
              costPerPortion={item.cost}
              budgetPerPortion={group.budgetPerPortion}
            />
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}

function Nilai({
  label,
  value,
  status,
}: {
  readonly label: string;
  readonly value: string;
  readonly status?: string | null;
}) {
  return (
    <div>
      <dt className="text-[11px] text-stone-500">{label}</dt>
      <dd className="text-sm font-semibold text-stone-800 tabular-nums dark:text-stone-100">
        {value}
      </dd>
      {status ? <dd className="text-[10px] text-stone-400">{status}</dd> : null}
    </div>
  );
}
