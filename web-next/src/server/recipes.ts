import "server-only";

import { RecipeSchema, type Recipe } from "@/schemas/domain";
import {
  backendGetRecipe,
  backendListRecipes,
  type BackendRecipe,
} from "@/server/backend-api";

/** Pemetaan resep dari backend (snake_case) ke model frontend. */
export function toRecipe(payload: BackendRecipe): Recipe {
  // Jangan mengubah NULL gizi menjadi 0; payload lama tetap kompatibel.
  const nutrition = payload.nutrition ?? {
    calories: null,
    protein: null,
    carbohydrates: null,
    fat: null,
    fiber: null,
  };
  return RecipeSchema.parse({
    id: String(payload.id),
    name: payload.name,
    category: payload.category,
    description: payload.description?.trim() ? payload.description : payload.name,
    servings: payload.servings,
    cookingTimeMin: payload.cooking_time_min,
    cookingSteps:
      payload.steps && payload.steps.length > 0
        ? payload.steps
        : ["Langkah memasak belum diisi."],
    ingredients: (payload.ingredients ?? []).map((item) => ({
      id: String(item.id),
      name: item.name,
      quantity: Number(item.quantity),
      unit: item.unit,
      estimatedPrice: Number(item.estimated_price),
    })),
    nutrition: {
      calories: nutrition.calories == null ? null : Number(nutrition.calories),
      protein: nutrition.protein == null ? null : Number(nutrition.protein),
      carbohydrates:
        nutrition.carbohydrates == null ? null : Number(nutrition.carbohydrates),
      fat: nutrition.fat == null ? null : Number(nutrition.fat),
      fiber: nutrition.fiber == null ? null : Number(nutrition.fiber),
    },
    estimatedCost: Number(payload.estimated_cost),
    imageAlt: payload.image_alt ?? `Foto ${payload.name}`,
    imageUrl: payload.image_url,
    imageKey: payload.image_key ?? "default",
    foodSafety: (payload.food_safety ?? []).map((item) => ({
      id: Number(item.id),
      topic: item.topic,
      verification: item.verification,
    })),
    isLocal: payload.is_local,
    inSeason: payload.in_season,
    isVegetarian: payload.is_vegetarian,
    tags: payload.tags ?? [],
    priceUpdatedAt: payload.price_updated_at ?? new Date().toISOString(),
    nutritionQuality: payload.nutrition_quality,
    allergenQuality: payload.allergen_quality,
    availabilityMeta: payload.availability_meta,
    sourceMeta: payload.source_meta,
    ingredientQuality: payload.ingredient_quality,
    costTransparency: payload.cost_transparency ?? undefined,
    warungPrices: payload.warung_prices ?? undefined,
    eligibilityResep: payload.eligibility_resep ?? null,
    eligibilityReason: payload.eligibility_reason ?? null,
    statusKualitasResep: payload.status_kualitas_resep_final ?? null,
    directServingCategory: payload.direct_serving_category ?? null,
    basisPorsiStatus: payload.basis_porsi_status ?? null,
    yieldStatus: payload.yield_status ?? null,
  });
}

/** Katalog resep dari database (FR-10). */
export async function listRecipesFromDb(): Promise<Recipe[]> {
  let payloads: Awaited<ReturnType<typeof backendListRecipes>>;
  try {
    payloads = await backendListRecipes();
  } catch {
    // Backend belum tersedia → tampilkan katalog kosong alih-alih error 500.
    return [];
  }
  const recipes: Recipe[] = [];
  for (const payload of payloads) {
    if (!payload.ingredients || payload.ingredients.length === 0) continue;
    try {
      recipes.push(toRecipe(payload));
    } catch {
      // Lewati resep yang datanya belum lengkap agar daftar tetap tampil.
    }
  }
  return recipes;
}

/** Detail satu resep dari database. */
export async function getRecipeFromDb(id: string): Promise<Recipe | null> {
  try {
    const payload = await backendGetRecipe(id);
    return toRecipe(payload);
  } catch {
    return null;
  }
}
