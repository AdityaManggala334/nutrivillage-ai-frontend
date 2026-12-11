"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShareBar } from "@/components/explore/gizi-bar";
import { Badge, Button, ButtonLink, GlassCard } from "@/components/ui";
import { SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import type { MealItem } from "@/schemas/meal-plan";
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
}

/**
 * Detail satu menu di dalam paket MBG satu jenjang.
 *
 * Konteks paket (sekolah, jenjang, anggaran, gizi sesama komponen) dibaca dari
 * sessionStorage, sehingga halaman ini tidak memanggil mesin maupun endpoint AI.
 */
export function SppgMenuDetail({ level, groupIndex, recipeId, planHash }: Props) {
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
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuat menu&hellip;
      </div>
    );
  }

  const group = plan?.groups[groupIndex] ?? null;
  const levelValid = LEVELS.includes(level as BeneficiaryLevel);
  const item = group?.items.find((entry) => entry.recipeId === recipeId) ?? null;

  if (!plan || !group || !item || !levelValid || group.level !== level) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          Menu tidak ditemukan
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
          Rincian menu dibaca dari paket yang sedang dibuka di tab ini. Kembali ke Explore, susun
          ulang rekomendasi, lalu klik menunya.
        </p>
        <ButtonLink href="/sppg/explore" intent="secondary" className="mt-4">
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Explore
        </ButtonLink>
      </GlassCard>
    );
  }

  const label = BENEFICIARY_LEVEL_LABELS[group.level as BeneficiaryLevel] ?? group.label;
  const serving = SERVING_TIME_LABELS[servingTimeOf(group.level as BeneficiaryLevel)];
  const komponen = SPPG_COMPONENT_LABELS[item.slot as keyof typeof SPPG_COMPONENT_LABELS] ?? item.slot;
  const detailHref = `/sppg/explore/${encodeURIComponent(level)}?h=${planHash}&g=${groupIndex}`;

  const porsiKcal = group.items.reduce((total, entry) => total + entry.calories, 0);
  const porsiProtein = group.items.reduce((total, entry) => total + entry.protein, 0);
  const porsiBiaya = group.items.reduce((total, entry) => total + entry.cost, 0);

  return (
    <div className="space-y-5">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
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

      <GlassCard className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{komponen}</Badge>
              {item.allergens.length ? (
                <Badge tone="harvest">Alergen: {item.allergens.join(", ")}</Badge>
              ) : (
                <Badge tone="neutral">Tanpa alergen tercatat</Badge>
              )}
            </div>
            <h1 className="mt-2 text-xl font-bold text-stone-900 dark:text-stone-50">
              {item.name}
            </h1>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
              Bagian dari paket {label} — {plan.school}
            </p>
            <p className="text-xs text-stone-400">
              {group.students} siswa · sajian {serving} · {formatRupiah(item.cost)} per porsi
            </p>
          </div>
          <Button
            intent="secondary"
            onClick={() => {
              if (window.history.length > 1) router.back();
              else router.push(detailHref);
            }}
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Kembali
          </Button>
        </div>
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="p-5">
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
            Gizi menu ini
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Nilai label="Energi" value={`${Math.round(item.calories)} kkal`} />
            <Nilai label="Protein" value={`${item.protein.toFixed(1)} g`} />
            <Nilai label="Kalsium" value={`${Math.round(item.calciumMg)} mg`} />
            <Nilai label="Besi" value={`${item.ironMg.toFixed(1)} mg`} />
            <Nilai label="Vitamin A" value={`${Math.round(item.vitaminAMcg)} mcg`} />
            <Nilai label="Vitamin C" value={`${Math.round(item.vitaminCMcg)} mg`} />
            <Nilai label="Gula" value={`${item.sugarG.toFixed(1)} g`} />
            <Nilai label="Natrium" value={`${Math.round(item.sodiumMg)} mg`} />
            <Nilai label="Biaya" value={formatRupiah(item.cost)} />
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
          <p className="mt-3 text-[11px] leading-relaxed text-stone-400">
            Batang bukan pemenuhan target gizi, melainkan porsi menu ini di dalam paket. Skala
            penuh = seluruh porsi.
          </p>
        </GlassCard>
      </div>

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

      <div className="flex flex-wrap gap-2">
        <ButtonLink href={detailHref} intent="secondary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke {label}
        </ButtonLink>
        <ButtonLink href="/sppg/meal-planner" intent="ghost">
          Buka Meal Planner
        </ButtonLink>
      </div>
    </div>
  );
}

function Nilai({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-[11px] text-stone-400">{label}</dt>
      <dd className="text-sm font-semibold text-stone-800 tabular-nums dark:text-stone-100">
        {value}
      </dd>
    </div>
  );
}

export type { MealItem };
