import { z } from "zod";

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
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  carbohydrates: z.number().nonnegative(),
  fat: z.number().nonnegative(),
  fiber: z.number().nonnegative(),
});

export const RecipeIngredientSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  estimatedPrice: z.number().nonnegative(),
});

export const RecipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  servings: z.number().int().positive(),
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

/* ------------------------------------------------------------------ */
/* Shopping List (FR-15, FR-29)                                        */
/* ------------------------------------------------------------------ */

export const ShoppingItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  estimatedPrice: z.number().nonnegative(),
  checked: z.boolean(),
});

export const ShoppingListSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  items: z.array(ShoppingItemSchema),
  /** FR-17: catatan tambahan opsional pada daftar belanja. */
  note: z.string(),
  totalEstimatedCost: z.number().nonnegative(),
  generatedAt: z.string().min(1),
});

export type ShoppingItem = z.infer<typeof ShoppingItemSchema>;
export type ShoppingList = z.infer<typeof ShoppingListSchema>;
