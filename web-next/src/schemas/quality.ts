import { z } from "zod";

/** Kosakata status kualitas kanonik — cermin DataStatus backend. */
export const DataQualityStatusSchema = z.enum([
  "verified",
  "reviewed",
  "estimated",
  "unverified",
  "unknown",
  "not_available",
]);
export type DataQualityStatus = z.infer<typeof DataQualityStatusSchema>;

export const NutrientQualitySchema = z
  .object({
    value: z.number().nullable().optional(),
    status: DataQualityStatusSchema,
    source: z.string().nullable().optional(),
    source_ref: z.string().nullable().optional(),
    source_url: z.string().nullable().optional(),
    estimation_method: z.string().nullable().optional(),
    reviewer: z.string().nullable().optional(),
    reviewed_at: z.string().nullable().optional(),
    note: z.string().nullable().optional(),
    basis: z.string().nullable().optional(),
    condition: z.string().nullable().optional(),
    record_data_status: z.string().nullable().optional(),
    konversi_volume_1_1: z.boolean().optional(),
    komponen: z.array(z.record(z.string(), z.unknown())).optional(),
    catatan: z.string().nullable().optional(),
  })
  .passthrough();
export type NutrientQuality = z.infer<typeof NutrientQualitySchema>;

export const QualityMapSchema = z.record(z.string(), NutrientQualitySchema);
export type QualityMap = z.infer<typeof QualityMapSchema>;

/** Metadata bukti alergen (status bukan enum gizi; jangan disamakan). */
export const AllergenQualitySchema = z
  .object({
    status: z.string().optional(),
    bukti: z.array(z.record(z.string(), z.unknown())).optional(),
    bahan_tanpa_bukti: z.number().optional(),
    catatan: z.string().nullable().optional(),
  })
  .passthrough();
export type AllergenQuality = z.infer<typeof AllergenQualitySchema>;

/** Ketersediaan lokal/musim, terpisah dari status kualitas gizi. */
export const AvailabilityMetaSchema = z
  .object({
    lokal: z.record(z.string(), z.unknown()).optional(),
    musim: z.record(z.string(), z.unknown()).optional(),
    terpisah_dari_kualitas_gizi: z.boolean().optional(),
  })
  .passthrough();
export type AvailabilityMeta = z.infer<typeof AvailabilityMetaSchema>;
