import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import {
  formatNilaiNutrien,
  labelKualitasStatus,
  labelNutrien,
  teksAtauBelumTersedia,
  toneKualitasStatus,
} from "@/lib/quality-display";
import { formatRupiah } from "@/lib/utils";
import type { IngredientQuality } from "@/schemas/ingredient-quality";

function StatusBadge({ status }: { readonly status: string | null | undefined }) {
  return (
    <Badge
      tone={toneKualitasStatus(status)}
      className="max-w-full whitespace-normal break-words text-left"
    >
      {labelKualitasStatus(status)}
    </Badge>
  );
}

function Field({ label, children }: { readonly label: string; readonly children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-stone-400">{label}</dt>
      <dd className="mt-0.5 break-words text-xs leading-relaxed text-stone-700 dark:text-stone-200">
        {children}
      </dd>
    </div>
  );
}

function SubHeading({ id, children }: { readonly id: string; readonly children: React.ReactNode }) {
  return (
    <h4 id={id} className="text-sm font-semibold text-stone-900 dark:text-stone-50">
      {children}
    </h4>
  );
}

function metaText(meta: Record<string, unknown> | undefined, key: string): string | null {
  const value = meta?.[key];
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : null;
  return String(value);
}

function safeUrl(value: string | null | undefined): string | null {
  return value && /^https?:\/\//i.test(value) ? value : null;
}

export interface DataQualityPanelProps {
  readonly ingredients: readonly IngredientQuality[];
}

/** Panel transparansi kualitas data per bahan; semua status berasal dari backend. */
export function DataQualityPanel({ ingredients }: DataQualityPanelProps) {
  return (
    <section aria-labelledby="kualitas-data-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="kualitas-data-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Transparansi Kualitas Data
        </h2>
        <span className="text-xs text-stone-500 dark:text-stone-400">
          Sumber status: backend dataset final
        </span>
      </div>
      <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
        Status di bawah ditampilkan apa adanya dari backend dan tidak dihitung ulang di tampilan.
        Status <strong>Terverifikasi</strong> berbeda dari <strong>Layak untuk perhitungan</strong>;
        nilai kosong ditampilkan sebagai belum tersedia/tidak diketahui, bukan nol.
      </p>

      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
        <span>Label harga:</span>
        <StatusBadge status="MADIUN_LOCAL" />
        <StatusBadge status="PROXY_JAWA_TIMUR" />
        <span>Harga proxy adalah perkiraan regional, bukan harga aktual Madiun; hanya harga yang disetujui yang ditampilkan.</span>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Arti label status kualitas">
        {[
          "VERIFIED",
          "REVIEWED",
          "ESTIMATED",
          "UNVERIFIED",
          "UNKNOWN",
          "NOT_AVAILABLE",
          "QUARANTINED",
        ].map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>

      {ingredients.length === 0 ? (
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Detail kualitas per bahan belum tersedia untuk resep ini. Tidak ada status yang
              disimpulkan secara otomatis.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ingredients.map((item) => {
            const key = `${item.ingredient_id ?? "x"}-${item.name}`;
            const attrs = item.attributes ?? null;
            const ing = item.ingredient;
            const nut = item.nutrition;
            const price = item.price ?? null;
            const allergen = item.allergen;
            const ls = item.local_seasonal;
            const nutritionAttrs = nut?.attributes ?? [];
            const localRecords = ls?.local_production_records ?? [];
            const seasonalEvidence = ls?.seasonal_evidence ?? [];
            const localAvailability = ls?.local_availability ?? [];
            const seasonalMonths = ls?.seasonal_months ?? [];
            const allergenEvidence = allergen?.evidence ?? [];
            const allergenStatements = allergen?.statements ?? [];
            const priceUrl = safeUrl(price?.source_url);

            return (
              <Card key={key} className="overflow-hidden">
                <CardHeader className="gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="break-words">
                        {item.name}
                        <span className="ml-2 text-xs font-normal text-stone-400">
                          ID {item.ingredient_id ?? "tidak tersedia"}
                        </span>
                      </CardTitle>
                      <p className="mt-1 break-words text-xs text-stone-500 dark:text-stone-400">
                        {item.quantity ?? "?"} {item.unit ?? ""} · kategori{" "}
                        {teksAtauBelumTersedia(ing?.category)} · satuan dasar{" "}
                        {teksAtauBelumTersedia(ing?.base_unit)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ing?.dataset_version ? (
                        <Badge tone="outline">{ing.dataset_version}</Badge>
                      ) : null}
                      {nut?.karantina_5b33 ? <Badge tone="danger">Karantina 5B.3.3</Badge> : null}
                      {attrs?.eligibility_master ? (
                        <Badge tone={toneKualitasStatus(attrs.eligibility_master)} className="whitespace-normal break-words">
                          {labelKualitasStatus(attrs.eligibility_master)}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg bg-stone-50 p-2.5 dark:bg-stone-900/60">
                      <p className="text-[11px] text-stone-500">Status gizi bahan</p>
                      <div className="mt-1"><StatusBadge status={attrs?.status_gizi} /></div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2.5 dark:bg-stone-900/60">
                      <p className="text-[11px] text-stone-500">Status harga bahan</p>
                      <div className="mt-1"><StatusBadge status={attrs?.status_harga} /></div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2.5 dark:bg-stone-900/60">
                      <p className="text-[11px] text-stone-500">Status alergen bahan</p>
                      <div className="mt-1"><StatusBadge status={attrs?.status_alergen} /></div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2.5 dark:bg-stone-900/60">
                      <p className="text-[11px] text-stone-500">Status lokal bahan</p>
                      <div className="mt-1"><StatusBadge status={attrs?.status_lokal} /></div>
                    </div>
                  </div>

                  <section aria-labelledby={`bahan-${key}`} className="space-y-2">
                    <SubHeading id={`bahan-${key}`}>Identitas &amp; sumber bahan</SubHeading>
                    <dl className="grid gap-3 rounded-lg border border-stone-100 p-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-stone-800">
                      <Field label="Nama bahan asli">{teksAtauBelumTersedia(attrs?.nama_bahan_asli ?? ing?.name)}</Field>
                      <Field label="Kode bahan">{teksAtauBelumTersedia(ing?.code)}</Field>
                      <Field label="Identitas">{labelKualitasStatus(ing?.identity_status)}</Field>
                      <Field label="Kondisi">{teksAtauBelumTersedia(attrs?.kondisi_bahan_kandidat ?? ing?.condition)}</Field>
                      <Field label="Status verifikasi identitas">{labelKualitasStatus(attrs?.status_nama_latin_kandidat)}</Field>
                      <Field label="Status satuan">{labelKualitasStatus(attrs?.status_satuan)}</Field>
                      <Field label="Nama latin kandidat">{teksAtauBelumTersedia(attrs?.nama_latin_kandidat)}</Field>
                      <Field label="Sumber data bahan">{teksAtauBelumTersedia(ing?.source_data)}</Field>
                      <Field label="BDD">
                        {nut?.bdd_percent === null || nut?.bdd_percent === undefined
                          ? "Belum tersedia"
                          : `${nut.bdd_percent}%`}
                        {" · status: "}
                        {labelKualitasStatus(nut?.bdd_status)}
                      </Field>
                      <Field label="Status kualitas catatan">{teksAtauBelumTersedia(nut?.status_kualitas_komposisi)}</Field>
                      <Field label="Kelayakan komposisi">{labelKualitasStatus(nut?.eligibility_komposisi)}</Field>
                      <Field label="Status data bahan">{labelKualitasStatus(ing?.data_status)}</Field>
                    </dl>
                    {attrs?.catatan_kualitas ? (
                      <p className="break-words rounded-md bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                        Catatan kualitas: {attrs.catatan_kualitas}
                      </p>
                    ) : null}
                    {nut?.bdd_percent !== null && nut?.bdd_percent !== undefined && !nut?.bdd_status ? (
                      <p className="text-[11px] text-stone-500">
                        BDD {nut.bdd_percent}% berasal dari nilai database; status pengukuran BDD belum tersedia.
                      </p>
                    ) : null}
                  </section>

                  <section aria-labelledby={`gizi-${key}`} className="space-y-2">
                    <SubHeading id={`gizi-${key}`}>Kualitas gizi per atribut</SubHeading>
                    <p className="break-words text-xs text-stone-500 dark:text-stone-400">
                      {teksAtauBelumTersedia(nut?.basis)} · kondisi: {teksAtauBelumTersedia(nut?.condition)} ·
                      sumber: {teksAtauBelumTersedia(nut?.source)} · metode: {teksAtauBelumTersedia(nut?.estimation_method)}
                    </p>
                    {nutritionAttrs.length ? (
                      <ul className="divide-y divide-stone-100 rounded-lg border border-stone-100 dark:divide-stone-800 dark:border-stone-800">
                        {nutritionAttrs.map((attr) => {
                          const label = labelNutrien(attr.nutrien);
                          return (
                            <li key={attr.nutrien} className="space-y-1 px-3 py-2">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-xs font-medium text-stone-800 dark:text-stone-100">
                                  {label.label}
                                </span>
                                <span className="text-xs font-semibold tabular-nums text-stone-800 dark:text-stone-100">
                                  {formatNilaiNutrien(attr.nilai, attr.nutrien)}
                                </span>
                                <StatusBadge status={attr.status_kualitas} />
                              </div>
                              <p className="break-words text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                {teksAtauBelumTersedia(attr.basis_nilai_gizi)} · kelayakan:{" "}
                                {labelKualitasStatus(attr.eligibility_atribut)}
                                {attr.karantina_5b33 ? " · karantina atribut" : ""}
                                {attr.alasan ? ` · ${attr.alasan}` : ""}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="rounded-lg border border-dashed border-stone-200 p-3 text-xs text-stone-500 dark:border-stone-700">
                        Status kualitas per atribut gizi belum tersedia untuk bahan ini.
                      </p>
                    )}
                  </section>

                  <section aria-labelledby={`harga-${key}`} className="space-y-2">
                    <SubHeading id={`harga-${key}`}>Kualitas harga bahan</SubHeading>
                    {price ? (
                      <div className="space-y-2 rounded-lg border border-stone-100 p-3 dark:border-stone-800">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-stone-900 dark:text-stone-50">
                            {price.price === null || price.price === undefined
                              ? "Belum tersedia"
                              : `${formatRupiah(price.price)} / ${price.unit ?? "satuan"}`}
                          </span>
                          <StatusBadge status={price.data_status} />
                          <StatusBadge status={price.wilayah_operasional} />
                        </div>
                        {price.wilayah_operasional === "PROXY_JAWA_TIMUR" ? (
                          <p className="rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                            Harga proxy Jawa Timur — bukan harga aktual Madiun.
                          </p>
                        ) : null}
                        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <Field label="Wilayah administratif">{teksAtauBelumTersedia(price.wilayah_administratif)}</Field>
                          <Field label="Tanggal data">{teksAtauBelumTersedia(price.recorded_date)}</Field>
                          <Field label="Sumber harga">{teksAtauBelumTersedia(price.source)}</Field>
                          <Field label="Status verifikasi harga">{labelKualitasStatus(price.status)}</Field>
                          <Field label="Kelayakan harga">{labelKualitasStatus(price.eligibility_harga)}</Field>
                          <Field label="Basis harga">{teksAtauBelumTersedia(price.basis_harga)}</Field>
                          <Field label="Tipe sumber">{teksAtauBelumTersedia(price.source_type)}</Field>
                          <Field label="Dataset">{teksAtauBelumTersedia(price.dataset_version)}</Field>
                        </dl>
                        {priceUrl ? (
                          <a
                            href={priceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block break-all text-[11px] text-brand-700 underline dark:text-brand-300"
                          >
                            Sumber harga (tautan eksternal)
                          </a>
                        ) : null}
                      </div>
                    ) : (
                      <p className="rounded-lg border border-dashed border-stone-200 p-3 text-xs text-stone-500 dark:border-stone-700">
                        Harga yang disetujui belum tersedia untuk bahan ini. Nilai tidak ditampilkan sebagai nol.
                      </p>
                    )}
                  </section>

                  <section aria-labelledby={`alergen-${key}`} className="space-y-2">
                    <SubHeading id={`alergen-${key}`}>Bukti alergen</SubHeading>
                    {allergenStatements.length ? (
                      <p className="break-words text-xs text-stone-600 dark:text-stone-300">
                        Pernyataan bahan: {allergenStatements.join("; ")}
                      </p>
                    ) : null}
                    {allergenEvidence.length ? (
                      <ul className="space-y-2">
                        {allergenEvidence.map((ev, index) => (
                          <li key={`${ev.component_name ?? "x"}-${index}`} className="space-y-1 rounded-lg border border-stone-100 p-3 dark:border-stone-800">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-stone-900 dark:text-stone-50">
                                {teksAtauBelumTersedia(ev.component_name)}
                              </span>
                              <StatusBadge status={ev.component_status} />
                              <StatusBadge status={ev.cross_contact_status} />
                            </div>
                            <dl className="grid gap-2 sm:grid-cols-2">
                              <Field label="Status verifikasi">{labelKualitasStatus(ev.status_verifikasi)}</Field>
                              <Field label="Kualitas bukti">{labelKualitasStatus(ev.quality_status)}</Field>
                              <Field label="Kontak silang">{labelKualitasStatus(ev.cross_contact_status)}</Field>
                              <Field label="Tidak dijamin bebas alergen">{teksAtauBelumTersedia(ev.not_guaranteed_free)}</Field>
                              <Field label="Sumber">{teksAtauBelumTersedia(ev.source)}</Field>
                              <Field label="Kemungkinan alergen">{teksAtauBelumTersedia(ev.possible_allergens)}</Field>
                            </dl>
                            {ev.catatan ? (
                              <p className="break-words text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                {ev.catatan}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-lg border border-dashed border-stone-200 p-3 text-xs text-stone-500 dark:border-stone-700">
                        Bukti alergen final belum tersedia untuk bahan ini; bukan berarti bebas alergen.
                      </p>
                    )}
                    <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                      Status kontak silang tidak diketahui dan tidak dijamin bebas alergen tidak boleh dibaca sebagai jaminan bebas alergen.
                    </p>
                  </section>

                  <section aria-labelledby={`lokal-${key}`} className="space-y-2">
                    <SubHeading id={`lokal-${key}`}>Bukti lokal &amp; musiman</SubHeading>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={ls?.local_status} />
                      <StatusBadge status={metaText(ls?.local_meta, "data_status")} />
                    </div>
                    {localAvailability.length ? (
                      <p className="break-words text-xs text-stone-600 dark:text-stone-300">
                        Ketersediaan lokal (level):{" "}
                        {localAvailability
                          .map((x) => `${teksAtauBelumTersedia(x.level)} (${labelKualitasStatus(x.data_status)})`)
                          .join("; ")}
                      </p>
                    ) : null}
                    {localRecords.length ? (
                      <ul className="space-y-2">
                        {localRecords.map((rec, index) => (
                          <li key={`${rec.commodity_name ?? "lokal"}-${index}`} className="space-y-1 rounded-lg border border-stone-100 p-3 dark:border-stone-800">
                            <p className="break-words text-xs font-semibold text-stone-900 dark:text-stone-50">
                              {teksAtauBelumTersedia(rec.commodity_name)} · {teksAtauBelumTersedia(rec.region_name)}
                            </p>
                            <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              <Field label="Jenis bukti">{teksAtauBelumTersedia(rec.data_kind)}</Field>
                              <Field label="Periode">{rec.period_year ?? "Belum tersedia"}{rec.period_month ? `-${rec.period_month}` : ""}</Field>
                              <Field label="Nilai">{rec.value === null || rec.value === undefined ? "Belum tersedia" : `${rec.value} ${rec.unit ?? ""}`}</Field>
                              <Field label="Wilayah operasional">{teksAtauBelumTersedia(rec.wilayah_operasional)}</Field>
                              <Field label="Status verifikasi">{labelKualitasStatus(rec.data_status)}</Field>
                              <Field label="Status kualitas">{labelKualitasStatus(rec.status_kualitas)}</Field>
                              <Field label="Sumber">{teksAtauBelumTersedia(rec.source_institution)}{rec.source_document_id ? ` · ${rec.source_document_id}` : ""}</Field>
                              <Field label="Pemetaan">{labelKualitasStatus(rec.mapping_status)}</Field>
                            </dl>
                            {rec.catatan_final || rec.notes ? (
                              <p className="break-words text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                {rec.catatan_final ?? rec.notes}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        Tidak ada bukti produksi lokal terpetakan untuk bahan ini.
                      </p>
                    )}
                    {seasonalMonths.length ? (
                      <p className="break-words text-xs text-stone-600 dark:text-stone-300">
                        Bulan tercatat (legacy):{" "}
                        {seasonalMonths
                          .map((x) => `${x.month}:${labelKualitasStatus(x.status)}`)
                          .join(", ")}
                      </p>
                    ) : null}
                    {seasonalEvidence.length ? (
                      <ul className="space-y-2">
                        {seasonalEvidence.map((ev, index) => (
                          <li key={`${ev.evidence_id ?? "musim"}-${index}`} className="space-y-1 rounded-lg border border-stone-100 p-3 dark:border-stone-800">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-stone-900 dark:text-stone-50">
                                Bukti musiman {teksAtauBelumTersedia(ev.evidence_id)}
                              </span>
                              <StatusBadge status={ev.status_bukti_musiman} />
                              <StatusBadge status={ev.tingkat_kepastian} />
                            </div>
                            <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              <Field label="Wilayah">{teksAtauBelumTersedia(ev.wilayah_operasional)}</Field>
                              <Field label="Periode">{teksAtauBelumTersedia(ev.periode)}</Field>
                              <Field label="Jenis bukti">{teksAtauBelumTersedia(ev.jenis_bukti)}</Field>
                              <Field label="Sumber">{teksAtauBelumTersedia(ev.sumber_id)}</Field>
                              <Field label="Kelompok bukti">{teksAtauBelumTersedia(ev.eligibility_musiman)}</Field>
                              <Field label="Komoditas sumber">{teksAtauBelumTersedia(ev.komoditas_sumber)}</Field>
                            </dl>
                            {ev.bukti ? (
                              <p className="break-words text-[11px] leading-relaxed text-stone-600 dark:text-stone-300">
                                {ev.bukti}
                              </p>
                            ) : null}
                            {ev.keterbatasan ? (
                              <p className="break-words text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                Keterbatasan: {ev.keterbatasan}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-lg border border-dashed border-stone-200 p-3 text-xs text-stone-500 dark:border-stone-700">
                        Tidak ada bukti musiman spesifik terpetakan untuk bahan ini; bukan berarti komoditas tidak tersedia sepanjang tahun.
                      </p>
                    )}
                    <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                      Bukti produksi tahunan bukan bukti ketersediaan pasar. Wilayah Madiun mencakup Kabupaten Madiun dan Kota Madiun.
                    </p>
                  </section>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
