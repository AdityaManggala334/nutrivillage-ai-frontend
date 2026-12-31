import { Check, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Diagram batang gizi bersama untuk alur keluarga (PlanExplanation) dan
 * paket MBG SPPG. Diekstrak agar kedua alur memakai skala & warna identik.
 */

/** Status pemenuhan energi/protein terhadap rentang ideal 80–160%. */
export function statusPemenuhan(
  energyPct: number | null,
  proteinPct: number | null,
): { readonly label: string; readonly tone: "ideal" | "kurang" | "lebih" | "kosong"; readonly icon: LucideIcon } {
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

/** Bar pemenuhan bergaya keluarga: gradien + penanda titik pada persentase. */
export function PemenuhanBar({
  label,
  pct,
  icon: Icon,
}: {
  readonly label: string;
  readonly pct: number;
  readonly icon: LucideIcon;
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
  const teks = kurang
    ? "text-red-600 dark:text-red-400"
    : lebih
      ? "text-amber-600 dark:text-amber-400"
      : "text-emerald-600 dark:text-emerald-400";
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

/** Legenda warna bar pemenuhan (dipakai alur keluarga dan SPPG). */
export function PemenuhanLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-2 text-[11px] text-slate-600 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-slate-300">
      <span className="inline-flex items-center gap-1.5">
        <Info className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        Hijau = 80&ndash;160% target (ideal)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-red-500" aria-hidden="true" />
        Kuning/Merah = di luar rentang
      </span>
    </p>
  );
}

/** Bar pemenuhan target (persen). Hijau = 80–160% target, di luar itu kuning/merah. */
export function Bar({ label, pct }: { readonly label: string; readonly pct: number }) {
  const clamp = Math.max(0, Math.min(pct, 200));
  const warna =
    pct < 80 ? "bg-red-500" : pct > 160 ? "bg-amber-500" : "bg-brand-600";
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-stone-700 dark:text-stone-200">{label}</span>
        <span className="tabular-nums text-stone-500">{Math.round(pct)}%</span>
      </div>
      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
        <div className={`h-full rounded-full ${warna}`} style={{ width: `${(clamp / 200) * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * Bar nilai absolut terhadap batas (mis. gula 12 g dari batas 15 g/porsi).
 * Lebar penuh = batas; melewati batas berubah merah.
 */
export function LimitBar({
  label,
  value,
  limit,
  unit,
}: {
  readonly label: string;
  readonly value: number;
  readonly limit: number;
  readonly unit: string;
}) {
  const pct = limit > 0 ? (value / limit) * 100 : 0;
  const clamp = Math.max(0, Math.min(pct, 150));
  const warna = pct > 100 ? "bg-red-500" : pct > 85 ? "bg-amber-500" : "bg-brand-600";
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-stone-700 dark:text-stone-200">{label}</span>
        <span className="tabular-nums text-stone-500">
          {Math.round(value)} / {Math.round(limit)} {unit}
        </span>
      </div>
      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
        <div className={`h-full rounded-full ${warna}`} style={{ width: `${(clamp / 150) * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * Bar komposisi: bagian terhadap keseluruhan (mis. 214 dari 554 kkal).
 * Tidak memakai ambang gizi — warna seragam agar tidak terbaca sebagai
 * "buruk" padahal hanya menunjukkan porsi kontribusi.
 */
export function ShareBar({
  label,
  value,
  total,
}: {
  readonly label: string;
  readonly value: number;
  readonly total: number;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-stone-700 dark:text-stone-200">{label}</span>
        <span className="tabular-nums text-stone-500">{Math.round(pct)}%</span>
      </div>
      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
        <div
          className="h-full rounded-full bg-brand-600"
          style={{ width: `${Math.max(0, Math.min(pct, 100))}%` }}
        />
      </div>
    </div>
  );
}
