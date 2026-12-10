import { GOAL_WEIGHTS, SAW_DIMENSIONS, type SawDimension } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { RecommendationGoal } from "@/schemas/domain";

/** Warna segmen; legenda tetap menyebut nama dimensi, jadi bukan satu-satunya penanda. */
const SEGMENT_COLOR: Readonly<Record<SawDimension, string>> = {
  nutrition: "bg-brand-600",
  budget: "bg-harvest-400",
  local: "bg-brand-300",
  season: "bg-stone-400 dark:bg-stone-500",
};

export interface GoalWeightStripProps {
  readonly goal: RecommendationGoal;
}

/**
 * Bobot SAW yang dipakai mesin untuk tujuan terpilih.
 * Empat kriteria inilah yang menentukan peringkat menu, jadi ditampilkan
 * apa adanya — bukan hiasan. Angka persen juga ditulis sebagai teks.
 */
export function GoalWeightStrip({ goal }: GoalWeightStripProps) {
  const weights = GOAL_WEIGHTS[goal];

  return (
    <div className="mt-2 space-y-2">
      <div aria-hidden="true" className="flex h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
        {SAW_DIMENSIONS.map((dimension) => (
          <span
            key={dimension.key}
            className={cn("h-full", SEGMENT_COLOR[dimension.key])}
            style={{ width: `${weights[dimension.key]}%` }}
          />
        ))}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        {SAW_DIMENSIONS.map((dimension) => (
          <div key={dimension.key} className="flex items-baseline justify-between gap-2 text-[11px]">
            <dt className="text-stone-500 dark:text-stone-400">{dimension.label}</dt>
            <dd className="font-semibold tabular-nums text-stone-700 dark:text-stone-200">
              {weights[dimension.key]}%
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
