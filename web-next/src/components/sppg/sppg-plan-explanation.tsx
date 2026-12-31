"use client";

import { useMutation } from "@tanstack/react-query";
import {
  BarChart3,
  BicepsFlexed,
  Info,
  Loader2,
  School,
  Sparkles,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { z as zod } from "zod";
import {
  LimitBar,
  PemenuhanBar,
  PemenuhanLegend,
  statusPemenuhan,
} from "@/components/explore/gizi-bar";
import { csrfHeader } from "@/lib/api-client";
import { SPPG_COMPONENT_LABELS } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import type { SppgComponent } from "@/schemas/domain";
import type { SppgPlan } from "@/schemas/sppg-plan";

/** Batas GGL per porsi, cermin `nutrition_core.py` (BATAS_GULA_G / BATAS_NATRIUM_MG). */
const BATAS_GULA_G = 15;
const BATAS_NATRIUM_MG = 600;

const ResponseSchema = zod.object({
  explanation: zod.string().min(1),
  model: zod.string(),
  source: zod.enum(["llm", "fallback", "cache"]),
});

type Sumber = "llm" | "fallback" | "cache";
const LABEL_SUMBER: Record<Sumber, string> = {
  llm: "Disusun AI",
  cache: "Penjelasan tersimpan",
  fallback: "Ringkasan otomatis",
};

type SppgGroup = SppgPlan["groups"][number];

interface Props {
  readonly plan: SppgPlan;
  /** Bila diisi, narasi & diagram hanya untuk kelompok ini (halaman detail). */
  readonly group?: SppgGroup;
}

/**
 * Penjelasan paket MBG + diagram.
 *
 * Tanpa `group`: satu narasi untuk seluruh rencana (halaman Explore), dengan
 * diagram ringkas tiap jenjang. Dengan `group`: narasi & diagram jenjang itu
 * saja (halaman detail). Dua tingkat ini yang diminta: pindai daftar, lalu
 * perdalam satu kelompok.
 */
export function SppgPlanExplanation({ plan, group }: Props) {
  const [teks, setTeks] = useState<string | null>(null);
  const [sumber, setSumber] = useState<Sumber | null>(null);
  const [model, setModel] = useState<string | null>(null);

  const groups = group ? [group] : plan.groups;
  // Kelompok tanpa paket (anggaran tidak cukup) tidak punya angka untuk dinarasikan.
  const kosong = groups.length > 0 && groups.every((item) => item.items.length === 0);
  const bisaNarasi = groups.length > 0 && !kosong;

  const mutasi = useMutation({
    mutationFn: async () => {
      if (!group && groups.length === 0) throw new Error("Tidak ada kelompok untuk dijelaskan.");
      const utama = groups[0]!;
      const kualitas = group
        ? utama.nutritionQuality
        : groups.find((item) => item.nutritionQuality)?.nutritionQuality;
      const body = group
        ? {
            n_waktu_makan: 1,
            kelompok: utama.label,
            jumlah_penerima: utama.students,
            energi_pct: utama.energyPct,
            protein_pct: utama.proteinPct,
            total_biaya: utama.costPerPortion,
            anggaran: utama.budgetPerPortion,
            daftar_menu: utama.items.map(
              (item) => `${SPPG_COMPONENT_LABELS[item.slot as SppgComponent] ?? item.slot}: ${item.name}`,
            ),
            ...(kualitas ? { kualitas_gizi: kualitas } : {}),
          }
        : {
            n_waktu_makan: 1,
            kelompok: `${plan.school} (${groups.length} jenjang)`,
            jumlah_penerima: plan.studentCount,
            total_biaya: plan.totalCost,
            daftar_menu: [
              ...new Set(
                groups.flatMap((item) =>
                  item.items.slice(0, 2).map((menu) => menu.name),
                ),
              ),
            ].slice(0, 6),
            ...(kualitas ? { kualitas_gizi: kualitas } : {}),
          };
      const response = await fetch("/api/ai/explain-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeader() },
        body: JSON.stringify(body),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const pesan =
          typeof data === "object" && data !== null && "message" in data
            ? String((data as { message: unknown }).message)
            : "Narasi gagal dimuat.";
        throw new Error(pesan);
      }
      return ResponseSchema.parse(data);
    },
    onSuccess: (data) => {
      setTeks(data.explanation);
      setSumber(data.source);
      setModel(data.model);
    },
  });

  // Satu panggilan per rencana/kelompok, bukan tiap render.
  const kunci = group
    ? `${group.level}-${group.students}-${group.costPerPortion}`
    : `${plan.school}-${plan.totalCost}-${groups.length}`;
  useEffect(() => {
    if (bisaNarasi) mutasi.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  return (
    <div className="glass rounded-2xl p-5">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
        <Sparkles className="size-4 text-brand-600" aria-hidden="true" />
        {group ? `Penjelasan ${group.label}` : "Penjelasan Paket MBG"}
      </p>

      {kosong ? (
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          Belum ada paket pada anggaran ini, jadi tidak ada gizi yang bisa dinarasikan. Naikkan
          anggaran per porsi lalu hitung ulang.
        </p>
      ) : mutasi.isPending ? (
        <p className="mt-3 flex items-center gap-2 text-xs text-stone-500">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Menyusun penjelasan&hellip;
        </p>
      ) : mutasi.isError ? (
        <p className="mt-3 text-xs text-red-600 dark:text-red-400">
          {mutasi.error instanceof Error ? mutasi.error.message : "Narasi gagal dimuat."}
        </p>
      ) : teks ? (
        <div>
          <p className="mt-2 text-sm leading-relaxed text-stone-700 dark:text-stone-200">{teks}</p>
          {sumber ? (
            <p className="mt-2 text-[11px] text-stone-400">
              {LABEL_SUMBER[sumber]}
              {model && model !== "cache" && model !== "fallback" ? ` · ${model}` : ""}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 border-t border-stone-200 pt-4 dark:border-stone-800">
        <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-800 uppercase dark:text-slate-100">
          <BarChart3 className="size-4 text-slate-700 dark:text-slate-200" aria-hidden="true" />
          {group ? "Pemenuhan gizi per porsi" : "Ringkasan per jenjang"}
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Persentase berasal dari ringkasan paket backend per porsi, bukan ringkasan harian.
        </p>

        <div className="mt-3 space-y-3">
          {groups.map((item) => {
            const status =
              item.items.length > 0
                ? statusPemenuhan(item.energyPct, item.proteinPct)
                : { label: "Anggaran tidak cukup", tone: "kosong" as const, icon: Info };
            const IkonStatus = status.icon;
            const statusClass =
              status.tone === "ideal"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : status.tone === "kurang" || status.tone === "lebih"
                  ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
            return (
              <article
                key={`${item.level}-${item.students}`}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <School
                      className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {item.label}
                    </p>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.students} siswa
                    </span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      statusClass,
                    )}
                  >
                    <IkonStatus className="size-3.5" aria-hidden="true" />
                    {status.label}
                  </span>
                </div>

                <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {formatRupiah(item.costPerPortion)} / porsi · pagu{" "}
                  {formatRupiah(item.budgetPerPortion)} / porsi
                  {item.items.length === 0 ? " · anggaran tidak cukup" : ""}
                </p>

                {item.items.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    <PemenuhanBar label="Energi per porsi" pct={item.energyPct} icon={Zap} />
                    <PemenuhanBar
                      label="Protein per porsi"
                      pct={item.proteinPct}
                      icon={BicepsFlexed}
                    />
                    {group ? (
                      <>
                        <LimitBar
                          label="Gula"
                          value={item.sugarG}
                          limit={BATAS_GULA_G}
                          unit="g"
                        />
                        <LimitBar
                          label="Natrium"
                          value={item.sodiumMg}
                          limit={BATAS_NATRIUM_MG}
                          unit="mg"
                        />
                      </>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                    Belum ada paket pada anggaran ini.
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-3 space-y-2">
          <PemenuhanLegend />
          <p className="text-[11px] leading-relaxed text-slate-400">
            Gula &amp; natrium mengikuti acuan BGN (maksimal {BATAS_GULA_G} g dan{" "}
            {BATAS_NATRIUM_MG} mg per porsi).
          </p>
        </div>
      </div>
    </div>
  );
}
