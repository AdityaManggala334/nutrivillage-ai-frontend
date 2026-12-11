"use client";

import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SppgPlanExplanation } from "@/components/sppg/sppg-plan-explanation";
import { Badge, Button, ButtonLink, GlassCard } from "@/components/ui";
import { SPPG_BUDGET_PER_PORSI, SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import type { SppgComponent } from "@/schemas/domain";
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
  readonly planHash: string;
}

/**
 * Detail satu kelompok dari rencana MBG.
 *
 * Data dibaca dari `sessionStorage` (kunci = hash payload Explore), bukan
 * dihitung ulang: satu klik tidak boleh memakan kuota generate 5x/jam.
 */
export function SppgExploreDetail({ level, groupIndex, planHash }: Props) {
  const router = useRouter();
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
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat rencana&hellip;
      </div>
    );
  }

  const group = plan?.groups[groupIndex] ?? null;
  const levelValid = LEVELS.includes(level as BeneficiaryLevel);
  const cocok = group && group.level === level;

  if (!plan || !group || !levelValid || !cocok) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          Rincian tidak tersedia
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
          Rencana ini tidak ditemukan di tab ini. Rincian disimpan sementara per tab agar tidak
          memakai kuota perhitungan. Buka lagi dari Explore dan klik jenjangnya.
        </p>
        <ButtonLink href="/sppg/explore" intent="secondary" className="mt-4">
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Explore
        </ButtonLink>
      </GlassCard>
    );
  }

  const label = BENEFICIARY_LEVEL_LABELS[group.level as BeneficiaryLevel] ?? group.label;
  const serving = levelValid
    ? SERVING_TIME_LABELS[servingTimeOf(group.level as BeneficiaryLevel)]
    : null;
  /** Backend menaruh angka minimum yang dibutuhkan di teks peringatan. */
  const peringatanKelompok = plan.warnings.filter((message) =>
    message.startsWith(group.label),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
        <Link href="/sppg/explore" className="hover:underline">
          Explore
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-stone-700 dark:text-stone-200">{label}</span>
      </div>

      <GlassCard className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-50">{label}</h1>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">{plan.school}</p>
            <p className="text-xs text-stone-400">
              {group.students} siswa · {plan.region}
              {serving ? ` · sajian ${serving}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {group.items.length === 0 ? (
              <Badge tone="danger">Anggaran tidak cukup</Badge>
            ) : (
              <>
                <Badge tone={group.withinBudget ? "brand" : "danger"}>
                  {formatRupiah(group.costPerPortion)} / porsi
                </Badge>
                <Badge tone="neutral">
                  {formatRupiah(group.batchCost)} dari {formatRupiah(group.batchBudget)}
                </Badge>
                <Badge tone={group.gglaCompliant ? "brand" : "harvest"}>
                  GGL {group.gglaCompliant ? "aman" : "tinggi"}
                </Badge>
              </>
            )}
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Anggaran/porsi" value={formatRupiah(group.budgetPerPortion)} />
          <Stat label="Sisa anggaran/porsi" value={formatRupiah(group.remainingBudget)} />
          <Stat label="Target energi" value={`${Math.round(group.targetKcal)} kkal`} />
          <Stat label="Target protein" value={`${Math.round(group.targetProtein)} g`} />
        </dl>
      </GlassCard>

      <SppgPlanExplanation plan={plan} group={group} />

      <GlassCard className="p-5">
        <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          Rincian komponen
        </p>
        {group.items.length === 0 ? (
          <div className="mt-2 space-y-2">
            <p className="rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-800 dark:bg-red-950/40 dark:text-red-200">
              Tidak ada paket yang muat di anggaran {formatRupiah(group.budgetPerPortion)}/porsi.
              Naikkan anggaran, atau kurangi komponen wajib.
            </p>
            {peringatanKelompok.map((message) => (
              <p
                key={message}
                className="rounded-xl bg-harvest-50 px-3 py-2.5 text-xs leading-relaxed text-harvest-900 dark:bg-harvest-950/30 dark:text-harvest-100"
              >
                {message}
              </p>
            ))}
          </div>
        ) : (
          <ul className="-mx-2 mt-3 divide-y divide-stone-200 dark:divide-stone-800">
            {group.items.map((item) => (
              <li key={`${item.recipeId}-${item.slot}`}>
                <Link
                  href={`/sppg/explore/${encodeURIComponent(level)}/${item.recipeId}?h=${planHash}&g=${groupIndex}`}
                  className="group flex flex-col gap-2 rounded-xl px-2 py-3 transition-colors hover:bg-stone-50 focus-visible:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:hover:bg-stone-900/60"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 text-sm font-medium text-stone-800 dark:text-stone-100">
                        {item.name}
                        <ChevronRight
                          className="size-3.5 text-stone-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-stone-500"
                          aria-hidden="true"
                        />
                      </p>
                      <p className="text-[11px] text-stone-400">
                        {SPPG_COMPONENT_LABELS[item.slot as SppgComponent] ?? item.slot}
                        {item.allergens.length ? ` · alergen: ${item.allergens.join(", ")}` : ""}
                      </p>
                    </div>
                    <span className="text-xs text-stone-500 tabular-nums">
                      {formatRupiah(item.cost)}
                    </span>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-[11px] sm:grid-cols-6">
                    <Stat label="Energi" value={`${Math.round(item.calories)} kkal`} kecil />
                    <Stat label="Protein" value={`${item.protein.toFixed(1)} g`} kecil />
                    <Stat label="Kalsium" value={`${Math.round(item.calciumMg)} mg`} kecil />
                    <Stat label="Besi" value={`${item.ironMg.toFixed(1)} mg`} kecil />
                    <Stat label="Vit. A" value={`${Math.round(item.vitaminAMcg)} mcg`} kecil />
                    <Stat label="Vit. C" value={`${Math.round(item.vitaminCMcg)} mg`} kecil />
                  </dl>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <div className="flex flex-wrap gap-2">
        <Button
          intent="secondary"
          onClick={() => {
            // Kembali ke halaman sebelumnya bila memang dari Explore; kalau
            // halaman ini dibuka langsung, arahkan ke Explore.
            if (window.history.length > 1) router.back();
            else router.push("/sppg/explore");
          }}
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Explore
        </Button>
        <ButtonLink href="/sppg/meal-planner" intent="ghost">
          Buka Meal Planner
        </ButtonLink>
      </div>

      <p className="text-[11px] leading-relaxed text-stone-400">
        Anggaran acuan BGN untuk jenjang ini {formatRupiah(SPPG_BUDGET_PER_PORSI[group.level as BeneficiaryLevel] ?? 0)}
        /porsi. Angka gizi adalah absolut per porsi; persentase target hanya tersedia untuk energi
        dan protein.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  kecil = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly kecil?: boolean;
}) {
  return (
    <div>
      <dt className={kecil ? "text-stone-400" : "text-[11px] text-stone-400"}>{label}</dt>
      <dd className={`tabular-nums ${kecil ? "text-stone-700 dark:text-stone-200" : "text-sm font-semibold text-stone-800 dark:text-stone-100"}`}>
        {value}
      </dd>
    </div>
  );
}
