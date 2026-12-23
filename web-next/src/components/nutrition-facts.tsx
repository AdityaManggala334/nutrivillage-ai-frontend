import { Badge } from "@/components/ui";
import {
  formatNilaiAtauBelumTersedia,
  labelKualitasData,
  toneKualitasData,
} from "@/lib/nutrition-display";
import type { NutrientQuality } from "@/schemas/quality";
import { cn } from "@/lib/utils";
import type { NutritionInfo } from "@/schemas/domain";

interface Macro {
  readonly key: keyof NutritionInfo;
  readonly qualityKey: string;
  readonly label: string;
  readonly unit: string;
  readonly max: number;
  readonly color: string;
}

const MACROS: readonly Macro[] = [
  { key: "calories", qualityKey: "kalori", label: "Kalori", unit: "kkal", max: 700, color: "bg-harvest-400" },
  { key: "protein", qualityKey: "protein", label: "Protein", unit: "g", max: 40, color: "bg-brand-500" },
  { key: "carbohydrates", qualityKey: "karbohidrat", label: "Karbohidrat", unit: "g", max: 80, color: "bg-sky-500" },
  { key: "fat", qualityKey: "lemak", label: "Lemak", unit: "g", max: 40, color: "bg-rose-400" },
  { key: "fiber", qualityKey: "serat", label: "Serat", unit: "g", max: 12, color: "bg-lime-500" },
];

function sumberRingkas(meta: NutrientQuality | undefined): string | null {
  if (!meta) return null;
  const bagian: string[] = [];
  const rujukan = meta.source_ref ?? meta.source_url;
  if (rujukan) bagian.push(String(rujukan));
  if (meta.source) bagian.push(String(meta.source));
  if (meta.estimation_method) bagian.push(`metode: ${meta.estimation_method}`);
  return bagian.length ? bagian.join(" · ") : null;
}

export interface NutritionFactsProps {
  readonly nutrition: NutritionInfo;
  readonly servings: number;
  /** Ganti label bawaan (mis. "per porsi sajian" di paket SPPG). */
  readonly servingsLabel?: string;
  /** Metadata kualitas per nutrien dari backend (kunci engine). */
  readonly quality?: Record<string, NutrientQuality>;
}

/** FR-11: informasi gizi detail. RSC presentational. */
export function NutritionFacts({
  nutrition,
  servings,
  servingsLabel,
  quality,
}: NutritionFactsProps) {
  return (
    <section aria-labelledby="gizi-heading" className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 id="gizi-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Informasi Gizi
        </h2>
        <span className="text-xs text-stone-500 dark:text-stone-400">
          {servingsLabel ?? `per ${servings} porsi keluarga`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {MACROS.map((macro, index) => {
          const value = nutrition[macro.key];
          const meta = quality?.[macro.qualityKey];
          const sumber = sumberRingkas(meta);
          const percent =
            value === null ? null : Math.min(100, Math.round((value / macro.max) * 100));
          const isLast = index === MACROS.length - 1;
          return (
            <div
              key={macro.key}
              className={cn(
                "glass-subtle rounded-xl p-3",
                isLast && "col-span-2 sm:col-span-1",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-1">
                <p className="text-xs text-stone-500 dark:text-stone-400">{macro.label}</p>
                {meta ? (
                  <Badge tone={toneKualitasData(meta.status)}>
                    {labelKualitasData(meta.status)}
                  </Badge>
                ) : null}
              </div>
              <p className="text-lg font-bold text-stone-900 dark:text-stone-50">
                {value === null ? (
                  <span className="text-sm font-medium text-stone-500">Belum tersedia</span>
                ) : (
                  <>
                    {formatNilaiAtauBelumTersedia(value, "")}
                    <span className="ml-1 text-xs font-medium text-stone-400">{macro.unit}</span>
                  </>
                )}
              </p>
              {percent !== null ? (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                  <div
                    className={cn("h-full rounded-full", macro.color)}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              ) : null}
              {sumber ? (
                <p className="mt-1 text-[10px] leading-snug text-stone-400">{sumber}</p>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="text-[11px] leading-relaxed text-stone-400">
        Angka kosong ditampilkan sebagai belum tersedia, bukan nol. Status kualitas mengikuti
        metadata per nutrien dari backend.
      </p>
    </section>
  );
}
