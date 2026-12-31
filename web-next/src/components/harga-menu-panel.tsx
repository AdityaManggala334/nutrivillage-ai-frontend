import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import type {
  CostTransparency,
  CostTransparencyIngredient,
  Recipe,
  WarungPrice,
} from "@/schemas/domain";

export interface HargaMenuPanelProps {
  readonly recipe: Recipe;
}

const SERVING_UNITS = new Set(["porsi", "paket", "gelas", "botol", "potong", "buah", "bungkus"]);
const BULAN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function tanggalSingkat(iso: string | null | undefined): string {
  if (!iso) return "tanggal tidak diketahui";
  const t = iso.slice(0, 10).split("-");
  if (t.length !== 3) return iso;
  return `${Number(t[2])} ${BULAN[Number(t[1]) - 1] ?? t[1]} ${t[0]}`;
}

function persenAtauStrip(value: number | null | undefined): string {
  return value == null ? "—" : `${value}%`;
}

function statusHargaTone(status: string | null | undefined): "brand" | "harvest" | "danger" | "neutral" {
  if (status === "VERIFIED") return "brand";
  if (status === "REVIEWED") return "harvest";
  if (status === "REJECTED" || status === "EXPIRED") return "danger";
  return "neutral";
}

const STATUS_HARGA_LABEL: Record<string, string> = {
  VERIFIED: "Terverifikasi",
  REVIEWED: "Sudah ditinjau",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  EXPIRED: "Kedaluwarsa",
  UNVERIFIED: "Belum diperiksa",
};

function statusRingkas(status: string | null | undefined): string {
  const key = status?.toUpperCase() ?? "";
  return STATUS_HARGA_LABEL[key] ?? (status || "Belum diperiksa");
}

function labelPerbandingan(
  transparansi: CostTransparency,
  warung: readonly WarungPrice[],
): { readonly label: string; readonly detail: string } {
  if (!transparansi.complete || transparansi.computed_total_per_portion_rounded == null) {
    return {
      label: "Belum dapat dibandingkan",
      detail:
        "Estimasi biaya bahan belum lengkap, sehingga tidak dibandingkan dengan harga di warung.",
    };
  }
  const pembanding = warung.filter((item) => SERVING_UNITS.has(item.original_unit.trim().toLowerCase()));
  if (pembanding.length === 0) {
    return {
      label: "Belum dapat dibandingkan",
      detail: "Belum ada harga warung per penyajian yang cocok untuk menu ini.",
    };
  }
  const termurah = Math.min(...pembanding.map((item) => item.observed_price_idr));
  const biaya = transparansi.computed_total_per_portion_rounded;
  const statusWarung = pembanding.some((item) => item.verification_status === "VERIFIED")
    ? "sebagian harga warung sudah terverifikasi"
    : "harga warung masih belum terverifikasi atau belum diperiksa admin";
  if (biaya < termurah) {
    return {
      label: "Estimasi biaya bahan lebih rendah",
      detail: `Selisih ${formatRupiah(termurah - biaya)} terhadap harga warung termurah (${formatRupiah(termurah)}). ${statusWarung}; selisih hanya keterangan, bukan klaim penghematan pasti.`,
    };
  }
  if (biaya > termurah) {
    return {
      label: "Estimasi biaya bahan lebih tinggi",
      detail: `Selisih ${formatRupiah(biaya - termurah)} terhadap harga warung termurah (${formatRupiah(termurah)}). ${statusWarung}; selisih hanya keterangan, bukan klaim penghematan pasti.`,
    };
  }
  return {
    label: "Belum dapat dibandingkan",
    detail: `Estimasi biaya bahan sama dengan harga warung termurah (${formatRupiah(termurah)}). ${statusWarung}.`,
  };
}

function hargaPembelian(item: CostTransparencyIngredient): string {
  const original = item.price_original_value;
  const normalized = item.price_value;
  const originalUnit = item.price_original_unit ?? item.price_unit;
  const normalizedUnit = item.price_unit;
  if (original == null && normalized == null) return "Belum ada harga";
  if (original != null) {
    const asli = `${formatRupiah(original)} / ${originalUnit ?? "—"}`;
    if (normalized != null && normalizedUnit && (normalizedUnit !== originalUnit || normalized !== original)) {
      return `${asli} (ternormalisasi ${formatRupiah(normalized)} / ${normalizedUnit})`;
    }
    return asli;
  }
  return `${formatRupiah(normalized as number)} / ${normalizedUnit ?? "—"}`;
}

/**
 * Panel "Harga Menu": harga siap santap di warung (domain DISPLAY_ONLY) dan
 * estimasi biaya bahan memasak sendiri, lengkap dengan rincian biaya bahan.
 * Rincian memakai kuantitas resep aktual; bahan tanpa harga valid tidak
 * dihitung sebagai 0 dan total parsial tidak pernah disebut total lengkap.
 */
export function HargaMenuPanel({ recipe }: HargaMenuPanelProps) {
  const transparansi = recipe.costTransparency;
  const warung = recipe.warungPrices ?? [];
  if (!transparansi && warung.length === 0) return null;
  const perbandingan = transparansi ? labelPerbandingan(transparansi, warung) : null;
  const total = transparansi?.computed_total_per_portion;
  const totalBulat = transparansi?.computed_total_per_portion_rounded;

  return (
    <Card aria-labelledby="harga-menu-heading">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle id="harga-menu-heading">Harga Menu</CardTitle>
          {transparansi ? (
            <Badge tone={transparansi.complete ? "brand" : "harvest"}>
              {transparansi.complete ? "Estimasi lengkap" : "Estimasi belum lengkap"}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-5 text-sm">
        <section aria-labelledby="harga-warung-heading" className="space-y-2">
          <h3 id="harga-warung-heading" className="font-semibold text-stone-800 dark:text-stone-100">
            Harga di Warung
          </h3>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Harga makanan siap santap dari warung/agregator publik. Hanya untuk tampilan
            (DISPLAY_ONLY), tidak dipakai untuk biaya resep, SAW, atau GGL. Harga bukan per 100 g
            dan tidak diverifikasi otomatis.
          </p>
          {warung.length === 0 ? (
            <p className="rounded-lg border border-dashed border-stone-300 px-3 py-3 text-xs text-stone-500 dark:border-stone-700">
              Belum tersedia harga warung untuk menu ini.
            </p>
          ) : (
            <ul className="space-y-2">
              {warung.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-stone-200 px-3 py-2 dark:border-stone-800"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-stone-800 dark:text-stone-100">
                        {formatRupiah(item.observed_price_idr)}{" "}
                        <span className="text-xs font-normal text-stone-500">
                          / {item.original_unit}
                        </span>
                      </p>
                      <p className="text-xs text-stone-600 dark:text-stone-300">
                        {item.vendor_name} · {item.vendor_menu_name}
                      </p>
                    </div>
                    <Badge tone={statusHargaTone(item.effective_status ?? item.verification_status)}>
                      {statusRingkas(item.effective_status ?? item.verification_status)}
                    </Badge>
                  </div>
                  <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 text-[11px] text-stone-500 sm:grid-cols-2 dark:text-stone-400">
                    <div>
                      <dt className="inline font-medium">Lokasi: </dt>
                      <dd className="inline">{item.location ?? item.kabupaten_kota ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium">Tanggal sumber: </dt>
                      <dd className="inline">{tanggalSingkat(item.source_date)}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium">Sumber: </dt>
                      <dd className="inline">{item.source_name}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium">Jenis: </dt>
                      <dd className="inline">{item.source_type}</dd>
                    </div>
                  </dl>
                  {item.notes ? (
                    <p className="mt-1 text-[11px] text-stone-500">{item.notes}</p>
                  ) : null}
                  {item.source_url ? (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-[11px] text-brand-700 underline dark:text-brand-300"
                    >
                      Buka sumber
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        {transparansi ? (
          <section aria-labelledby="estimasi-masak-heading" className="space-y-2">
            <h3
              id="estimasi-masak-heading"
              className="font-semibold text-stone-800 dark:text-stone-100"
            >
              Estimasi Biaya Memasak Sendiri
            </h3>
            <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              Dihitung dari kuantitas bahan resep aktual dan harga bahan berstatus disetujui.
              Harga yang belum terverifikasi/kedaluwarsa dan bahan tanpa konversi yang benar tidak dipakai.
            </p>
            <div className="rounded-lg bg-stone-50 px-3 py-3 dark:bg-stone-800/50">
              <p className="text-base font-bold text-stone-900 dark:text-stone-50">
                {total == null
                  ? "Belum dapat dihitung"
                  : transparansi.complete
                    ? `${formatRupiah(totalBulat ?? total)} / porsi`
                    : `${formatRupiah(totalBulat ?? total)} / porsi (total parsial)`}
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                {transparansi.complete
                  ? `Estimasi lengkap: ${transparansi.valid_count} dari ${transparansi.total_ingredients} bahan terhitung.`
                  : `Belum lengkap: ${transparansi.valid_count} dari ${transparansi.total_ingredients} bahan terhitung; ${transparansi.invalid_count} bahan belum dapat dihitung${transparansi.missing_ingredients.length ? ` (${transparansi.missing_ingredients.join(", ")})` : ""}. Angka di atas bukan total lengkap.`}
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                Tanggal acuan harga terbaru:{" "}
                {tanggalSingkat(transparansi.price_reference_date_latest)} · untuk {transparansi.servings} porsi.
              </p>
            </div>

            {perbandingan ? (
              <div
                aria-label="Keterangan perbandingan harga"
                className="rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800"
              >
                <p className="font-semibold text-stone-800 dark:text-stone-100">
                  {perbandingan.label}
                </p>
                <p className="mt-1 leading-relaxed text-stone-500 dark:text-stone-400">
                  {perbandingan.detail}
                </p>
                <p className="mt-1 leading-relaxed text-stone-500 dark:text-stone-400">
                  Estimasi adalah biaya bahan per porsi, bukan keseluruhan biaya operasional
                  memasak.
                </p>
              </div>
            ) : null}

            <details className="group rounded-lg border border-stone-200 dark:border-stone-800">
              <summary className="cursor-pointer list-none px-3 py-2 text-sm font-semibold text-stone-800 marker:hidden dark:text-stone-100">
                <span className="inline-flex w-full items-center justify-between gap-2">
                  <span>Rincian Biaya Bahan ({transparansi.total_ingredients} bahan)</span>
                  <span className="text-xs font-normal text-brand-700 group-open:hidden dark:text-brand-300">
                    Buka rincian
                  </span>
                  <span className="hidden text-xs font-normal text-brand-700 group-open:inline dark:text-brand-300">
                    Tutup
                  </span>
                </span>
              </summary>
              <div className="overflow-x-auto border-t border-stone-200 dark:border-stone-800">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <caption className="sr-only">
                    Rincian biaya bahan per porsi untuk {recipe.name}
                  </caption>
                  <thead className="bg-stone-50 text-[11px] uppercase text-stone-500 dark:bg-stone-800/50">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-semibold">Bahan</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Jumlah digunakan</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Harga pembelian &amp; satuan</th>
                      <th scope="col" className="px-3 py-2 text-right font-semibold">Biaya per porsi</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Status harga</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {transparansi.ingredients.map((item, index) => (
                      <tr key={`${item.ingredient_id ?? "x"}-${index}`} className="align-top">
                        <td className="px-3 py-2">
                          <p className="font-medium text-stone-800 dark:text-stone-100">{item.name}</p>
                          {item.reason ? (
                            <p className="mt-0.5 max-w-xs text-[11px] text-amber-700 dark:text-amber-400">
                              {item.reason}
                            </p>
                          ) : null}
                          {item.conversion ? (
                            <p className="mt-0.5 max-w-xs text-[10px] text-stone-400">{item.conversion}</p>
                          ) : null}
                          {!item.conversion && item.bdd_percent != null ? (
                            <p className="mt-0.5 text-[10px] text-stone-400">
                              BDD {persenAtauStrip(item.bdd_percent)}
                            </p>
                          ) : null}
                          {item.oil_retention_note ? (
                            <p className="mt-0.5 max-w-xs text-[10px] text-stone-400">
                              {item.oil_retention_note}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-stone-700 dark:text-stone-200">
                          {item.quantity} {item.unit}
                          {item.quantity_per_portion != null ? (
                            <span className="block text-[10px] text-stone-400">
                              ≈ {item.quantity_per_portion} {item.unit}/porsi
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 text-stone-700 dark:text-stone-200">
                          {hargaPembelian(item)}
                          {item.price_source_date ? (
                            <span className="block text-[10px] text-stone-400">
                              sumber {tanggalSingkat(item.price_source_date)}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums text-stone-800 dark:text-stone-100">
                          {item.cost_per_portion == null
                            ? "Belum dapat dihitung"
                            : formatRupiah(item.cost_per_portion)}
                        </td>
                        <td className="px-3 py-2">
                          <Badge
                            tone={
                              item.cost_status === "DIHITUNG"
                                ? "brand"
                                : item.price_usable
                                  ? "harvest"
                                  : "neutral"
                            }
                          >
                            {item.cost_status === "DIHITUNG" ? "Dihitung" : "Belum dihitung"}
                          </Badge>
                          {item.price_usable ? (
                            <p className="mt-1 text-[10px] text-stone-400">
                              {statusRingkas(item.price_status)}
                              {item.price_eligibility ? ` · ${item.price_eligibility}` : ""}
                            </p>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-stone-200 font-semibold dark:border-stone-800">
                      <td colSpan={3} className="px-3 py-2 text-stone-800 dark:text-stone-100">
                        {transparansi.complete
                          ? "Total estimasi biaya bahan per porsi"
                          : "Total parsial (belum lengkap)"}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-stone-900 dark:text-stone-50">
                        {total == null ? "Belum dapat dihitung" : formatRupiah(totalBulat ?? total)}
                      </td>
                      <td className="px-3 py-2 text-[10px] text-stone-500">
                        {transparansi.valid_count}/{transparansi.total_ingredients} terhitung
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="space-y-1 border-t border-stone-200 px-3 py-2 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                {transparansi.oil_retention_note ? (
                  <p>{transparansi.oil_retention_note}</p>
                ) : null}
                <p>{transparansi.disclaimer}</p>
              </div>
            </details>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}
