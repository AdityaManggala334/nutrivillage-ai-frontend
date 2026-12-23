import { z } from "zod";
import {
  AllergenQualitySchema,
  AvailabilityMetaSchema,
  QualityMapSchema,
} from "./quality";

/**
 * Hasil mesin rekomendasi: PAKET makan per waktu (bukan "5 hidangan teratas").
 * Skema ini memvalidasi keluaran backend sebelum masuk cache TanStack Query.
 */

export const MealItemSchema = z.object({
  slot: z.string(),
  recipeId: z.number().int().positive(),
  code: z.string(),
  name: z.string(),
  closing: z.array(z.string()),
  cost: z.number().nonnegative(),
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  calciumMg: z.number().nonnegative(),
  ironMg: z.number().nonnegative(),
  vitaminAMcg: z.number().nonnegative(),
  vitaminCMcg: z.number().nonnegative(),
  sugarG: z.number().nonnegative(),
  sodiumMg: z.number().nonnegative(),
  allergens: z.array(z.string()),
  scores: z.object({
    nutrition: z.number(),
    budget: z.number(),
    seasonal: z.number(),
    local: z.number(),
    total: z.number(),
  }),
  // Metadata kualitas/provenansi additif dari backend.
  nutritionQuality: QualityMapSchema.optional(),
  allergenQuality: AllergenQualitySchema.optional(),
  availabilityMeta: AvailabilityMetaSchema.optional(),
  sourceMeta: z.record(z.string(), z.unknown()).optional(),
  componentsMeta: z.array(z.record(z.string(), z.unknown())).optional(),
});
export type MealItem = z.infer<typeof MealItemSchema>;

export const MealSummarySchema = z.object({
  components: z.number().int().nonnegative(),
  cost: z.number().nonnegative(),
  // Field tambahan Stage 4C.2; opsional agar payload lama tetap dapat dibaca.
  sisaAnggaran: z.number().optional(),
  pemakaianAnggaran: z.number().optional(),
  totalKcal: z.number().nullable().optional(),
  totalProtein: z.number().nullable().optional(),
  energyPct: z.number().nullable(),
  proteinPct: z.number().nullable(),
  sugarG: z.number().nonnegative(),
  sodiumMg: z.number().nonnegative(),
  gulaPctEnergi: z.number().nullable().optional(),
  withinBudget: z.boolean(),
  compliant: z.boolean(),
  nutritionQuality: QualityMapSchema.optional(),
  availabilityMeta: z.record(z.string(), z.unknown()).optional(),
});
export type MealSummary = z.infer<typeof MealSummarySchema>;

const CandidateStatusSchema = z.enum([
  "terpilih",
  "tidak_ada_kandidat",
  "tidak_ada_kandidat_terjangkau",
]);
const BudgetStatusSchema = z.enum([
  "dalam_anggaran",
  "melebihi_anggaran",
  "tidak_dievaluasi",
]);
const EnergyStatusSchema = z.enum([
  "terpenuhi",
  "tidak_terpenuhi",
  "data_tidak_lengkap",
  "tidak_dievaluasi",
]);

export const NutritionDataStatusSchema = z.enum([
  "lengkap",
  "sebagian",
  "tidak_tersedia",
]);

export const DailyNutritionSchema = z.object({
  actualEnergyKcal: z.number().nullable(),
  actualProteinG: z.number().nullable(),
  actualCarbohydrateG: z.number().nullable(),
  actualFatG: z.number().nullable(),
  actualFiberG: z.number().nullable(),
  targetEnergyDailyKcal: z.number().nullable(),
  targetProteinDailyG: z.number().nullable(),
  energyPct: z.number().nullable(),
  proteinPct: z.number().nullable(),
  statusEnergy: NutritionDataStatusSchema,
  statusProtein: NutritionDataStatusSchema,
  statusCarbohydrate: NutritionDataStatusSchema,
  statusFat: NutritionDataStatusSchema,
  statusFiber: NutritionDataStatusSchema,
  /** Kualitas data per nutrien (terpisah dari status kelengkapan). */
  quality: QualityMapSchema.optional(),
});
export type DailyNutrition = z.infer<typeof DailyNutritionSchema>;

export const RecommendationShoppingRowSchema = z.object({
  ingredientId: z.number().int().nullable(),
  namaBahan: z.string(),
  kategori: z.string().nullable().optional(),
  gram: z.number().nonnegative(),
  kg: z.number().nonnegative(),
  biaya: z.number(),
});
export type RecommendationShoppingRow = z.infer<
  typeof RecommendationShoppingRowSchema
>;

export const RecommendationShoppingSchema = z.object({
  label: z.string(),
  faktorPorsi: z.number(),
  baris: z.array(RecommendationShoppingRowSchema),
  totalBiaya: z.number(),
  peringatan: z.array(z.string()),
});
export type RecommendationShopping = z.infer<typeof RecommendationShoppingSchema>;

export const MemberTargetSchema = z.object({
  name: z.string(),
  age: z.number(),
  gender: z.string(),
  weightKg: z.number(),
  heightCm: z.number(),
  bmi: z.number(),
  nutritionStatus: z.string(),
  energy: z.number(),
  energyAkg: z.number(),
  protein: z.number(),
  basis: z.string(),
  ageGroup: z.string().nullable().optional(),
  activity: z.string().nullable().optional(),
  portionFactor: z.number().nullable().optional(),
  allergies: z.array(z.string()).optional(),
  zHeightForAge: z.number().nullable(),
  zWeightForAge: z.number().nullable(),
  zBmiForAge: z.number().nullable(),
});
export type MemberTarget = z.infer<typeof MemberTargetSchema>;

export const MealPlanSchema = z.object({
  status: z.enum(["ok", "infeasible"]),
  reason: z.string().nullable(),
  suggestion: z.string().nullable(),
  // B5: detail penjelasan infeasible (butuh angka + slot yang ditinggalkan).
  minimumDibutuhkan: z.number().nullable().optional(),
  slotDitinggalkan: z.array(z.string()).optional(),
  warnings: z.array(z.string()),
  budgetPerPortion: z.number().nonnegative(),
  dailyBudget: z.number().nonnegative(),
  totalDailyCost: z.number().nonnegative(),
  withinBudget: z.boolean(),
  requiredSlots: z.array(z.string()),
  target: z.object({
    dailyEnergy: z.number(),
    dailyProtein: z.number(),
    porsiDewasaPerMakan: z.number().optional(),
    energyPerPortion: z.number(),
    proteinPerPortion: z.number(),
    andilWaktuMakan: z.array(z.number()).optional(),
    members: z.array(MemberTargetSchema),
  }),
  meals: z.array(
    z.object({
      label: z.string(),
      slot: z.string(),
      jenisSesi: z.enum(["utama", "selingan"]).nullable().optional(),
      budgetPerPortion: z.number().nonnegative(),
      items: z.array(MealItemSchema),
      summary: MealSummarySchema.nullable(),
      shareEnergi: z.number().min(0).max(1).nullable().optional(),
      shareAnggaran: z.number().min(0).max(1).nullable().optional(),
      targetEnergiKcal: z.number().nonnegative().nullable().optional(),
      aktualEnergiKcal: z.number().nonnegative().nullable().optional(),
      shortfallEnergiKcal: z.number().nonnegative().nullable().optional(),
      budgetTargetSlot: z.number().int().nonnegative().nullable().optional(),
      actualCostSlot: z.number().int().nonnegative().nullable().optional(),
      remainingBudgetSlot: z.number().int().nullable().optional(),
      candidateStatus: CandidateStatusSchema.nullable().optional(),
      budgetStatus: BudgetStatusSchema.nullable().optional(),
      energyStatus: EnergyStatusSchema.nullable().optional(),
    }),
  ),
  snacks: z.array(
    z.object({
      label: z.string(),
      recipeId: z.number().int().positive(),
      name: z.string(),
      slot: z.string(),
      cost: z.number().nonnegative(),
      calories: z.number().nonnegative(),
      protein: z.number().nonnegative(),
    }),
  ),
  adjustments: z.array(z.string()),
  variasi: z.number().optional(),
  ringkasanNutrisiHarian: DailyNutritionSchema.nullable().optional(),
  belanja: RecommendationShoppingSchema.nullable().optional(),
  shopping: z.array(
    z.object({
      name: z.string(),
      grams: z.number().nonnegative(),
      cost: z.number().nonnegative(),
      ingredientId: z.number().int().nullable().optional(),
      kg: z.number().nonnegative().optional(),
    }),
  ),
});
export type MealPlan = z.infer<typeof MealPlanSchema>;
