import "server-only";

import type { ExploreFormData } from "@/schemas/explore";
import { MealPlanSchema, type MealPlan } from "@/schemas/meal-plan";
import {
  backendFamilyRecommendation,
  type BackendFamilyMemberInput,
  type BackendFamilyResult,
  type BackendMealPlan,
} from "@/server/backend-api";

/**
 * Jembatan form Explore -> mesin rekomendasi FastAPI.
 * Explore mengirim data per anggota (umur, gender, BB, TB) dari onboarding atau
 * input manual, jadi tidak ada lagi profil wakil per kelompok umur.
 */

const ALLERGY_MAP: Readonly<Record<string, string>> = {
  seafood: "seafood",
  kacang: "kacang",
  telur: "telur",
  santan: "santan",
  gluten: "gluten",
  susu: "susu",
  kedelai: "kedelai",
};

const PREFERENCE_MAP: Readonly<Record<string, string>> = {
  sayur: "bayam",
  ikan: "ikan",
  ayam: "ayam",
  "tahu/tempe": "tempe",
  santan: "santan",
  pedas: "cabai",
};

function toDailyNutrition(
  n: NonNullable<BackendMealPlan["ringkasan_nutrisi_harian"]>,
): NonNullable<MealPlan["ringkasanNutrisiHarian"]> {
  return {
    actualEnergyKcal: n.aktual_energi_kcal ?? null,
    actualProteinG: n.aktual_protein_g ?? null,
    actualCarbohydrateG: n.aktual_karbohidrat_g ?? null,
    actualFatG: n.aktual_lemak_g ?? null,
    actualFiberG: n.aktual_serat_g ?? null,
    targetEnergyDailyKcal: n.target_energi_harian_kcal ?? null,
    targetProteinDailyG: n.target_protein_harian_g ?? null,
    energyPct: n.persen_energi ?? null,
    proteinPct: n.persen_protein ?? null,
    statusEnergy: n.status_energi ?? "tidak_tersedia",
    statusProtein: n.status_protein ?? "tidak_tersedia",
    statusCarbohydrate: n.status_karbohidrat ?? "tidak_tersedia",
    statusFat: n.status_lemak ?? "tidak_tersedia",
    statusFiber: n.status_serat ?? "tidak_tersedia",
    ...(n.kualitas_gizi ? { quality: n.kualitas_gizi } : {}),
  };
}

function toRecommendationShopping(
  belanja: BackendFamilyResult["belanja"],
): NonNullable<MealPlan["belanja"]> | null {
  if (!belanja) return null;
  return {
    label: belanja.label,
    faktorPorsi: belanja.faktor_porsi,
    baris: belanja.baris.map((row) => ({
      ingredientId: row.ingredient_id ?? null,
      namaBahan: row.nama_bahan,
      kategori: row.kategori ?? null,
      gram: row.gram,
      kg: row.kg,
      biaya: row.biaya,
    })),
    totalBiaya: belanja.total_biaya,
    peringatan: belanja.peringatan,
  };
}

function toMealPlan(
  plan: BackendMealPlan,
  belanja: BackendFamilyResult["belanja"],
): MealPlan {
  // SelinganItem backend nullable. Model frontend `snacks` masih memerlukan
  // field lengkap; item yang belum lengkap tidak dipetakan agar tidak membuat
  // angka sintetis. Backend saat ini mengirim selingan=[].
  const snacks = plan.selingan.flatMap((item) => {
    if (item.waktu == null || item.recipe_id == null || item.nama_menu == null
        || item.slot == null || item.biaya == null || item.kalori == null
        || item.protein == null) {
      return [];
    }
    return [{
      label: item.waktu,
      recipeId: item.recipe_id,
      name: item.nama_menu,
      slot: item.slot,
      cost: item.biaya,
      calories: item.kalori,
      protein: item.protein,
    }];
  });
  return MealPlanSchema.parse({
    status: plan.status,
    reason: plan.alasan ?? null,
    suggestion: plan.saran ?? null,
    // B5 (infeasible yang informatif): saran, slot yang ditinggalkan, dan
    // minimum yang dibutuhkan ikut ditampilkan ke pengguna.
    warnings: plan.peringatan ?? [],
    minimumDibutuhkan: plan.minimum_dibutuhkan ?? null,
    slotDitinggalkan: plan.slot_ditinggalkan ?? [],
    budgetPerPortion: plan.anggaran_per_porsi,
    dailyBudget: plan.anggaran_harian,
    totalDailyCost: plan.total_biaya_harian,
    withinBudget: plan.patuh_anggaran,
    requiredSlots: plan.slot_wajib,
    target: {
      dailyEnergy: plan.target.energi_harian,
      dailyProtein: plan.target.protein_harian,
      porsiDewasaPerMakan: plan.target.porsi_dewasa_per_makan,
      energyPerPortion: plan.target.energi_per_porsi,
      proteinPerPortion: plan.target.protein_per_porsi,
      andilWaktuMakan: plan.target.andil_waktu_makan,
      members: plan.target.anggota.map((member) => ({
        name: member.nama,
        age: member.umur,
        gender: member.gender,
        weightKg: member.bb,
        heightCm: member.tb,
        bmi: member.bmi,
        nutritionStatus: member.status_gizi,
        energy: member.energi,
        energyAkg: member.energi_akg,
        protein: member.protein,
        basis: member.dasar,
        ageGroup: member.kelompok_akg ?? null,
        activity: member.aktivitas ?? null,
        portionFactor: member.faktor_porsi ?? null,
        allergies: member.alergi,
        zHeightForAge: member.z_tb_u ?? null,
        zWeightForAge: member.z_bb_u ?? null,
        zBmiForAge: member.z_imt_u ?? null,
      })),
    },
    meals: plan.waktu_makan.map((meal) => ({
      label: meal.waktu,
      slot: meal.slot,
      jenisSesi: meal.jenis_sesi ?? null,
      budgetPerPortion: meal.anggaran_per_porsi,
      items: meal.paket.map((item) => ({
        slot: item.slot,
        recipeId: item.recipe_id,
        code: item.kode,
        name: item.nama_menu,
        closing: item.menutup,
        cost: item.biaya,
        calories: item.kalori,
        protein: item.protein,
        calciumMg: item.kalsium_mg,
        ironMg: item.besi_mg,
        vitaminAMcg: item.vitamin_a_mcg,
        vitaminCMcg: item.vitamin_c_mg,
        sugarG: item.gula_g,
        sodiumMg: item.natrium_mg,
        allergens: item.alergen,
        scores: {
          nutrition: item.score_nutrition,
          budget: item.score_budget,
          seasonal: item.score_seasonal,
          local: item.score_local,
          total: item.score_total,
        },
        ...(item.gizi_meta ? { nutritionQuality: item.gizi_meta } : {}),
        ...(item.alergen_meta ? { allergenQuality: item.alergen_meta } : {}),
        ...(item.ketersediaan_meta ? { availabilityMeta: item.ketersediaan_meta } : {}),
        ...(item.sumber_meta ? { sourceMeta: item.sumber_meta } : {}),
        ...(item.komposisi_meta ? { componentsMeta: item.komposisi_meta } : {}),
      })),
      summary: meal.ringkas
        ? {
            components: meal.ringkas.jumlah_komponen,
            cost: meal.ringkas.total_biaya,
            sisaAnggaran: meal.ringkas.sisa_anggaran,
            pemakaianAnggaran: meal.ringkas.pemakaian_anggaran,
            totalKcal: meal.ringkas.total_kcal,
            totalProtein: meal.ringkas.total_protein,
            energyPct: meal.ringkas.pct_kcal,
            proteinPct: meal.ringkas.pct_protein,
            sugarG: meal.ringkas.gula_g,
            sodiumMg: meal.ringkas.natrium_mg,
            gulaPctEnergi: meal.ringkas.gula_pct_energi,
            withinBudget: meal.ringkas.patuh_anggaran,
            compliant: meal.ringkas.patuh_ggl,
            ...(meal.ringkas.gizi_meta ? { nutritionQuality: meal.ringkas.gizi_meta } : {}),
            ...(meal.ringkas.ketersediaan_meta
              ? { availabilityMeta: meal.ringkas.ketersediaan_meta }
              : {}),
          }
        : null,
      shareEnergi: meal.share_energi ?? null,
      shareAnggaran: meal.share_anggaran ?? null,
      targetEnergiKcal: meal.target_energi_kcal ?? null,
      aktualEnergiKcal: meal.aktual_energi_kcal ?? null,
      shortfallEnergiKcal: meal.shortfall_energi_kcal ?? null,
      budgetTargetSlot: meal.budget_target_slot ?? null,
      actualCostSlot: meal.actual_cost_slot ?? null,
      remainingBudgetSlot: meal.remaining_budget_slot ?? null,
      candidateStatus: meal.status_kandidat_slot ?? null,
      budgetStatus: meal.status_anggaran_slot ?? null,
      energyStatus: meal.status_energi_slot ?? null,
    })),
    snacks,
    adjustments: plan.penyesuaian,
    variasi: plan.variasi,
    ringkasanNutrisiHarian: plan.ringkasan_nutrisi_harian
      ? toDailyNutrition(plan.ringkasan_nutrisi_harian)
      : null,
    belanja: toRecommendationShopping(belanja),
    // Tampilan lama tetap dipertahankan; nilainya dipetakan dari belanja
    // backend tanpa perhitungan ulang faktor atau kuantitas.
    shopping: (belanja?.baris ?? []).map((row) => ({
      name: row.nama_bahan,
      grams: row.gram,
      cost: row.biaya,
      ingredientId: row.ingredient_id ?? null,
      kg: row.kg,
    })),
  });
}

/** Susun rencana paket makan keluarga. `token` = JWT sesi; endpoint mesin butuh login (FR-01 revisi). */
export async function buildMealPlan(data: ExploreFormData, token?: string): Promise<MealPlan> {
  const allergies = data.allergies
    .map((item) => ALLERGY_MAP[item.trim().toLowerCase()] ?? item.trim().toLowerCase())
    .filter(Boolean);
  const members: BackendFamilyMemberInput[] = data.members.map((member) => ({
    name: member.name,
    age: member.age,
    gender: member.gender,
    weight_kg: member.weightKg,
    height_cm: member.heightCm,
    activity_level: member.activityLevel,
    allergies: [
      ...new Set([
        ...member.allergies.map((item) => ALLERGY_MAP[item.trim().toLowerCase()] ?? item.trim().toLowerCase()),
        ...allergies,
      ]),
    ].filter(Boolean),
  }));
  if (members.length === 0) {
    throw new Error("Minimal satu anggota keluarga harus diisi.");
  }
  const preferences = data.preferences
    .map((item) => PREFERENCE_MAP[item.trim().toLowerCase()] ?? item.trim().toLowerCase())
    .filter(Boolean);

  const result = await backendFamilyRecommendation(
    {
      daily_budget: data.dailyBudget,
      region: data.location,
      meals_per_day: data.mealSlots.length,
      meal_slots: data.mealSlots,
      include_susu: data.includeSusu && !allergies.includes("susu"),
      goal: data.goal,
      preferences,
      avoided_ingredients: [],
      members,
    },
    token,
  );
  if (!result.keluarga) {
    throw new Error("Mesin rekomendasi tidak mengembalikan rencana keluarga.");
  }
  const plan = toMealPlan(result.keluarga, result.belanja);
  return plan;
}
