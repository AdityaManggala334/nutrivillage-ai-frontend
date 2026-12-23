import { BicepsFlexed, Droplet, Leaf, Wheat, Zap } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import type { NutritionInfo } from "@/schemas/domain";

const TILES = [
  {
    key: "protein",
    label: "Protein",
    icon: BicepsFlexed,
    box: "border-blue-100 bg-blue-50/70 dark:border-blue-900/50 dark:bg-blue-950/30",
    iconClass: "text-blue-600 dark:text-blue-300",
  },
  {
    key: "carbohydrates",
    label: "Karbohidrat",
    icon: Wheat,
    box: "border-amber-100 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30",
    iconClass: "text-amber-600 dark:text-amber-300",
  },
  {
    key: "fat",
    label: "Lemak",
    icon: Droplet,
    box: "border-yellow-100 bg-yellow-50/70 dark:border-yellow-900/50 dark:bg-yellow-950/30",
    iconClass: "text-yellow-600 dark:text-yellow-300",
  },
  {
    key: "fiber",
    label: "Serat",
    icon: Leaf,
    box: "border-emerald-100 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30",
    iconClass: "text-emerald-600 dark:text-emerald-300",
  },
] as const;

export interface QuickNutritionProps {
  readonly nutrition: NutritionInfo;
  readonly servingLabel: string;
}

/** Kandungan nutrisi per porsi yang ringkas (referensi detail menu v2). */
export function QuickNutrition({ nutrition, servingLabel }: QuickNutritionProps) {
  const kalori = nutrition.calories;
  return (
    <section
      aria-labelledby="gizi-ringkas-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="gizi-ringkas-heading"
          className="text-sm font-bold text-slate-900 dark:text-slate-50"
        >
          Kandungan Nutrisi <span className="font-medium text-slate-500">(Per Porsi)</span>
        </h2>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{servingLabel}</span>
      </div>

      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
        <div className="relative mx-auto flex size-28 items-center justify-center">
          <svg viewBox="0 0 112 112" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="ring-kalori-detail" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5eead4" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <circle
              cx="56"
              cy="56"
              r="46"
              fill="none"
              strokeWidth="9"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            {kalori !== null ? (
              <circle
                cx="56"
                cy="56"
                r="46"
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                stroke="url(#ring-kalori-detail)"
              />
            ) : null}
          </svg>
          <div className="relative flex flex-col items-center justify-center text-center">
            <Zap className="size-4 text-amber-500" aria-hidden="true" />
            <span className="mt-0.5 text-base leading-tight font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {kalori === null ? "—" : formatNumber(kalori)}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {kalori === null ? "Belum tersedia" : "kkal / porsi"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TILES.map((tile) => {
            const value = nutrition[tile.key];
            const Icon = tile.icon;
            return (
              <div
                key={tile.key}
                className={cn("rounded-xl border px-3 py-2.5 text-center", tile.box)}
              >
                <Icon className={cn("mx-auto size-4", tile.iconClass)} aria-hidden="true" />
                <p className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {tile.label}
                </p>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50">
                  {value === null ? (
                    <span className="text-[10px] font-medium text-slate-400">Belum tersedia</span>
                  ) : (
                    <>
                      {formatNumber(value)}{" "}
                      <span className="text-[10px] font-medium text-slate-500">g</span>
                    </>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
        Estimasi per porsi; angka kosong ditampilkan belum tersedia, bukan nol.
      </p>
    </section>
  );
}
