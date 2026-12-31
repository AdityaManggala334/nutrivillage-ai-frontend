import { ArrowLeft, Clock, Users } from "lucide-react";
import Link from "next/link";
import { AiExplanation } from "@/components/ai-explanation";
import { DetailMenuTabs } from "@/components/detail-menu-tabs";
import { FoodSafetyNote } from "@/components/food-safety-note";
import { HargaMenuPanel } from "@/components/harga-menu-panel";
import { QuickNutrition } from "@/components/quick-nutrition";
import { RecipeActions } from "@/components/recipe-actions";
import { RecipeImage } from "@/components/recipe-image";
import { RecipeIngredients } from "@/components/recipe-ingredients";
import { RecipeSteps } from "@/components/recipe-steps";
import { Badge } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import type { Recipe } from "@/schemas/domain";

export interface RecipeDetailProps {
  readonly recipe: Recipe;
}

/** Detail resep ringkas mengikuti referensi "detail menu v2". */
export function RecipeDetail({ recipe }: RecipeDetailProps) {
  const transparansi = recipe.costTransparency;
  const hargaBulat = transparansi?.computed_total_per_portion_rounded ?? null;
  const lengkap = transparansi?.complete === true && hargaBulat != null;
  const hargaPorsi = hargaBulat ?? Math.round(recipe.estimatedCost);

  return (
    <div className="space-y-5">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Jelajahi
      </Link>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <RecipeImage
              imageKey={recipe.imageKey}
              imageUrl={recipe.imageUrl}
              alt={recipe.imageAlt}
              className="h-56 w-full sm:h-80"
              priority
            />
            <div className="space-y-2.5 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-slate-50">
                    {recipe.name}
                  </h1>
                  <Badge tone="neutral">{recipe.category}</Badge>
                </div>
                <span
                  className={
                    lengkap
                      ? "inline-flex shrink-0 items-center rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-bold text-white shadow-sm"
                      : "inline-flex shrink-0 items-center rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                  }
                >
                  {lengkap
                    ? `${formatRupiah(hargaPorsi)} / Porsi`
                    : `${formatRupiah(hargaPorsi)} / Porsi (parsial)`}
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {recipe.description}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                {recipe.cookingTimeMin != null ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {recipe.cookingTimeMin} menit
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" aria-hidden="true" />
                  {recipe.servings} porsi keluarga
                </span>
                {recipe.isLocal ? (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Pangan lokal
                  </span>
                ) : null}
                {recipe.inSeason ? (
                  <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                    Musim ini
                  </span>
                ) : null}
                {recipe.eligibilityResep === "QUARANTINED" ? (
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    Karantina — tidak untuk rekomendasi
                  </span>
                ) : recipe.eligibilityResep === "DISPLAY_ONLY" ? (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Hanya tampilan katalog
                  </span>
                ) : null}
              </div>
            </div>
          </article>

          <QuickNutrition
            nutrition={recipe.nutrition}
            servingLabel={`per 1 porsi dari ${recipe.servings} porsi`}
          />

          <AiExplanation recipeId={recipe.id} />

          <DetailMenuTabs
            jumlahBahan={recipe.ingredients.length}
            bahan={<RecipeIngredients recipe={recipe} />}
            langkah={<RecipeSteps recipe={recipe} />}
            biaya={<HargaMenuPanel recipe={recipe} />}
          />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Aksi Menu &amp; Rencana
            </h2>
            <div className="mt-3">
              <RecipeActions recipeId={recipe.id} recipeName={recipe.name} />
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-100">
              Estimasi Biaya:{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                {formatRupiah(hargaPorsi)} / Porsi
              </span>
            </p>
          </section>

          <FoodSafetyNote recipe={recipe} />
        </aside>
      </div>
    </div>
  );
}
