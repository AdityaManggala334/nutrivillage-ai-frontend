"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AiExplanation } from "@/components/ai-explanation";
import { ShareBar } from "@/components/explore/gizi-bar";
import { NutritionFacts } from "@/components/nutrition-facts";
import { PriceDisclaimer } from "@/components/price-disclaimer";
import { PriceFreshnessBadge } from "@/components/price-freshness-badge";
import { RecipeImage } from "@/components/recipe-image";
import { RecipeIngredients } from "@/components/recipe-ingredients";
import { RecipeSteps } from "@/components/recipe-steps";
import { SppgMenuActions } from "@/components/sppg/sppg-menu-actions";
import { Badge, ButtonLink, GlassCard } from "@/components/ui";
import { SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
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
 * Susunan informasinya mengikuti halaman resep umum (gambar, gizi, penjelasan
 * AI, bahan, cara masak, keamanan pangan). Konteks paket dibaca dari
 * sessionStorage; panel aksi tetap khusus SPPG karena sasarannya kelompok.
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

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          {recipe ? (
            <RecipeImage
              imageKey={recipe.imageKey}
              imageUrl={recipe.imageUrl}
              alt={recipe.imageAlt}
              className="h-56 w-full rounded-2xl sm:h-72"
              priority
            />
          ) : null}

          <GlassCard className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{komponen}</Badge>
              {recipe ? <Badge tone="neutral">{recipe.category}</Badge> : null}
              {recipe?.isLocal ? <Badge tone="harvest">Pangan lokal</Badge> : null}
              {recipe?.inSeason ? <Badge tone="info">Musim ini</Badge> : null}
              {item.allergens.length ? (
                <Badge tone="harvest">Alergen: {item.allergens.join(", ")}</Badge>
              ) : (
                <Badge tone="neutral">Tanpa alergen tercatat</Badge>
              )}
              {recipe ? <PriceFreshnessBadge recipe={recipe} /> : null}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-stone-900 sm:text-3xl dark:text-stone-50">
              {item.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-stone-600 dark:text-stone-300">
              {recipe?.description ?? `Bagian dari paket ${label} — ${plan.school}.`}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {group.students} siswa · sajian {serving} · {formatRupiah(item.cost)} per porsi
            </p>
            {recipe ? (
              <div className="mt-3">
                <PriceDisclaimer />
              </div>
            ) : null}
          </GlassCard>

          {recipe ? (
            <NutritionFacts
              nutrition={recipe.nutrition}
              servings={recipe.servings}
              servingsLabel="per 1 porsi sajian"
            />
          ) : null}

          <AiExplanation
            recipeId={String(item.recipeId)}
            audience={`petugas SPPG, satu porsi untuk siswa ${label}`}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <GlassCard className="p-5">
              <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                Gizi mikro &amp; batas GGL
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Angka dari mesin rekomendasi untuk porsi menu ini.
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <Nilai label="Kalsium" value={`${Math.round(item.calciumMg)} mg`} />
                <Nilai label="Besi" value={`${item.ironMg.toFixed(1)} mg`} />
                <Nilai label="Vitamin A" value={`${Math.round(item.vitaminAMcg)} mcg`} />
                <Nilai label="Vitamin C" value={`${Math.round(item.vitaminCMcg)} mg`} />
                <Nilai label="Gula" value={`${item.sugarG.toFixed(1)} g`} />
                <Nilai label="Natrium" value={`${Math.round(item.sodiumMg)} mg`} />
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
                Batang bukan pemenuhan target gizi, melainkan porsi menu ini di dalam paket. Skala
                penuh = seluruh porsi.
              </p>
            </GlassCard>
          </div>

          {safetyNote}
          {recipe ? <RecipeSteps recipe={recipe} /> : null}

          <GlassCard className="p-5">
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
          </GlassCard>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          {recipe ? <RecipeIngredients recipe={recipe} /> : null}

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
            />
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}

function Nilai({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-[11px] text-stone-500">{label}</dt>
      <dd className="text-sm font-semibold text-stone-800 tabular-nums dark:text-stone-100">
        {value}
      </dd>
    </div>
  );
}
