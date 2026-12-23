import { z } from "zod";

const num = z.number().nullable().optional();
const str = z.string().nullable().optional();

export const NutrientAttributeQualitySchema = z
  .object({
    nutrien: z.string(),
    nilai: num,
    sel_kosong: z.boolean().optional(),
    status_kualitas: str,
    status_padanan: str,
    status_sumber: str,
    basis_nilai_gizi: str,
    karantina_5b33: z.boolean().optional(),
    eligibility_atribut: str,
    alasan: str,
    dataset_version: str,
  })
  .passthrough();

export const FinalIngredientAttributesSchema = z
  .object({
    nama_bahan_asli: str,
    kelompok_bahan: str,
    subkelompok: str,
    nama_latin_kandidat: str,
    status_nama_latin_kandidat: str,
    kondisi_bahan_kandidat: str,
    status_kondisi_kandidat: str,
    status_satuan: str,
    canonical_decision: str,
    status_gizi: str,
    status_alergen: str,
    status_harga: str,
    status_lokal: str,
    eligibility_master: str,
    catatan_kualitas: str,
  })
  .passthrough();

export const PriceQualitySchema = z
  .object({
    price: num,
    unit: str,
    recorded_date: str,
    source_type: str,
    source: str,
    status: str,
    data_status: str,
    source_url: str,
    package_size: num,
    package_unit: str,
    price_basis: str,
    basis_harga: str,
    eligibility_harga: str,
    wilayah_administratif: str,
    wilayah_operasional: str,
    dataset_version: str,
  })
  .passthrough();

export const AllergenEvidenceQualitySchema = z
  .object({
    component_name: str,
    component_status: str,
    quality_status: str,
    status_verifikasi: str,
    cross_contact_status: str,
    not_guaranteed_free: str,
    source: str,
    catatan: str,
    possible_allergens: str,
    dataset_version: str,
  })
  .passthrough();

export const LocalProductionRecordSchema = z
  .object({
    commodity_name: str,
    mapping_status: str,
    region_name: str,
    period_year: num,
    period_month: num,
    data_kind: str,
    value: num,
    unit: str,
    source_institution: str,
    source_url: str,
    source_document_id: str,
    data_status: str,
    estimation_method: str,
    wilayah_operasional: str,
    source_observation_id: str,
    status_kualitas: str,
    catatan_final: str,
    notes: str,
  })
  .passthrough();

export const SeasonalEvidenceQualitySchema = z
  .object({
    evidence_id: str,
    nama_bahan: str,
    wilayah_operasional: str,
    status_bukti_musiman: str,
    tingkat_kepastian: str,
    komoditas_sumber: str,
    periode: str,
    jenis_bukti: str,
    sumber_id: str,
    source_url: str,
    bukti: str,
    keterbatasan: str,
    eligibility_musiman: str,
    catatan_final: str,
  })
  .passthrough();

export const IngredientQualitySchema = z
  .object({
    ingredient_id: num,
    name: z.string(),
    quantity: num,
    unit: str,
    component: z
      .object({
        gram_per_porsi: num,
        konversi_volume_1_1: z.boolean().optional(),
        cooking_method: str,
        data_status: str,
      })
      .passthrough()
      .optional(),
    ingredient: z
      .object({
        id: num,
        code: str,
        name: str,
        category: str,
        base_unit: str,
        condition: str,
        identity_status: str,
        data_status: str,
        source_data: str,
        is_local: z.boolean().nullable().optional(),
        is_in_season: z.boolean().nullable().optional(),
        allergens: z.array(z.string()).optional(),
        dataset_version: str,
        is_active: z.boolean().nullable().optional(),
      })
      .passthrough()
      .optional(),
    attributes: FinalIngredientAttributesSchema.nullable().optional(),
    nutrition: z
      .object({
        present: z.boolean().optional(),
        data_status: str,
        basis: str,
        condition: str,
        source: str,
        estimation_method: str,
        bdd_percent: num,
        bdd_status: str,
        status_kualitas_komposisi: str,
        eligibility_komposisi: str,
        karantina_5b33: z.boolean().optional(),
        dataset_version: str,
        attributes: z.array(NutrientAttributeQualitySchema).optional(),
      })
      .passthrough()
      .optional(),
    price: PriceQualitySchema.nullable().optional(),
    allergen: z
      .object({
        statements: z.array(z.string()).optional(),
        evidence: z.array(AllergenEvidenceQualitySchema).optional(),
      })
      .passthrough()
      .optional(),
    local_seasonal: z
      .object({
        local_status: str,
        local_meta: z.record(z.string(), z.unknown()).optional(),
        seasonal_meta: z.record(z.string(), z.unknown()).optional(),
        local_availability: z
          .array(
            z
              .object({
                level: str,
                source: str,
                data_status: str,
                region_id: num,
              })
              .passthrough(),
          )
          .optional(),
        seasonal_months: z
          .array(
            z
              .object({
                month: num,
                status: str,
                source: str,
                data_status: str,
              })
              .passthrough(),
          )
          .optional(),
        local_production_records: z.array(LocalProductionRecordSchema).optional(),
        seasonal_evidence: z.array(SeasonalEvidenceQualitySchema).optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export type IngredientQuality = z.infer<typeof IngredientQualitySchema>;
