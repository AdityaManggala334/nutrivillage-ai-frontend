import { BarChart3, BicepsFlexed, Droplet, Leaf, Wheat, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatKcal } from "@/lib/session-display";
import {
  formatGram,
  formatPersen,
  labelKualitasData,
  labelStatusNutrisi,
} from "@/lib/nutrition-display";
import type { MealPlan } from "@/schemas/meal-plan";

type DailyNutrition = NonNullable<MealPlan["ringkasanNutrisiHarian"]>;

export interface DailyNutritionSummaryProps {
  readonly summary: DailyNutrition | null | undefined;
}

type PillTone = "green" | "amber" | "peach" | "slate" | "sky";

const PILL_TONE: Readonly<Record<PillTone, string>> = {
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  peach: "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
};

function Pill({ tone, children }: { readonly tone: PillTone; readonly children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        PILL_TONE[tone],
      )}
    >
      {children}
    </span>
  );
}

function statusTone(status: string): PillTone {
  if (status === "lengkap") return "green";
  if (status === "sebagian") return "peach";
  return "slate";
}

function qualityTone(status: string | null | undefined): PillTone {
  const kunci = String(status ?? "").toLowerCase();
  if (kunci === "verified" || kunci === "reviewed") return "green";
  if (kunci === "estimated" || kunci === "unverified") return "amber";
  return "slate";
}

function LingkaranNutrisi({
  pct,
  tone,
}: {
  readonly pct: number | null;
  readonly tone: "energy" | "protein";
}) {
  const radius = 25;
  const keliling = 2 * Math.PI * radius;
  const rasio = pct == null ? 0 : Math.max(0, Math.min(pct, 100)) / 100;
  const gradId = tone === "energy" ? "ring-harian-energi" : "ring-harian-protein";
  const warnaAwal = tone === "energy" ? "#5eead4" : "#818cf8";
  const warnaAkhir = tone === "energy" ? "#10b981" : "#0284c7";
  return (
    <div className="relative flex size-16 shrink-0 items-center justify-center">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={warnaAwal} />
            <stop offset="100%" stopColor={warnaAkhir} />
          </linearGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        {pct != null ? (
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={keliling}
            strokeDashoffset={keliling * (1 - rasio)}
            stroke={`url(#${gradId})`}
          />
        ) : null}
      </svg>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center text-[10px] font-bold tabular-nums",
          tone === "energy"
            ? "text-emerald-700 dark:text-emerald-300"
            : "text-indigo-700 dark:text-indigo-300",
        )}
      >
        {pct == null ? "—" : formatPersen(pct)}
      </span>
    </div>
  );
}

function KartuMakro({ pct, tone }: { readonly pct: number | null; readonly tone: "energy" | "protein" }) {
  return <LingkaranNutrisi pct={pct} tone={tone} />;
}

/** Ringkasan nutrisi harian dari backend; tidak menghitung ulang apa pun. */
export function DailyNutritionSummary({ summary }: DailyNutritionSummaryProps) {
  if (!summary) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-5 text-emerald-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Ringkasan Nutrisi Harian Keluarga
          </h2>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Ringkasan nutrisi harian belum tersedia untuk rencana makan ini.
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
          <span aria-hidden="true" className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[10px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">i</span>
          Nilai nutrisi merupakan estimasi berdasarkan data bahan dan resep yang tersedia.
          Kelengkapan data tidak berarti seluruh nilai telah diverifikasi melalui pengukuran
          atau sumber ilmiah primer.
        </p>
      </section>
    );
  }

  const kualitasEnergi = summary.quality?.aktual_energi_kcal;
  const kualitasProtein = summary.quality?.aktual_protein_g;
  const nilaiKualitas = (value: number | null, qKey: string): number | null => {
    const meta = summary.quality?.[qKey];
    if (meta && (meta.status === "unknown" || meta.status === "not_available")) return null;
    return value;
  };

  const kartuUtama = [
    {
      label: "Energi",
      ikon: <Zap className="size-4 text-amber-500" aria-hidden="true" />,
      status: summary.statusEnergy,
      kualitas: kualitasEnergi?.status,
      aktual: formatKcal(nilaiKualitas(summary.actualEnergyKcal, "aktual_energi_kcal")),
      target:
        summary.targetEnergyDailyKcal !== null
          ? formatKcal(summary.targetEnergyDailyKcal)
          : "Belum tersedia",
      persen: formatPersen(summary.energyPct),
      pct: summary.energyPct,
      tone: "energy" as const,
    },
    {
      label: "Protein",
      ikon: <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300"><BicepsFlexed className="size-3.5" /></span>,
      status: summary.statusProtein,
      kualitas: kualitasProtein?.status,
      aktual: formatGram(nilaiKualitas(summary.actualProteinG, "aktual_protein_g")),
      target:
        summary.targetProteinDailyG !== null
          ? formatGram(summary.targetProteinDailyG)
          : "Belum tersedia",
      persen: formatPersen(summary.proteinPct),
      pct: summary.proteinPct,
      tone: "protein" as const,
    },
  ];

  const macro = [
    {
      label: "Karbohidrat",
      ikon: <Wheat className="size-4 text-amber-600" aria-hidden="true" />,
      value: summary.actualCarbohydrateG,
      status: summary.statusCarbohydrate,
      qualityKey: "aktual_karbohidrat_g",
    },
    {
      label: "Lemak",
      ikon: <Droplet className="size-4 text-amber-500" aria-hidden="true" />,
      value: summary.actualFatG,
      status: summary.statusFat,
      qualityKey: "aktual_lemak_g",
    },
    {
      label: "Serat",
      ikon: <Leaf className="size-4 text-emerald-600" aria-hidden="true" />,
      value: summary.actualFiberG,
      status: summary.statusFiber,
      qualityKey: "aktual_serat_g",
    },
  ] as const;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <BarChart3 className="size-5 text-emerald-600" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          Ringkasan Nutrisi Harian Keluarga
        </h2>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Akumulasi estimasi nutrisi dari menu yang direkomendasikan untuk seluruh keluarga.
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {kartuUtama.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                {item.ikon}
                {item.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Pill tone={statusTone(item.status)}>{labelStatusNutrisi(item.status)}</Pill>
                {item.kualitas ? (
                  <Pill tone={qualityTone(item.kualitas)}>{labelKualitasData(item.kualitas)}</Pill>
                ) : null}
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 sm:gap-4">
              <dl className="min-w-0 flex-1 space-y-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                <div>Aktual keluarga</div>
                <div>Target harian keluarga</div>
                <div>Persentase</div>
              </dl>
              <KartuMakro pct={item.pct} tone={item.tone} />
              <dl className="min-w-0 flex-1 space-y-1.5 text-right text-xs font-bold tabular-nums text-slate-900 sm:text-sm dark:text-slate-50">
                <div>{item.aktual}</div>
                <div>{item.target}</div>
                <div>{item.persen}</div>
              </dl>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {macro.map((item) => {
          const nilai = nilaiKualitas(item.value, item.qualityKey);
          const kualitas = summary.quality?.[item.qualityKey]?.status;
          const tersedia = nilai !== null;
          return (
            <article
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {item.ikon}
                  {item.label}
                </p>
                <Pill tone={statusTone(item.status)}>{labelStatusNutrisi(item.status)}</Pill>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {kualitas ? (
                  <Pill tone={qualityTone(kualitas)}>{labelKualitasData(kualitas)}</Pill>
                ) : null}
              </div>
              <p
                className={cn(
                  "mt-3 text-xl font-bold tabular-nums",
                  tersedia
                    ? "text-slate-900 dark:text-slate-50"
                    : "text-sm font-medium text-slate-500 dark:text-slate-400",
                )}
              >
                {tersedia ? formatGram(nilai) : "Belum tersedia"}
              </p>
              {tersedia ? (
                <div
                  aria-hidden="true"
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="mt-3 border-t border-dashed border-slate-200 dark:border-slate-700"
                />
              )}
            </article>
          );
        })}
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[10px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300"
        >
          i
        </span>
        Nilai nutrisi merupakan estimasi berdasarkan data bahan dan resep yang tersedia.
        Kelengkapan data tidak berarti seluruh nilai telah diverifikasi melalui pengukuran
        atau sumber ilmiah primer.
      </p>
    </section>
  );
}
