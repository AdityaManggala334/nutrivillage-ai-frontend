import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";
import type {
  MealPlan,
  MealPlanEntry,
  ShoppingList,
  WeeklyMealPlan,
} from "@/schemas/domain";
import { DayOfWeekSchema, MealSlotSchema, SppgComponentSchema } from "@/schemas/domain";
import {
  BackendError,
  backendApplyMealPlan,
  backendAssignMealPlan,
  backendCopyMealPlanDay,
  backendDeleteShoppingItem,
  backendAddManualShoppingItem,
  backendGenerateMealPlan,
  backendGenerateShoppingList,
  backendGetShoppingList,
  backendListMealPlans,
  backendPatchShoppingList,
  backendRemoveMealPlan,
  type BackendMealPlanEntry,
  type BackendShoppingList,
  type BackendWeeklyMealPlan,
  type MealPlanScope,
} from "@/server/backend-api";
import { getUserByToken } from "@/server/auth";
import { toRecipe } from "@/server/recipes";

/**
 * Akses data meal planner & daftar belanja dari database (FR-15 s.d. FR-17,
 * FR-26 s.d. FR-29). Dipakai Route Handler Next.js sebagai proxy ke backend
 * FastAPI; tamu tidak punya akun di database sehingga memperoleh pesan ramah.
 */

export const WEEK_LABEL = "Pekan Ini (Senin - Minggu)";
export const DEFAULT_WEEK_ID = "pekan-ini";

async function sessionToken(): Promise<string> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  if (!token) throw new BackendError("Sesi tidak ditemukan. Silakan masuk kembali.", 401);
  return token;
}

/** Token sesi aktif; hanya pengguna terdaftar yang punya data di database. */
async function accountToken(): Promise<string> {
  const token = await sessionToken();
  const user = getUserByToken(token);
  if (!user) throw new BackendError("Sesi tidak valid. Silakan masuk kembali.", 401);
  if (user.role === "guest") {
    throw new BackendError(
      "Mode tamu tidak menyimpan jadwal maupun daftar belanja. Silakan masuk atau daftar.",
      401,
    );
  }
  return token;
}

/* ------------------------------------------------------------------ */
/* Meal planner                                                        */
/* ------------------------------------------------------------------ */

function toMealPlanEntry(entry: BackendMealPlanEntry): MealPlanEntry | null {
  if (!entry.recipe) return null;
  try {
    return {
      id: String(entry.id),
      day: DayOfWeekSchema.parse(entry.day),
      slot: MealSlotSchema.parse(entry.slot),
      recipe: toRecipe(entry.recipe),
      note: entry.note ?? "",
      component: entry.mbg_slot ? SppgComponentSchema.parse(entry.mbg_slot) : null,
      schoolId: entry.school_id ? String(entry.school_id) : null,
      groupId: entry.group_id ? String(entry.group_id) : null,
    };
  } catch {
    // Data resep tidak lengkap → lewati agar daftar tetap tampil.
    return null;
  }
}

/** Jadwal milik sesi aktif untuk satu pekan (dari tabel `meal_plans`). */
export async function listMealPlansFromDb(
  weekId: string,
  scope?: MealPlanScope,
): Promise<MealPlan> {
  const token = await accountToken();
  const entries = await backendListMealPlans(token, weekId, scope);
  return {
    weekId,
    // B6: label pekan mengikuti pekan yang diminta, bukan selalu "Pekan Ini".
    weekLabel: labelPekan(weekId),
    entries: entries
      .map(toMealPlanEntry)
      .filter((entry): entry is MealPlanEntry => entry !== null),
  };
}

/** Ubah id pekan ("pekan-2026-47") menjadi label yang bisa dibaca. */
export function labelPekan(weekId: string): string {
  const cocok = /(\d{4})-?W?(\d{1,2})$/.exec(weekId.trim());
  if (!cocok) return WEEK_LABEL;
  const [tahunStr, pekanStr] = [cocok[1], cocok[2]];
  const tahun = Number(tahunStr);
  const pekan = Number(pekanStr);
  if (!Number.isFinite(tahun) || !Number.isFinite(pekan) || pekan < 1 || pekan > 53) {
    return WEEK_LABEL;
  }
  // ISO-8601: pekan 1 adalah pekan yang memuat Kamis pertama Januari.
  const mulai = new Date(Date.UTC(tahun, 0, 4));
  const hariKamis = (mulai.getUTCDay() || 7);
  mulai.setUTCDate(mulai.getUTCDate() - hariKamis + 1 + (pekan - 1) * 7);
  const akhir = new Date(mulai);
  akhir.setUTCDate(akhir.getUTCDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
  return `Pekan ${pekan} (${fmt(mulai)} - ${fmt(akhir)} ${tahun})`;
}

/** Assign / ganti menu pada satu slot (upsert di backend). */
export async function assignMealPlanDb(input: {
  readonly weekId: string;
  readonly day: MealPlanEntry["day"];
  readonly slot: MealPlanEntry["slot"];
  readonly recipeId: string;
  readonly note: string;
  readonly schoolId?: string | null;
  readonly groupId?: string | null;
  readonly component?: MealPlanEntry["component"];
  readonly append?: boolean;
  readonly replaceEntryId?: string | null;
}): Promise<MealPlanEntry> {
  const recipeId = Number(input.recipeId);
  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    throw new BackendError("Resep tidak valid.", 400);
  }
  const replaceEntryId = input.replaceEntryId ? Number(input.replaceEntryId) : null;
  if (replaceEntryId !== null && (!Number.isInteger(replaceEntryId) || replaceEntryId <= 0)) {
    throw new BackendError("Jadwal tidak valid.", 400);
  }

  const token = await accountToken();
  const entry = await backendAssignMealPlan(token, {
    week_id: input.weekId,
    day: input.day,
    slot: input.slot,
    recipe_id: recipeId,
    note: input.note,
    school_id: input.schoolId ? Number(input.schoolId) : null,
    group_id: input.groupId ? Number(input.groupId) : null,
    mbg_slot: input.component ?? null,
    append: Boolean(input.append),
    replace_entry_id: replaceEntryId,
  });

  const mapped = toMealPlanEntry(entry);
  if (!mapped) throw new BackendError("Resep tidak ditemukan.", 404);
  return mapped;
}

/** Salin seluruh menu satu hari ke hari lain (timpa hari tujuan di backend). */
export async function copyMealPlanDayDb(input: {
  readonly weekId: string;
  readonly fromDay: MealPlanEntry["day"];
  readonly toDay: MealPlanEntry["day"];
  readonly schoolId?: string | null;
  readonly groupId?: string | null;
}): Promise<MealPlanEntry[]> {
  const token = await accountToken();
  const entries = await backendCopyMealPlanDay(token, {
    week_id: input.weekId,
    from_day: input.fromDay,
    to_day: input.toDay,
    school_id: input.schoolId ? Number(input.schoolId) : null,
    group_id: input.groupId ? Number(input.groupId) : null,
  });
  return entries
    .map(toMealPlanEntry)
    .filter((entry): entry is MealPlanEntry => entry !== null);
}

export async function removeMealPlanDb(entryId: string): Promise<{ entryId: string }> {
  const id = Number(entryId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new BackendError("Jadwal tidak valid.", 400);
  }
  const token = await accountToken();
  const removed = await backendRemoveMealPlan(token, id);
  return { entryId: String(removed.entry_id) };
}

export interface GenerateMealPlanDbInput {
  readonly weekId: string;
  readonly scope: "keluarga" | "sppg";
  readonly goal?: string;
  readonly schoolId?: string | null;
  readonly groupId?: string | null;
  readonly budgetPerPortion?: number | null;
  readonly mode?: "replace" | "fill_empty";
}

function toBackendGenerateInput(input: GenerateMealPlanDbInput) {
  return {
    week_id: input.weekId,
    scope: input.scope,
    ...(input.goal ? { goal: input.goal } : {}),
    school_id: input.schoolId ? Number(input.schoolId) : null,
    group_id: input.groupId ? Number(input.groupId) : null,
    budget_per_portion:
      input.budgetPerPortion !== undefined && input.budgetPerPortion !== null
        ? input.budgetPerPortion
        : null,
    ...(input.mode ? { mode: input.mode } : {}),
  };
}

function toWeeklyMealPlan(raw: BackendWeeklyMealPlan): WeeklyMealPlan {
  return {
    status: raw.status,
    weekId: raw.week_id,
    scope: raw.scope,
    goal: raw.goal ?? null,
    days: (raw.days ?? []).map((day) => ({
      day: DayOfWeekSchema.parse(day.day),
      items: (day.items ?? []).map((item) => ({
        recipeId: Number(item.recipe_id),
        slot: MealSlotSchema.parse(item.slot),
        component: item.component ? SppgComponentSchema.parse(item.component) : null,
      })),
      costPerDay: Number(day.cost_per_day ?? 0),
      costPerPortion:
        day.cost_per_portion === null || day.cost_per_portion === undefined
          ? null
          : Number(day.cost_per_portion),
    })),
    warnings: raw.warnings ?? [],
    reason: raw.reason ?? null,
    suggestion: raw.suggestion ?? null,
    minimumBudget:
      raw.minimum_budget === null || raw.minimum_budget === undefined
        ? null
        : Number(raw.minimum_budget),
    totalCost: Number(raw.total_cost ?? 0),
    dailyBudget:
      raw.daily_budget === null || raw.daily_budget === undefined
        ? null
        : Number(raw.daily_budget),
    budgetPerPortion:
      raw.budget_per_portion === null || raw.budget_per_portion === undefined
        ? null
        : Number(raw.budget_per_portion),
  };
}

/** Pratinjau rencana pekan otomatis; tidak menulis jadwal. */
export async function generateMealPlanDb(
  input: GenerateMealPlanDbInput,
): Promise<WeeklyMealPlan> {
  const token = await accountToken();
  const raw = await backendGenerateMealPlan(token, toBackendGenerateInput(input));
  return toWeeklyMealPlan(raw);
}

/** Terapkan rencana pekan otomatis secara transaksional di backend. */
export async function applyMealPlanDb(
  input: GenerateMealPlanDbInput,
): Promise<{ saved: number }> {
  const token = await accountToken();
  const raw = await backendApplyMealPlan(token, toBackendGenerateInput(input));
  return { saved: Number(raw.saved ?? 0) };
}

/* ------------------------------------------------------------------ */
/* Daftar belanja                                                      */
/* ------------------------------------------------------------------ */

/** Daftar kosong dipakai ketika sesi belum punya data (mis. tamu). */
export function emptyShoppingList(title: string): ShoppingList {
  return {
    id: "kosong",
    title,
    items: [],
    note: "",
    totalEstimatedCost: 0,
    totalCheckedCost: 0,
    totalRemainingCost: 0,
    unpricedCount: 0,
    generatedAt: new Date().toISOString(),
  };
}

function toShoppingList(list: BackendShoppingList): ShoppingList {
  const generated = new Date(list.generated_at);
  const items = (list.items ?? [])
    .map((item) => ({
      id: String(item.id),
      name: item.name,
      quantity: Number(item.quantity),
      unit: item.unit,
      estimatedPrice: Math.max(0, Number(item.estimated_price)),
      priceAvailable: item.price_available ?? Number(item.estimated_price) > 0,
      checked: Boolean(item.checked),
    }))
    .filter((item) => item.quantity > 0);

  const totalEstimatedCost =
    typeof list.total_estimated_cost === "number"
      ? list.total_estimated_cost
      : items.reduce((total, item) => total + item.estimatedPrice, 0);
  const totalCheckedCost =
    typeof list.total_checked_cost === "number"
      ? list.total_checked_cost
      : items.filter((item) => item.checked).reduce((total, item) => total + item.estimatedPrice, 0);
  const totalRemainingCost =
    typeof list.total_remaining_cost === "number"
      ? list.total_remaining_cost
      : items.filter((item) => !item.checked).reduce((total, item) => total + item.estimatedPrice, 0);
  const unpricedCount =
    typeof list.unpriced_count === "number"
      ? list.unpriced_count
      : items.filter((item) => !item.priceAvailable).length;

  return {
    id: String(list.id || 0),
    title: list.title || "Daftar Belanja",
    items,
    note: list.note ?? "",
    totalEstimatedCost,
    totalCheckedCost,
    totalRemainingCost,
    unpricedCount,
    generatedAt: Number.isNaN(generated.getTime()) ? new Date().toISOString() : generated.toISOString(),
  };
}

/** Daftar belanja milik sesi aktif (tabel `shopping_lists`). */
export async function getShoppingListFromDb(): Promise<ShoppingList> {
  const token = await accountToken();
  return toShoppingList(await backendGetShoppingList(token));
}

/** FR-29: generate ulang dari jadwal, ATAU FR-15: gabung satu resep. */
export async function generateShoppingListDb(input: {
  readonly weekId?: string;
  readonly recipeId?: string;
  readonly schoolId?: string | null;
  readonly groupId?: string | null;
}): Promise<ShoppingList> {
  const token = await accountToken();

  if (input.recipeId !== undefined) {
    const recipeId = Number(input.recipeId);
    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      throw new BackendError("Resep tidak valid.", 400);
    }
    return toShoppingList(await backendGenerateShoppingList(token, { recipe_id: recipeId }));
  }

  return toShoppingList(
    await backendGenerateShoppingList(token, {
      week_id: input.weekId ?? DEFAULT_WEEK_ID,
      school_id: input.schoolId ? Number(input.schoolId) : null,
      group_id: input.groupId ? Number(input.groupId) : null,
    }),
  );
}

/** FR-06: tambah bahan manual ke daftar belanja aktif. */
export async function addManualShoppingItemDb(input: {
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly estimatedPrice: number;
}): Promise<ShoppingList> {
  const name = input.name.trim();
  const unit = input.unit.trim() || "kg";
  if (name.length < 2) throw new BackendError("Nama bahan minimal 2 karakter.", 422);
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    throw new BackendError("Jumlah harus angka lebih dari 0.", 422);
  }
  if (!Number.isFinite(input.estimatedPrice) || input.estimatedPrice < 0) {
    throw new BackendError("Harga tidak boleh negatif.", 422);
  }
  const token = await accountToken();
  return toShoppingList(
    await backendAddManualShoppingItem(token, {
      name,
      quantity: input.quantity,
      unit,
      estimated_price: input.estimatedPrice,
    }),
  );
}

/** FR-16 (centang) & FR-17 (catatan). */
export async function patchShoppingListDb(input: {
  readonly itemId?: string;
  readonly checked?: boolean;
  readonly note?: string;
}): Promise<ShoppingList> {
  const token = await accountToken();

  if (input.note !== undefined) {
    return toShoppingList(await backendPatchShoppingList(token, { note: input.note }));
  }

  const itemId = Number(input.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    throw new BackendError("Bahan tidak valid.", 400);
  }
  return toShoppingList(
    await backendPatchShoppingList(token, { item_id: itemId, checked: input.checked }),
  );
}

/** FR-16: hapus bahan dari daftar belanja. */
export async function deleteShoppingItemDb(itemId: string): Promise<ShoppingList> {
  const id = Number(itemId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new BackendError("Bahan tidak valid.", 400);
  }
  const token = await accountToken();
  return toShoppingList(await backendDeleteShoppingItem(token, id));
}
