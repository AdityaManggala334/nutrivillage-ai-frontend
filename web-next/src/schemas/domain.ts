import { z } from "zod";
import {
  AllergenQualitySchema,
  AvailabilityMetaSchema,
  QualityMapSchema,
} from "./quality";
import { IngredientQualitySchema } from "./ingredient-quality";

/* ------------------------------------------------------------------ */
/* Enums domain (SKPL: kelompok usia, slot makan, hari, tujuan gizi)   */
/* ------------------------------------------------------------------ */

export const AgeGroupSchema = z.enum(["balita", "anak", "dewasa", "lansia"]);
export const MealSlotSchema = z.enum([
  "sarapan",
  "makan-siang",
  "makan-malam",
  "selingan-pagi",
  "selingan-sore",
]);
export const DayOfWeekSchema = z.enum([
  "senin",
  "selasa",
  "rabu",
  "kamis",
  "jumat",
  "sabtu",
  "minggu",
]);

/**
 * Komponen paket MBG (BGN): satu paket sekali makan = makanan pokok, lauk
 * hewani, lauk nabati, sayur, buah, dan susu bila tersedia. Berbeda dari
 * `MealSlot` yang mengikuti waktu makan keluarga.
 */
export const SppgComponentSchema = z.enum([
  "pokok",
  "hewani",
  "nabati",
  "sayur",
  "buah",
  "susu",
]);
export const RecommendationGoalSchema = z.enum([
  "hemat",
  "seimbang",
  "tinggi-protein",
  "rendah-lemak",
  "pangan-lokal",
]);

export type AgeGroup = z.infer<typeof AgeGroupSchema>;
export type MealSlot = z.infer<typeof MealSlotSchema>;
export type SppgComponent = z.infer<typeof SppgComponentSchema>;
export type DayOfWeek = z.infer<typeof DayOfWeekSchema>;
export type RecommendationGoal = z.infer<typeof RecommendationGoalSchema>;

/* ------------------------------------------------------------------ */
/* Resep & gizi                                                        */
/* ------------------------------------------------------------------ */

export const NutritionInfoSchema = z.object({
  // NULL berarti belum tersedia, bukan nol.
  calories: z.number().nonnegative().nullable(),
  protein: z.number().nonnegative().nullable(),
  carbohydrates: z.number().nonnegative().nullable(),
  fat: z.number().nonnegative().nullable(),
  fiber: z.number().nonnegative().nullable(),
});

export const RecipeIngredientSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  estimatedPrice: z.number().nonnegative(),
});

export const CostTransparencyIngredientSchema = z
  .object({
    ingredient_id: z.number().int().nullable().optional(),
    name: z.string(),
    quantity: z.number(),
    unit: z.string(),
    quantity_per_portion: z.number().nullable().optional(),
    bdd_percent: z.number().nullable().optional(),
    price_id: z.number().int().nullable().optional(),
    price_usable: z.boolean(),
    price_status: z.string().nullable().optional(),
    verification_status: z.string().nullable().optional(),
    price_value: z.number().nullable().optional(),
    price_unit: z.string().nullable().optional(),
    price_original_value: z.number().nullable().optional(),
    price_original_unit: z.string().nullable().optional(),
    price_source_name: z.string().nullable().optional(),
    price_source: z.string().nullable().optional(),
    price_source_url: z.string().nullable().optional(),
    price_source_date: z.string().nullable().optional(),
    price_location: z.string().nullable().optional(),
    price_eligibility: z.string().nullable().optional(),
    conversion: z.string().nullable().optional(),
    bdd_applied: z.boolean().optional(),
    billed_amount: z.number().nullable().optional(),
    billed_unit: z.string().nullable().optional(),
    cost_per_portion: z.number().nullable().optional(),
    cost_total_recipe: z.number().nullable().optional(),
    cost_status: z.string().optional(),
    reason: z.string().nullable().optional(),
    oil_retention_note: z.string().nullable().optional(),
  })
  .passthrough();

export const CostTransparencySchema = z
  .object({
    currency: z.string(),
    per: z.string(),
    servings: z.number().int().positive(),
    complete: z.boolean(),
    status: z.string(),
    status_label: z.string(),
    computed_total_per_portion: z.number().nullable(),
    computed_total_per_portion_rounded: z.number().int().nullable(),
    valid_count: z.number().int().nonnegative(),
    invalid_count: z.number().int().nonnegative(),
    total_ingredients: z.number().int().nonnegative(),
    missing_ingredients: z.array(z.string()),
    price_reference_dates: z.array(z.string()),
    price_reference_date_latest: z.string().nullable(),
    existing_recipe_estimated_cost: z.number().nullable().optional(),
    matches_existing_estimate: z.boolean().nullable().optional(),
    oil_retention_note: z.string().nullable(),
    disclaimer: z.string(),
    ingredients: z.array(CostTransparencyIngredientSchema),
  })
  .passthrough();

export const WarungPriceSchema = z
  .object({
    id: z.number().int(),
    vendor_id: z.number().int(),
    vendor_name: z.string(),
    vendor_type: z.string(),
    kabupaten_kota: z.string().nullable().optional(),
    location: z.string().nullable().optional(),
    vendor_menu_name: z.string(),
    standardized_menu_name: z.string().nullable().optional(),
    menu_category: z.string(),
    menu_form: z.string(),
    serving_description: z.string().nullable().optional(),
    observed_price_idr: z.number().int().nonnegative(),
    original_unit: z.string(),
    normalized_price: z.number().nullable().optional(),
    normalized_unit: z.string().nullable().optional(),
    source_name: z.string(),
    source_url: z.string().nullable().optional(),
    source_type: z.string(),
    source_date: z.string().nullable().optional(),
    collected_at: z.string().nullable().optional(),
    verification_status: z.string(),
    effective_status: z.string().nullable().optional(),
    expires_at: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  })
  .passthrough();

export type CostTransparencyIngredient = z.infer<typeof CostTransparencyIngredientSchema>;
export type CostTransparency = z.infer<typeof CostTransparencySchema>;
export type WarungPrice = z.infer<typeof WarungPriceSchema>;

export const RecipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  servings: z.number().int().positive(),
  /** Waktu memasak dari backend (menit); opsional untuk data lama. */
  cookingTimeMin: z.number().int().nonnegative().optional(),
  cookingSteps: z.array(z.string().min(1)).min(1),
  ingredients: z.array(RecipeIngredientSchema).min(1),
  nutrition: NutritionInfoSchema,
  estimatedCost: z.number().nonnegative(),
  imageAlt: z.string().min(1),
  /** URL foto asli (ImageKit). Null = pakai placeholder gradien. */
  imageUrl: z.string().nullable().optional(),
  /** Kunci palet gradien untuk placeholder foto (tanpa aset eksternal). */
  imageKey: z.string().min(1),
  /** Catatan keamanan pangan yang ditautkan admin ke menu ini. */
  foodSafety: z
    .array(
      z.object({
        id: z.number().int().positive(),
        topic: z.string().min(1),
        verification: z.string(),
      }),
    )
    .optional(),
  isLocal: z.boolean(),
  inSeason: z.boolean(),
  /** Lauk nabati (tempe/tahu) vs hewani — dipakai memilih komponen paket MBG. */
  isVegetarian: z.boolean().optional(),
  tags: z.array(z.string()),
  /** FR-33 / NFR-06: tanggal verifikasi harga oleh admin (ISO-8601). */
  priceUpdatedAt: z.string().min(1),
  /** Metadata kualitas per nutrien (additif). */
  nutritionQuality: QualityMapSchema.optional(),
  allergenQuality: AllergenQualitySchema.optional(),
  availabilityMeta: AvailabilityMetaSchema.optional(),
  sourceMeta: z.record(z.string(), z.unknown()).optional(),
  ingredientQuality: z.array(IngredientQualitySchema).optional(),
  costTransparency: CostTransparencySchema.optional(),
  warungPrices: z.array(WarungPriceSchema).optional(),
  eligibilityResep: z.string().nullable().optional(),
  eligibilityReason: z.string().nullable().optional(),
  statusKualitasResep: z.string().nullable().optional(),
  directServingCategory: z.string().nullable().optional(),
  basisPorsiStatus: z.string().nullable().optional(),
  yieldStatus: z.string().nullable().optional(),
});

export type NutritionInfo = z.infer<typeof NutritionInfoSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;

/* ------------------------------------------------------------------ */
/* Utility Types (TypeScript Pick/Omit/Partial) untuk model turunan    */
/* ------------------------------------------------------------------ */

/** Ringkasan resep (dipakai untuk kartu/list agar tidak membawa seluruh data). */
export type RecipeSummary = Pick<
  Recipe,
  "id" | "name" | "category" | "estimatedCost" | "imageKey" | "imageAlt" | "imageUrl"
>;

/** Draf resep tanpa id & biaya (biaya dihitung otomatis dari bahan). */
export type RecipeDraft = Omit<Recipe, "id" | "estimatedCost">;
export const RecipeDraftSchema = RecipeSchema.omit({ id: true, estimatedCost: true });

/** Gizi parsial untuk pembaruan sebagian. */
export type PartialNutrition = Partial<NutritionInfo>;

/* ------------------------------------------------------------------ */
/* Rekomendasi (FR-10)                                                 */
/* ------------------------------------------------------------------ */

export const RecommendationScoresSchema = z.object({
  nutrition: z.number().min(0).max(100),
  budget: z.number().min(0).max(100),
  local: z.number().min(0).max(100),
  season: z.number().min(0).max(100),
  total: z.number().min(0).max(100),
});

export const RecommendationSchema = z.object({
  id: z.string().min(1),
  recipe: RecipeSchema,
  scores: RecommendationScoresSchema,
  rank: z.number().int().positive(),
  explanation: z.string().min(1),
});

export type RecommendationScores = z.infer<typeof RecommendationScoresSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;

/* ------------------------------------------------------------------ */
/* Riwayat (FR-12, FR-13, FR-14)                                       */
/* ------------------------------------------------------------------ */

export const HistoryEntrySchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["recommendation", "meal-plan"]),
  recipe: RecipeSchema,
  /** ISO-8601 date string. */
  savedAt: z.string().min(1),
  favorite: z.boolean(),
  note: z.string(),
});

export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

export const HistoryFilterSchema = z.enum(["all", "favorite", "month"]);
export type HistoryFilter = z.infer<typeof HistoryFilterSchema>;

/* ------------------------------------------------------------------ */
/* Meal Planner (FR-26, FR-27, FR-28)                                  */
/* ------------------------------------------------------------------ */

export const MealPlanEntrySchema = z.object({
  id: z.string().min(1),
  day: DayOfWeekSchema,
  slot: MealSlotSchema,
  recipe: RecipeSchema,
  note: z.string(),
  /** Komponen paket MBG (null = jadwal keluarga). */
  component: SppgComponentSchema.nullable().optional(),
  schoolId: z.string().nullable().optional(),
  groupId: z.string().nullable().optional(),
});

export const MealPlanSchema = z.object({
  weekId: z.string().min(1),
  weekLabel: z.string().min(1),
  entries: z.array(MealPlanEntrySchema),
});

export type MealPlanEntry = z.infer<typeof MealPlanEntrySchema>;
export type MealPlan = z.infer<typeof MealPlanSchema>;

/** Pratinjau rencana pekan otomatis (keluarga atau SPPG). */
export const GeneratedMealItemSchema = z.object({
  recipeId: z.number().int().positive(),
  slot: MealSlotSchema,
  component: SppgComponentSchema.nullable(),
});

export const GeneratedMealDaySchema = z.object({
  day: DayOfWeekSchema,
  items: z.array(GeneratedMealItemSchema),
  costPerDay: z.number().nonnegative(),
  costPerPortion: z.number().nonnegative().nullable(),
});

export const WeeklyMealPlanSchema = z.object({
  status: z.enum(["ok", "infeasible"]),
  weekId: z.string().min(1),
  scope: z.enum(["keluarga", "sppg"]),
  goal: z.string().nullable(),
  days: z.array(GeneratedMealDaySchema),
  warnings: z.array(z.string()),
  reason: z.string().nullable(),
  suggestion: z.string().nullable(),
  minimumBudget: z.number().nonnegative().nullable(),
  totalCost: z.number().nonnegative(),
  dailyBudget: z.number().nonnegative().nullable(),
  budgetPerPortion: z.number().nonnegative().nullable(),
});

export const MealPlanApplyResultSchema = z.object({
  saved: z.number().int().nonnegative(),
});

export type GeneratedMealItem = z.infer<typeof GeneratedMealItemSchema>;
export type GeneratedMealDay = z.infer<typeof GeneratedMealDaySchema>;
export type WeeklyMealPlan = z.infer<typeof WeeklyMealPlanSchema>;

/* ------------------------------------------------------------------ */
/* Shopping List (FR-15, FR-29)                                        */
/* ------------------------------------------------------------------ */

export const ShoppingItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  estimatedPrice: z.number().nonnegative(),
  /** False = harga belum tersedia; estimatedPrice 0 bukan berarti gratis. */
  priceAvailable: z.boolean().default(true),
  checked: z.boolean(),
});

export const ShoppingListSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  items: z.array(ShoppingItemSchema),
  /** FR-17: catatan tambahan opsional pada daftar belanja. */
  note: z.string(),
  totalEstimatedCost: z.number().nonnegative(),
  totalCheckedCost: z.number().nonnegative().default(0),
  totalRemainingCost: z.number().nonnegative().default(0),
  unpricedCount: z.number().int().nonnegative().default(0),
  generatedAt: z.string().min(1),
});

export type ShoppingItem = z.infer<typeof ShoppingItemSchema>;
export type ShoppingList = z.infer<typeof ShoppingListSchema>;
