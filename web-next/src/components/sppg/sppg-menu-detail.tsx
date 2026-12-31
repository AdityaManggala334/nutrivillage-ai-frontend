"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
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
import { SPPG_COMPONENT_LABELS, SPPG_REQUIRED_COMPONENTS } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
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
 * Layout utama mengikuti detail resep pengguna pribadi: foto di atas kartu,
 * nutrisi ringkas, penjelasan AI, lalu tab bahan/cara masak/biaya. Informasi
 * khusus SPPG ditempatkan di panel "Kecocokan Paket" pada sidebar.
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
        <span className="size-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" aria-hidden="true" />
        Memuat menu&hellip;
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
            Rincian menu dibaca dari paket yang sedang dibuka di tab ini. Kembali ke Jelajahi, susun
            ulang rekomendasi, lalu klik menunya.
          </p>
          <ButtonLink href="/sppg/explore" intent="secondary" className="mt-4">
            Kembali ke Jelajahi
          </ButtonLink>
        </GlassCard>
      </div>
    );
  }

  const label = BENEFICIARY_LEVEL_LABELS[group.level as BeneficiaryLevel] ?? group.label;
  const serving = SERVING_TIME_LABELS[servingTimeOf(group.level as BeneficiaryLevel)];
  const komponen =
    SPPG_COMPONENT_LABELS[item.slot as keyof typeof SPPG_COMPONENT_LABELS] ?? item.slot;
  const isRequired = SPPG_REQUIRED_COMPONENTS.includes(item.slot as SppgComponent);

  const porsiKcal = group.items.reduce((total, entry) => total + entry.calories, 0);
  const porsiProtein = group.items.reduce((total, entry) => total + entry.protein, 0);
  const porsiBiaya = group.items.reduce((total, entry) => total + entry.cost, 0);
  const allergenMeta = item.allergenQuality;
  const allergenStatus =
    typeof allergenMeta?.status === "string" ? allergenMeta.status : "belum_diketahui";

  const alergiPaket = (plan.allergies ?? [])
    .map((nilai) => nilai.trim().toLowerCase())
    .filter(Boolean);
  const alergenBentrok = item.allergens.filter((alergen) => {
    const token = alergen.trim().toLowerCase();
    return alergiPaket.some((pantangan) => token === pantangan || token.includes(pantangan) || pantangan.includes(token));
  });
  const alergenCocok = alergenBentrok.length === 0;
  const paguCocok = group.withinBudget && item.cost <= group.budgetPerPortion;
  const cocok = alergenCocok && paguCocok;
  const itemGglAman = item.sugarG <= 15 && item.sodiumMg <= 600;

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

  const paguTeks = `${formatRupiah(Math.round(item.cost))} dari pagu ${formatRupiah(Math.round(group.budgetPerPortion))}/porsi`;
  const alergenTeks =
    alergiPaket.length === 0
      ? alergenCocok
        ? "Tidak ada pantangan alergi yang dipilih"
        : "Periksa alergen menu"
      : alergenCocok
        ? `Cocok dengan pantangan: ${alergiPaket.join(", ")}`
        : `Bentrok dengan pantangan: ${alergenBentrok.join(", ")}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Detail Paket
        </Link>
        <ButtonLink href="/sppg/meal-planner" intent="ghost" size="sm" className="ml-auto">
          Buka Perencana Makan
        </ButtonLink>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {recipe ? (
              <RecipeImage
                imageKey={recipe.imageKey}
                imageUrl={recipe.imageUrl}
                alt={recipe.imageAlt}
                className="h-56 w-full sm:h-80"
                priority
              />
            ) : null}
            <div className="space-y-2.5 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-slate-50">
                    {item.name}
                  </h1>
                  <Badge tone="brand">{komponen}</Badge>
                  {recipe ? <Badge tone="neutral">{recipe.category}</Badge> : null}
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-bold shadow-sm",
                    paguCocok
                      ? "bg-emerald-500 text-white"
                      : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
                  )}
                >
                  {formatRupiah(Math.round(item.cost))} / Porsi
                </span>
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {recipe?.description ?? `Bagian dari paket ${label} — ${plan.school}.`}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                {recipe?.cookingTimeMin != null ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {recipe.cookingTimeMin} menit
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" aria-hidden="true" />
                  {group.students} siswa • sajian {serving}
                </span>
                {recipe?.isLocal ? (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Pangan lokal
                  </span>
                ) : null}
                {recipe?.inSeason ? (
                  <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                    Musim ini
                  </span>
                ) : null}
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    cocok
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
                  )}
                >
                  {cocok ? <CheckCircle2 className="size-3" aria-hidden="true" /> : <AlertTriangle className="size-3" aria-hidden="true" />}
                  {cocok ? "Cocok untuk paket" : "Perlu ditinjau"}
                </span>
                {item.allergens.length ? (
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                    Alergen: {item.allergens.join(", ")}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {allergenStatus === "diketahui"
                      ? "Tidak ada alergen pada bukti tersedia"
                      : "Bukti alergen belum tersedia"}
                  </span>
                )}
              </div>
            </div>
          </article>

          {recipe ? (
            <QuickNutrition
              nutrition={recipe.nutrition}
              servingLabel={`per 1 porsi untuk ${label}`}
            />
          ) : null}

          <AiExplanation
            recipeId={String(item.recipeId)}
            audience={`petugas SPPG, satu porsi untuk siswa ${label}`}
          />

          {recipe ? (
            <DetailMenuTabs
              jumlahBahan={recipe.ingredients.length}
              bahan={<RecipeIngredients recipe={recipe} />}
              langkah={<RecipeSteps recipe={recipe} />}
              biaya={<HargaMenuPanel recipe={recipe} />}
            />
          ) : null}

          <details className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800 dark:text-slate-100">
              Detail penilaian paket (gizi mikro, kontribusi, skor SAW)
            </summary>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Gizi mikro &amp; batas GGL
                </p>
                <p className="mt-1 text-xs text-slate-500">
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
              </section>

              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Kontribusi pada paket
                </p>
                <p className="mt-1 text-xs text-slate-500">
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
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  Batang bukan pemenuhan target gizi, melainkan porsi menu ini di dalam paket.
                  Skala penuh = seluruh porsi.
                </p>
              </section>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Skor kelayakan menu
              </p>
              <p className="mt-1 text-xs text-slate-500">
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
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Kecocokan Paket
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {label} • {group.students} siswa • sajian {serving}
            </p>
            <div
              className={cn(
                "mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold",
                cocok
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
              )}
            >
              {cocok ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{cocok ? "Cocok untuk paket ini" : "Perlu ditinjau sebelum dipakai"}</span>
            </div>

            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-start justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Komponen</span>
                <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
                  {komponen} ({isRequired ? "wajib" : "opsional"})
                </span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Pagu</span>
                <span
                  className={cn(
                    "text-right font-semibold",
                    paguCocok
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-red-700 dark:text-red-300",
                  )}
                >
                  {paguCocok ? "Sesuai" : "Melebihi"} — {paguTeks}
                </span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Alergen</span>
                <span
                  className={cn(
                    "text-right font-semibold",
                    alergenCocok
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-red-700 dark:text-red-300",
                  )}
                >
                  {alergenTeks}
                </span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">GGL</span>
                <span
                  className={cn(
                    "text-right font-semibold",
                    itemGglAman
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-amber-800 dark:text-amber-200",
                  )}
                >
                  {itemGglAman ? "Aman" : "Tinggi"} — gula {item.sugarG.toFixed(1)} g, natrium{" "}
                  {Math.round(item.sodiumMg)} mg
                </span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Sajian</span>
                <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
                  {serving} • {group.students} porsi
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Aksi Menu &amp; Paket
            </h2>
            <div className="mt-3">
              <SppgMenuActions
                recipeId={item.recipeId}
                recipeName={item.name}
                component={item.slot as SppgComponent}
                level={group.level as BeneficiaryLevel}
                costPerPortion={item.cost}
                budgetPerPortion={group.budgetPerPortion}
              />
            </div>
          </section>

          {safetyNote}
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
