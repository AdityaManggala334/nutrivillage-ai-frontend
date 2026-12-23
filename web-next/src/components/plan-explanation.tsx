"use client";
import { useMutation } from "@tanstack/react-query";
import {
  BarChart3,
  BicepsFlexed,
  Check,
  Cookie,
  Info,
  Loader2,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { MealPlan } from "@/schemas/meal-plan";

import { z as zod } from "zod";

const ResponseSchema = zod.object({
  explanation: zod.string().min(1),
  model: zod.string(),
  source: zod.enum(["llm", "fallback", "cache"]),
});

type Sumber = "llm" | "fallback" | "cache";
const LABEL_SUMBER: Readonly<Record<Sumber, string>> = {
  llm: "Disusun AI",
  cache: "Penjelasan tersimpan",
  fallback: "Ringkasan otomatis",
};

function infoWaktu(slot: string | null | undefined, label: string) {
  const kunci = `${slot ?? ""} ${label}`.toLowerCase();
  if (kunci.includes("sarapan") || kunci.includes("pagi")) {
    return {
      label: "Pagi",
      icon: Sunrise,
      chip: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
      mealIcon: Sunrise,
    };
  }
  if (kunci.includes("siang")) {
    return {
      label: "Siang",
      icon: Sun,
      chip: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
      mealIcon: Sun,
    };
  }
  if (kunci.includes("malam")) {
    return {
      label: "Malam",
      icon: Moon,
      chip: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
      mealIcon: Moon,
    };
  }
  return {
    label: "Selingan",
    icon: Cookie,
    chip: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    mealIcon: Cookie,
  };
}

function statusPemenuhan(
  energyPct: number | null,
  proteinPct: number | null,
): { readonly label: string; readonly tone: "ideal" | "kurang" | "lebih" | "kosong"; readonly icon: typeof Check } {
  if (energyPct === null && proteinPct === null) {
    return { label: "Data belum lengkap", tone: "kosong", icon: Info };
  }
  const energiKurang = energyPct !== null && energyPct < 80;
  const proteinKurang = proteinPct !== null && proteinPct < 80;
  const energiLebih = energyPct !== null && energyPct > 160;
  const proteinLebih = proteinPct !== null && proteinPct > 160;
  if (!energiKurang && !proteinKurang && !energiLebih && !proteinLebih) {
    const bagian = [
      energyPct !== null ? `${Math.round(energyPct)}%` : null,
      proteinPct !== null ? `${Math.round(proteinPct)}%` : null,
    ].filter(Boolean);
    return { label: `Ideal (${bagian.join(" · ")})`, tone: "ideal", icon: Check };
  }
  if (energiKurang && proteinKurang) {
    return { label: "Energi & protein kurang", tone: "kurang", icon: TriangleAlert };
  }
  if (energiKurang) return { label: "Energi Kurang", tone: "kurang", icon: TriangleAlert };
  if (proteinKurang) return { label: "Protein Kurang", tone: "kurang", icon: TriangleAlert };
  if (energiLebih && proteinLebih) {
    return { label: "Energi & protein berlebih", tone: "lebih", icon: TriangleAlert };
  }
  if (energiLebih) return { label: "Energi Berlebih", tone: "lebih", icon: TriangleAlert };
  return { label: "Protein Berlebih", tone: "lebih", icon: TriangleAlert };
}

function PemenuhanBar({
  label,
  pct,
  icon: Icon,
}: {
  readonly label: string;
  readonly pct: number;
  readonly icon: typeof Zap;
}) {
  const skala = Math.max(0, Math.min(pct, 200));
  const lebar = (skala / 200) * 100;
  const kurang = pct < 80;
  const lebih = pct > 160;
  const isi = kurang
    ? "from-red-400 to-red-500"
    : lebih
      ? "from-amber-400 to-amber-500"
      : "from-emerald-400 to-emerald-500";
  const titik = kurang ? "bg-red-500" : lebih ? "bg-amber-500" : "bg-emerald-500";
  const teks = kurang ? "text-red-600 dark:text-red-400" : lebih ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400";
  const keterangan = kurang ? " (Kurang)" : lebih ? " (Lebih)" : "";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
          <Icon
            className={cn(
              "size-3.5 shrink-0",
              kurang ? "text-red-500" : lebih ? "text-amber-500" : "text-emerald-500",
            )}
            aria-hidden="true"
          />
          {label}
        </span>
        <span className={cn("font-semibold tabular-nums", teks)}>
          {Math.round(pct)}%{keterangan}
        </span>
      </div>
      <div className="relative mt-2 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r", isi)}
          style={{ width: `${lebar}%` }}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm dark:border-slate-900",
            titik,
          )}
          style={{ left: `${Math.max(0, Math.min(lebar, 100))}%` }}
        />
      </div>
    </div>
  );
}

/** FR-03: narasi AI + diagram pemenuhan nutrisi di bawah hasil generate. */
export function PlanExplanation({ plan }: { readonly plan: MealPlan }) {
  const [teks, setTeks] = useState<string | null>(null);
  const [sumber, setSumber] = useState<Sumber | null>(null);
  const [model, setModel] = useState<string | null>(null);

  const mutasi = useMutation({
    mutationFn: async () => {
      const daily = plan.ringkasanNutrisiHarian;
      const body = {
        n_waktu_makan: plan.meals.length,
        // Hanya kirim persentase yang benar-benar tersedia dari backend.
        // Jangan menghitung rata-rata persentase sesi sebagai ringkasan harian.
        ...(daily?.energyPct != null ? { energi_pct: daily.energyPct } : {}),
        ...(daily?.proteinPct != null ? { protein_pct: daily.proteinPct } : {}),
        total_biaya: plan.totalDailyCost,
        anggaran: plan.dailyBudget,
        daftar_menu: plan.meals.map(
          (meal) => `${meal.label}: ${meal.items.map((item) => item.name).join(", ")}`,
        ),
        // Metadata kualitas ikut dikirim agar narasi tidak mengklaim terverifikasi.
        ...(daily?.quality ? { kualitas_gizi: daily.quality } : {}),
      };
      const response = await fetch("/api/ai/explain-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

  // Narasi otomatis dipanggil sekali setiap paket baru muncul.
  useEffect(() => {
    if (plan.status === "ok") mutasi.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.totalDailyCost, plan.meals.length]);

  return (
    <div className="glass rounded-2xl p-5">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
        <Sparkles className="size-4 text-brand-600" aria-hidden="true" /> Penjelasan Paket Makan
      </p>
      {mutasi.isPending ? (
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

      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-800 uppercase dark:text-slate-100">
          <BarChart3 className="size-4 text-slate-700 dark:text-slate-200" aria-hidden="true" />
          Pemenuhan per porsi ekuivalen
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Persentase di bawah berasal dari ringkasan paket backend per porsi ekuivalen,
          bukan ringkasan nutrisi harian.
        </p>
        <div className="mt-3 space-y-3">
          {plan.meals.map((meal) => {
            const waktu = infoWaktu(meal.slot, meal.label);
            const IkonWaktu = waktu.icon;
            const IkonMakan = waktu.mealIcon;
            const energyPct = meal.summary?.energyPct ?? null;
            const proteinPct = meal.summary?.proteinPct ?? null;
            const status = statusPemenuhan(energyPct, proteinPct);
            const IkonStatus = status.icon;
            const statusClass =
              status.tone === "ideal"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : status.tone === "kurang"
                  ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                  : status.tone === "lebih"
                    ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
            return (
              <article
                key={meal.slot || meal.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <IkonMakan
                      className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {meal.label}
                    </p>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        waktu.chip,
                      )}
                    >
                      <IkonWaktu className="size-3" aria-hidden="true" />
                      {waktu.label}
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

                {meal.summary ? (
                  <div className="mt-4 space-y-3">
                    {energyPct !== null ? (
                      <PemenuhanBar label="Energi per ekuivalen" pct={energyPct} icon={Zap} />
                    ) : (
                      <p className="text-[11px] text-slate-500">Data energi tidak lengkap.</p>
                    )}
                    {proteinPct !== null ? (
                      <PemenuhanBar
                        label="Protein per ekuivalen"
                        pct={proteinPct}
                        icon={BicepsFlexed}
                      />
                    ) : (
                      <p className="text-[11px] text-slate-500">Data protein tidak lengkap.</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] text-slate-500">
                    Tidak ada rekomendasi untuk sesi ini.
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-2 text-[11px] text-slate-600 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Info className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Hijau = 80&ndash;160% target (ideal)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-red-500" aria-hidden="true" />
            Kuning/Merah = di luar rentang
          </span>
        </p>
      </div>
    </div>
  );
}


