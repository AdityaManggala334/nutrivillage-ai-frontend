"use client";
import { useMutation } from "@tanstack/react-query";
import {
  BarChart3,
  BicepsFlexed,
  Cookie,
  Loader2,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Sunrise,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  PemenuhanBar,
  statusPemenuhan,
} from "@/components/explore/gizi-bar";
import { csrfHeader } from "@/lib/api-client";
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

  // Narasi otomatis dipanggil ulang saat isi paket atau konteks anggaran berubah.
  const planKey = JSON.stringify({
    meals: plan.meals.map((meal) => [meal.slot, meal.label, meal.items.map((item) => item.name)]),
    cost: plan.totalDailyCost,
    budget: plan.dailyBudget,
    energy: plan.ringkasanNutrisiHarian?.energyPct ?? null,
    protein: plan.ringkasanNutrisiHarian?.proteinPct ?? null,
    quality: plan.ringkasanNutrisiHarian?.quality ?? null,
  });
  useEffect(() => {
    if (plan.status === "ok") mutasi.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planKey]);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
          <Sparkles className="size-4 text-brand-600" aria-hidden="true" /> Penjelasan Paket Makan
        </p>
        <button
          type="button"
          onClick={() => mutasi.mutate()}
          disabled={mutasi.isPending}
          className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline disabled:opacity-50 dark:text-brand-300"
        >
          <RefreshCw
            className={cn("size-3.5", mutasi.isPending && "animate-spin")}
            aria-hidden="true"
          />
          Segarkan
        </button>
      </div>
      {mutasi.isPending ? (
        <p className="mt-3 flex items-center gap-2 text-xs text-stone-500">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Menyusun penjelasan&hellip;
        </p>
      ) : mutasi.isError ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <p className="text-xs text-red-600 dark:text-red-400">
            {mutasi.error instanceof Error ? mutasi.error.message : "Narasi gagal dimuat."}
          </p>
          <button
            type="button"
            onClick={() => mutasi.mutate()}
            className="text-xs font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-300"
          >
            Coba lagi
          </button>
        </div>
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
      </div>
    </div>
  );
}


