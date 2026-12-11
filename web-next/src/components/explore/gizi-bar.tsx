/**
 * Diagram batang gizi bersama untuk alur keluarga (PlanExplanation) dan
 * paket MBG SPPG. Diekstrak agar kedua alur memakai skala & warna identik.
 */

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
