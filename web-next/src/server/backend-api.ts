import "server-only";

import { cookies } from "next/headers";

import {
  AuthSessionSchema,
  UserSchema,
  type AuthSession,
  type User,
} from "@/schemas/auth";
import type {
  AllergenQuality,
  AvailabilityMeta,
  QualityMap,
} from "@/schemas/quality";

/**
 * Klien HTTP ke backend FastAPI NutriVillage AI (FR-01).
 * Dipakai Route Handler Next.js sebagai proxy — sehingga cookie, middleware,
 * dan TanStack Query di frontend tetap bekerja tanpa perubahan besar.
 */

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
const API_PREFIX = process.env.API_PREFIX ?? "/api/v1";

export class BackendError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BackendError";
    this.status = status;
  }
}

interface BackendSppgOfficer {
  readonly nip: string;
  readonly sppg_unit: string;
  readonly region: string;
  readonly position: string | null;
  readonly assignment_letter_file_id?: string | null;
  readonly assignment_letter_name?: string | null;
}

interface BackendUser {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly is_active: boolean;
  readonly created_at: string;
  readonly sppg_officer?: BackendSppgOfficer | null;
}

interface BackendAuthSession {
  readonly user: BackendUser;
  readonly token: string;
  readonly csrf_token?: string | null;
}

// 429 ikut diulang: Render berada di belakang Cloudflare, yang membalas 429
// saat ada burst permintaan (mis. admin membuka beberapa halaman sekaligus).
const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);
// Cukup 2 percobaan ulang dengan jeda pendek — retry panjang justru membuat
// navigasi terasa lambat saat backend free tier sedang bangun (cold start).
const FETCH_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 700;
// Vercel memutus fungsi pada 10 detik (Hobby). Semua percobaan berbagi satu
// anggaran waktu agar pengguna menerima pesan jelas, bukan 504 tanpa penjelasan.
const TOTAL_BUDGET_MS = 8_500;
const MIN_ATTEMPT_MS = 1_200;
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
/** Menghormati header Retry-After (detik) bila dikirim Cloudflare/Render. */
function retryAfterMs(response: Response): number | null {
  const raw = response.headers.get("retry-after");
  if (!raw) return null;
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds * 1000, 3_000) : null;
}
/**
 * fetch dengan retry singkat. Backend free tier (Render) bisa "bangun" dari
 * tidur (cold start) yang tampak sebagai error koneksi / 502-504, dan Cloudflare
 * di depannya membalas 429 saat permintaan menumpuk.
 */
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  budgetMs: number = TOTAL_BUDGET_MS,
): Promise<Response> {
  const deadline = Date.now() + budgetMs;
  let lastError: unknown;

  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining < MIN_ATTEMPT_MS) break;

    let response: Response | null = null;
    try {
      response = await fetch(url, {
        ...init,
        signal: init.signal ?? AbortSignal.timeout(remaining),
      });
    } catch (error) {
      lastError = error;
    }

    if (response && !RETRYABLE_STATUS.has(response.status)) return response;
    // 429 dari pembatas laju login/registrasi atau kuota generate adalah pesan
    // yang harus dibaca pengguna sekarang; mengulanginya diam-diam hanya
    // menyembunyikan penyebab dan menambah beban saat server membatasi akses.
    if (response?.status === 429 && (/\/auth\/(login|register)$/.test(url) || /\/recommendations\//.test(url))) return response;
    if (response && attempt === FETCH_ATTEMPTS) return response;

    const wait =
      (response ? retryAfterMs(response) : null) ?? RETRY_BASE_DELAY_MS * attempt;
    if (Date.now() + wait >= deadline) {
      return response ?? Promise.reject(lastError ?? new Error("Batas waktu backend habis"));
    }
    await sleep(wait);
  }

  if (lastError) throw lastError;
  throw new Error("Batas waktu backend habis");
}
/** Klien HTTP dasar ke backend; diekspor untuk proxy yang butuh payload bebas. */
export async function backendFetch<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
  timeoutMs: number = TOTAL_BUDGET_MS,
): Promise<T> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  // Teruskan token CSRF (cookie non-HttpOnly nv_csrf) ke backend untuk request mutasi.
  let csrf = "";
  try {
    csrf = (await cookies()).get("nv_csrf")?.value ?? "";
  } catch {
    csrf = "";
  }
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(csrf ? { "X-CSRF-Token": csrf } : {}),
  };

  let response: Response;
  try {
    response = await fetchWithRetry(
      `${API_BASE_URL}${API_PREFIX}${path}`,
      {
        ...init,
        headers,
        cache: "no-store",
      },
      timeoutMs,
    );
  } catch {
    throw new BackendError(
      "Server backend sedang tidak dapat dihubungi (mungkin baru menyala). " +
        "Tunggu sebentar lalu coba lagi.",
      503,
    );
  }

  if (!response.ok) {
    let message =
      response.status === 429
        ? "Server sedang membatasi permintaan (429). Tunggu beberapa detik lalu coba lagi."
        : `Permintaan ke backend gagal (HTTP ${response.status})`;
    try {
      const body: unknown = await response.json();
      if (typeof body === "object" && body !== null && "detail" in body) {
        const { detail } = body as { detail: unknown };
        if (typeof detail === "string") {
          message = detail;
        } else if (Array.isArray(detail) && detail.length > 0) {
          const first = detail[0] as { msg?: unknown };
          if (typeof first?.msg === "string") message = first.msg;
        }
      }
    } catch {
      // Biarkan pesan default bila body bukan JSON.
    }
    throw new BackendError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/** Memetakan payload backend (snake_case, id numerik) ke model frontend. */
function toUser(payload: BackendUser): User {
  return UserSchema.parse({
    id: String(payload.id),
    name: payload.name,
    email: payload.email,
    role: payload.role,
    createdAt: payload.created_at,
    isActive: payload.is_active,
    sppgOfficer: payload.sppg_officer
      ? {
          nip: payload.sppg_officer.nip,
          sppgUnit: payload.sppg_officer.sppg_unit,
          region: payload.sppg_officer.region,
          position: payload.sppg_officer.position,
        }
      : null,
  });
}

function toSession(payload: BackendAuthSession): AuthSession {
  return AuthSessionSchema.parse({
    user: toUser(payload.user),
    token: payload.token,
    csrf_token: payload.csrf_token ?? null,
  });
}

export interface BackendRegisterInput {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly role: "user" | "petugas_sppg";
  /** Nomor HP opsional untuk pengguna pribadi, wajib untuk petugas SPPG. */
  readonly phone?: string;
}

export async function backendRegister(
  input: BackendRegisterInput,
): Promise<AuthSession> {
  const payload = await backendFetch<BackendAuthSession>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      password: input.password,
      confirm_password: input.password,
      role: input.role,
      phone: input.phone,
    }),
  });
  return toSession(payload);
}

export interface BackendSppgProfileInput {
  readonly nip: string;
  readonly sppgUnit: string;
  readonly region: string;
  readonly position?: string | null;
}

export async function backendSaveSppgProfile(
  token: string,
  input: BackendSppgProfileInput,
): Promise<BackendSppgOfficer> {
  return backendFetch<BackendSppgOfficer>(
    "/account/sppg-profile",
    {
      method: "PUT",
      body: JSON.stringify({
        nip: input.nip,
        sppg_unit: input.sppgUnit,
        region: input.region,
        position: input.position,
      }),
    },
    token,
  );
}

/** Unggah surat tugas SPPG (privat, disimpan di ImageKit oleh backend). */
export async function backendUploadAssignmentLetter(
  token: string,
  file: File,
): Promise<{ success: true; fileId: string }> {
  const body = new FormData();
  body.append("file", file);
  return backendFetch<{ success: true; fileId: string }>(
    "/sppg/upload-assignment",
    { method: "POST", body },
    token,
  );
}

/** Signed URL surat tugas untuk admin (berlaku 1 jam). */
export async function backendViewAssignmentLetter(
  token: string,
  userId: number,
): Promise<{ url: string }> {
  return backendFetch<{ url: string }>(
    `/admin/sppg/${userId}/view-assignment`,
    { method: "GET" },
    token,
  );
}

export async function backendLogin(input: {
  readonly email: string;
  readonly password: string;
}): Promise<AuthSession> {
  const payload = await backendFetch<BackendAuthSession>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: input.email, password: input.password }),
  });
  return toSession(payload);
}

/** Login/daftar dengan Google ID token (diverifikasi ulang oleh backend). */
export async function backendGoogleLogin(idToken: string): Promise<AuthSession> {
  const payload = await backendFetch<BackendAuthSession>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ id_token: idToken }),
  });
  return toSession(payload);
}

/**
 * Cabut sesi di backend saat logout.
 *
 * Tanpa ini, access token yang sudah terlanjur keluar tetap berlaku sampai 8
 * jam setelah pengguna menekan Keluar. `all_devices` menaikkan token_version
 * sehingga token lama ditolak segera dan refresh token ikut dicabut.
 */
export async function backendLogout(token: string): Promise<void> {
  await backendFetch<{ ok: boolean }>(
    "/auth/logout",
    { method: "POST", body: JSON.stringify({ all_devices: true }) },
    token,
  );
}

export async function backendUserCount(token: string): Promise<number> {
  const payload = await backendFetch<{ count: number }>(
    "/users/count",
    { method: "GET" },
    token,
  );
  return payload.count;
}

/** Profil sesi terkini (termasuk `sppgOfficer`) — JWT tidak memuat data itu. */
export async function backendGetCurrentUser(token: string): Promise<User> {
  const payload = await backendFetch<BackendUser>("/auth/me", { method: "GET" }, token);
  return toUser(payload);
}

/* ------------------------------------------------------------------ */
/* FR-11: Sekolah & kelompok penerima manfaat                          */
/* ------------------------------------------------------------------ */

export interface BackendBeneficiaryGroup {
  readonly id: number;
  readonly school_id: number;
  readonly level: string;
  readonly label: string | null;
  readonly student_count: number;
  readonly budget_per_portion: number | null;
}

export interface BackendSchool {
  readonly id: number;
  readonly sppg_officer_id: number;
  readonly name: string;
  readonly npsn: string | null;
  readonly address: string | null;
  readonly region: string;
  readonly is_active: boolean;
  readonly include_saturday?: boolean;
  readonly groups: BackendBeneficiaryGroup[];
  readonly officer_name?: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface BackendSchoolInput {
  readonly name: string;
  readonly npsn?: string;
  readonly address?: string;
  readonly region: string;
  readonly is_active?: boolean;
  readonly include_saturday?: boolean;
}

export interface BackendGroupInput {
  readonly level: string;
  readonly label?: string | null;
  readonly student_count: number;
  readonly budget_per_portion?: number | null;
}

export async function backendListSchools(token: string): Promise<BackendSchool[]> {
  return backendFetch<BackendSchool[]>("/schools", { method: "GET" }, token);
}

export async function backendCreateSchool(
  token: string,
  input: BackendSchoolInput,
): Promise<BackendSchool> {
  return backendFetch<BackendSchool>(
    "/schools",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendUpdateSchool(
  token: string,
  schoolId: number,
  input: Partial<BackendSchoolInput>,
): Promise<BackendSchool> {
  return backendFetch<BackendSchool>(
    `/schools/${schoolId}`,
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

export async function backendDeleteSchool(token: string, schoolId: number): Promise<void> {
  await backendFetch<undefined>(`/schools/${schoolId}`, { method: "DELETE" }, token);
}

export async function backendCreateGroup(
  token: string,
  schoolId: number,
  input: BackendGroupInput,
): Promise<BackendBeneficiaryGroup> {
  return backendFetch<BackendBeneficiaryGroup>(
    `/schools/${schoolId}/groups`,
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendUpdateGroup(
  token: string,
  schoolId: number,
  groupId: number,
  input: Partial<BackendGroupInput>,
): Promise<BackendBeneficiaryGroup> {
  return backendFetch<BackendBeneficiaryGroup>(
    `/schools/${schoolId}/groups/${groupId}`,
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

export async function backendDeleteGroup(
  token: string,
  schoolId: number,
  groupId: number,
): Promise<void> {
  await backendFetch<undefined>(
    `/schools/${schoolId}/groups/${groupId}`,
    { method: "DELETE" },
    token,
  );
}

export interface BackendBudgetPolicy {
  readonly id: number;
  readonly scope: string;
  readonly label: string;
  readonly amount_per_portion: number | null;
  readonly source: string | null;
  readonly verified: boolean;
  readonly effective_date: string | null;
}

export async function backendListBudgetPolicies(
  token: string,
): Promise<BackendBudgetPolicy[]> {
  return backendFetch<BackendBudgetPolicy[]>("/budget-policies", { method: "GET" }, token);
}

export interface BackendBudgetPolicyUpdate {
  readonly amount_per_portion?: number | null;
  readonly source?: string | null;
  readonly verified?: boolean;
}

export async function backendUpdateBudgetPolicy(
  token: string,
  id: number,
  input: BackendBudgetPolicyUpdate,
): Promise<BackendBudgetPolicy> {
  return backendFetch<BackendBudgetPolicy>(
    `/budget-policies/${id}`,
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Impor dataset CSV (FR-30)                                          */
/* ------------------------------------------------------------------ */

export interface BackendImportReport {
  readonly jumlah_error?: number;
  readonly [key: string]: unknown;
}

export async function backendImportDataset(
  token: string,
  form: FormData,
): Promise<BackendImportReport> {
  return backendFetch<BackendImportReport>("/admin/import", { method: "POST", body: form }, token);
}

/* ------------------------------------------------------------------ */
/* Manajemen pengguna (admin)                                          */
/* ------------------------------------------------------------------ */

export interface BackendAdminUser {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly is_active: boolean;
  readonly created_at: string;
  readonly sppg_officer?: BackendSppgOfficer | null;
  readonly schools_count: number;
}

export interface BackendUserCreateInput {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly role: string;
  readonly is_active: boolean;
  readonly nip?: string;
  readonly sppg_unit?: string;
  readonly region?: string;
  readonly position?: string;
}

export interface BackendUserUpdateInput {
  readonly name?: string;
  readonly role?: string;
  readonly is_active?: boolean;
  readonly nip?: string;
  readonly sppg_unit?: string;
  readonly region?: string;
  readonly position?: string;
}

export async function backendListUsers(token: string): Promise<BackendAdminUser[]> {
  return backendFetch<BackendAdminUser[]>("/users", { method: "GET" }, token);
}

export async function backendCreateUser(
  token: string,
  input: BackendUserCreateInput,
): Promise<BackendAdminUser> {
  return backendFetch<BackendAdminUser>(
    "/users",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendUpdateUser(
  token: string,
  userId: number,
  input: BackendUserUpdateInput,
): Promise<BackendAdminUser> {
  return backendFetch<BackendAdminUser>(
    `/users/${userId}`,
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Data master admin (bahan, nutrisi, menu, musim, komoditas lokal)    */
/* ------------------------------------------------------------------ */

export type AdminMasterResource =
  | "ingredients"
  | "nutrition"
  | "recipes"
  | "seasons"
  | "local"
  | "regions"
  | "prices"
  | "food-safety"
  | "articles"
  | "market-vendors"
  | "market-menus"
  | "market-observations";

export async function backendAdminList(
  token: string,
  resource: AdminMasterResource,
): Promise<unknown[]> {
  return backendFetch<unknown[]>(`/admin/${resource}`, { method: "GET" }, token);
}

export async function backendAdminCreate(
  token: string,
  resource: AdminMasterResource,
  body: unknown,
): Promise<unknown> {
  return backendFetch<unknown>(
    `/admin/${resource}`,
    { method: "POST", body: JSON.stringify(body) },
    token,
  );
}

export async function backendAdminUpdate(
  token: string,
  resource: AdminMasterResource,
  id: number | string,
  body: unknown,
): Promise<unknown> {
  return backendFetch<unknown>(
    `/admin/${resource}/${id}`,
    { method: "PATCH", body: JSON.stringify(body) },
    token,
  );
}

export async function backendAdminReplace(
  token: string,
  resource: AdminMasterResource,
  id: number | string,
  body: unknown,
): Promise<unknown> {
  return backendFetch<unknown>(
    `/admin/${resource}/${id}`,
    { method: "PUT", body: JSON.stringify(body) },
    token,
  );
}

export async function backendAdminDelete(
  token: string,
  resource: AdminMasterResource,
  id: number | string,
): Promise<void> {
  await backendFetch<undefined>(`/admin/${resource}/${id}`, { method: "DELETE" }, token);
}

/* ------------------------------------------------------------------ */
/* Profil keluarga (FR-02)                                             */
/* ------------------------------------------------------------------ */

export interface BackendFamilyMember {
  readonly id: number;
  readonly name: string | null;
  readonly age: number;
  readonly age_group: string | null;
  readonly gender: string | null;
  readonly weight_kg: number;
  readonly height_cm: number | null;
  readonly activity_level: string;
  readonly allergies: string[];
}

export interface BackendFamilyProfile {
  readonly user_id: number;
  readonly daily_budget: number;
  readonly region: string;
  readonly preferences: string[];
  readonly avoided_ingredients: string[];
  readonly meals_per_day: number;
  readonly include_susu: boolean;
  readonly onboarded: boolean;
  readonly family_count: number;
  readonly members: BackendFamilyMember[];
  readonly updated_at: string;
}

export interface BackendFamilyProfileInput {
  readonly daily_budget: number;
  readonly region: string;
  readonly preferences: string[];
  readonly avoided_ingredients: string[];
  readonly meals_per_day: number;
  readonly include_susu: boolean;
  readonly onboarded: boolean;
  readonly members: Array<{
    readonly name: string | null;
    readonly age: number;
    readonly age_group: string;
    readonly gender: string | null;
    readonly weight_kg: number;
    readonly height_cm: number | null;
    readonly activity_level: string;
    readonly allergies: string[];
  }>;
}

export async function backendGetProfile(
  token: string,
): Promise<BackendFamilyProfile | null> {
  return backendFetch<BackendFamilyProfile | null>("/profile", { method: "GET" }, token);
}

export interface BackendPlanTargets {
  readonly daily_energy: number;
  readonly daily_protein: number;
  readonly daily_budget: number;
}

/** Target gizi harian dari profil tersimpan (null bila profil belum lengkap). */
export async function backendGetPlanTargets(
  token: string,
): Promise<BackendPlanTargets | null> {
  return backendFetch<BackendPlanTargets | null>(
    "/profile/targets",
    { method: "GET" },
    token,
  );
}

export async function backendSaveProfile(
  token: string,
  input: BackendFamilyProfileInput,
): Promise<BackendFamilyProfile> {
  return backendFetch<BackendFamilyProfile>(
    "/profile",
    { method: "PUT", body: JSON.stringify(input) },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Katalog resep publik (FR-10)                                        */
/* ------------------------------------------------------------------ */

export interface BackendRecipeIngredient {
  readonly id: number;
  readonly ingredient_id: number | null;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly estimated_price: number;
  readonly is_pantry: boolean;
  readonly note?: string | null;
}

export interface BackendRecipeNutrition {
  readonly calories: number | null;
  readonly protein: number | null;
  readonly carbohydrates: number | null;
  readonly fat: number | null;
  readonly fiber: number | null;
}

export interface BackendRecipeCostIngredient {
  readonly ingredient_id: number | null;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly quantity_per_portion: number | null;
  readonly bdd_percent: number | null;
  readonly price_id: number | null;
  readonly price_usable: boolean;
  readonly price_status: string | null;
  readonly verification_status: string | null;
  readonly price_value: number | null;
  readonly price_unit: string | null;
  readonly price_original_value: number | null;
  readonly price_original_unit: string | null;
  readonly price_source_name: string | null;
  readonly price_source: string | null;
  readonly price_source_url: string | null;
  readonly price_source_date: string | null;
  readonly price_location: string | null;
  readonly price_eligibility: string | null;
  readonly conversion: string | null;
  readonly bdd_applied: boolean;
  readonly billed_amount: number | null;
  readonly billed_unit: string | null;
  readonly cost_per_portion: number | null;
  readonly cost_total_recipe: number | null;
  readonly cost_status: string;
  readonly reason: string | null;
  readonly oil_retention_note: string | null;
}

export interface BackendRecipeCostTransparency {
  readonly currency: string;
  readonly per: string;
  readonly servings: number;
  readonly complete: boolean;
  readonly status: string;
  readonly status_label: string;
  readonly computed_total_per_portion: number | null;
  readonly computed_total_per_portion_rounded: number | null;
  readonly valid_count: number;
  readonly invalid_count: number;
  readonly total_ingredients: number;
  readonly missing_ingredients: string[];
  readonly price_reference_dates: string[];
  readonly price_reference_date_latest: string | null;
  readonly existing_recipe_estimated_cost: number | null;
  readonly matches_existing_estimate: boolean | null;
  readonly oil_retention_note: string | null;
  readonly disclaimer: string;
  readonly ingredients: BackendRecipeCostIngredient[];
}

export interface BackendWarungPrice {
  readonly id: number;
  readonly vendor_id: number;
  readonly vendor_name: string;
  readonly vendor_type: string;
  readonly kabupaten_kota: string | null;
  readonly location: string | null;
  readonly vendor_menu_name: string;
  readonly standardized_menu_name: string | null;
  readonly menu_category: string;
  readonly menu_form: string;
  readonly serving_description: string | null;
  readonly observed_price_idr: number;
  readonly original_unit: string;
  readonly normalized_price: number | null;
  readonly normalized_unit: string | null;
  readonly source_name: string;
  readonly source_url: string | null;
  readonly source_type: string;
  readonly source_date: string | null;
  readonly collected_at: string | null;
  readonly verification_status: string;
  readonly effective_status: string | null;
  readonly expires_at: string | null;
  readonly notes: string | null;
}

export interface BackendRecipe {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  readonly description: string | null;
  readonly servings: number;
  readonly cooking_time_min: number;
  readonly steps: string[];
  readonly tags: string[];
  readonly image_url: string | null;
  readonly image_file_id: string | null;
  readonly image_key: string | null;
  readonly image_alt: string | null;
  readonly food_safety: Array<{ readonly id: number; readonly topic: string; readonly verification: string }>;
  readonly is_local: boolean;
  readonly in_season: boolean;
  readonly is_vegetarian: boolean;
  readonly estimated_cost: number;
  readonly price_updated_at: string | null;
  readonly nutrition: BackendRecipeNutrition | null;
  readonly ingredients: BackendRecipeIngredient[];
  readonly nutrition_quality?: QualityMap;
  readonly allergen_quality?: AllergenQuality;
  readonly availability_meta?: AvailabilityMeta;
  readonly source_meta?: Record<string, unknown>;
  readonly ingredient_quality?: ReadonlyArray<Record<string, unknown>>;
  readonly eligibility_resep?: string | null;
  readonly eligibility_reason?: string | null;
  readonly status_kualitas_resep_final?: string | null;
  readonly direct_serving_category?: string | null;
  readonly basis_porsi_status?: string | null;
  readonly yield_status?: string | null;
  readonly cost_transparency?: BackendRecipeCostTransparency | null;
  readonly warung_prices?: BackendWarungPrice[];
}

export async function backendListPublicMarketPrices(): Promise<BackendWarungPrice[]> {
  return backendFetch<BackendWarungPrice[]>("/market-prices", { method: "GET" });
}

export interface BackendPriceHistory {
  readonly id: number;
  readonly price_id: number | null;
  readonly ingredient_id: number;
  readonly price: number;
  readonly unit: string;
  readonly recorded_date: string;
  readonly source: string;
  readonly source_type: string;
  readonly status: string;
  readonly action: string;
  readonly changed_by: number | null;
  readonly changed_at: string;
}

export async function backendPriceHistory(
  token: string,
  priceId: number,
): Promise<BackendPriceHistory[]> {
  return backendFetch<BackendPriceHistory[]>(
    `/admin/prices/${priceId}/history`,
    { method: "GET" },
    token,
  );
}

export async function backendEditScrapedPrice(
  token: string,
  id: number,
  input: {
    readonly harga?: number;
    readonly satuan?: string;
    readonly ingredient_id?: number | null;
    readonly note?: string | null;
  },
): Promise<BackendScrapedPrice> {
  return backendFetch<BackendScrapedPrice>(
    `/admin/scraped-prices/${id}`,
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

export async function backendListRecipes(): Promise<BackendRecipe[]> {
  return backendFetch<BackendRecipe[]>("/recipes", { method: "GET" });
}

export async function backendGetRecipe(id: number | string): Promise<BackendRecipe> {
  return backendFetch<BackendRecipe>(`/recipes/${id}`, { method: "GET" });
}

/* ------------------------------------------------------------------ */
/* Riwayat & favorit (FR-04)                                           */
/* ------------------------------------------------------------------ */

export interface BackendHistoryEntry {
  readonly id: number;
  readonly kind: string;
  readonly note: string;
  readonly saved_at: string;
  readonly favorite: boolean;
  readonly recipe: BackendRecipe | null;
}

export async function backendListHistory(
  token: string,
  filter: string,
): Promise<BackendHistoryEntry[]> {
  return backendFetch<BackendHistoryEntry[]>(
    `/history?filter=${encodeURIComponent(filter)}`,
    { method: "GET" },
    token,
  );
}

export async function backendSaveHistory(
  token: string,
  input: { readonly recipe_id: number; readonly kind: string; readonly note: string },
): Promise<BackendHistoryEntry> {
  return backendFetch<BackendHistoryEntry>(
    "/history",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendDeleteHistory(token: string, id: number | string): Promise<void> {
  await backendFetch<undefined>(`/history/${id}`, { method: "DELETE" }, token);
}

export async function backendGetHistoryByRecipe(
  token: string, recipeId: string,
): Promise<BackendHistoryEntry | null> {
  try {
    return await backendFetch<BackendHistoryEntry | null>(
      `/history/by-recipe/${recipeId}`,
      { method: "GET" },
      token,
    );
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
}

export async function backendSetHistoryFavorite(
  token: string,
  id: number | string,
  favorite: boolean,
): Promise<BackendHistoryEntry> {
  return backendFetch<BackendHistoryEntry>(
    `/history/${id}`,
    { method: "PATCH", body: JSON.stringify({ favorite }) },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Harga pangan, scraper & statistik admin                             */
/* ------------------------------------------------------------------ */

export interface BackendPrice {
  readonly id: number;
  readonly ingredient_id: number;
  readonly ingredient_name: string;
  readonly region_id: number | null;
  readonly price: number;
  readonly unit: string;
  readonly recorded_date: string;
  readonly source_type: string;
  readonly source: string;
  readonly status: string;
  readonly created_at: string;
}

export async function backendListPrices(token: string): Promise<BackendPrice[]> {
  return backendFetch<BackendPrice[]>("/admin/prices", { method: "GET" }, token);
}

export async function backendVerifyPrice(
  token: string,
  priceId: number,
  status: string,
  note?: string,
): Promise<BackendPrice> {
  return backendFetch<BackendPrice>(
    `/admin/prices/${priceId}/verify`,
    { method: "POST", body: JSON.stringify({ status, note: note ?? null }) },
    token,
  );
}

export interface BackendScraperRun {
  readonly id: number;
  readonly source: string;
  readonly scheduled_at: string | null;
  readonly started_at: string | null;
  readonly finished_at: string | null;
  readonly status: string;
  readonly items_count: number;
  readonly error_message: string | null;
}

export async function backendListScraperRuns(token: string): Promise<BackendScraperRun[]> {
  return backendFetch<BackendScraperRun[]>("/admin/scraper-runs", { method: "GET" }, token);
}

export interface BackendScrapedPrice {
  readonly id: number;
  readonly tanggal: string;
  readonly wilayah: string;
  readonly komoditas: string;
  readonly satuan: string;
  readonly harga: number;
  readonly source: string;
  readonly source_url: string | null;
  readonly status: "pending" | "approved" | "rejected";
  readonly ingredient_id: number | null;
  readonly ingredient_name: string | null;
  readonly verified_by: number | null;
  readonly verified_by_name: string | null;
  readonly verified_at: string | null;
  readonly verification_note: string | null;
  readonly price_id: number | null;
  readonly engine_unit: string | null;
  readonly used_for_engine: boolean;
  readonly source_name?: string | null;
  readonly source_type?: string | null;
  readonly source_date?: string | null;
  readonly collected_at?: string | null;
  readonly original_price?: number | null;
  readonly original_unit?: string | null;
  readonly normalized_price?: number | null;
  readonly normalized_unit?: string | null;
  readonly location?: string | null;
  readonly verification_status?: string | null;
  readonly expires_at?: string | null;
  readonly normalization_note?: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface BackendEngineIngredient {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly unit: string;
}

export interface BackendScrapedPriceList {
  readonly items: BackendScrapedPrice[];
  readonly last_updated: string | null;
  readonly schedule_time: string;
  readonly schedule_timezone: string;
  readonly regions: string[];
  readonly ingredients: BackendEngineIngredient[];
}

export interface BackendScrapedPriceVerify {
  readonly item: BackendScrapedPrice;
  readonly used_for_engine: boolean;
  readonly price_id: number | null;
  readonly menus_recalculated: number;
  readonly message: string;
}

export async function backendVerifyScrapedPrice(
  token: string,
  id: number,
  input: {
    readonly status: "approved" | "rejected";
    readonly ingredient_id?: number | null;
    readonly note?: string | null;
  },
): Promise<BackendScrapedPriceVerify> {
  return backendFetch<BackendScrapedPriceVerify>(
    `/admin/scraped-prices/${id}/verify`,
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export interface BackendScrapeRefresh {
  readonly run_id: number;
  readonly status: string;
  readonly tanggal: string;
  readonly items_count: number;
  readonly inserted: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly per_region: Record<string, number>;
  readonly errors: string[];
  readonly started_at: string | null;
  readonly finished_at: string | null;
  readonly last_updated: string | null;
}

export async function backendListScrapedPrices(
  token: string,
): Promise<BackendScrapedPriceList> {
  return backendFetch<BackendScrapedPriceList>("/admin/scraped-prices", { method: "GET" }, token);
}

export async function backendRefreshScrapedPrices(token: string): Promise<BackendScrapeRefresh> {
  // Retry jaringan bisa memakan puluhan detik; jangan dipotong anggaran 8,5 detik.
  return backendFetch<BackendScrapeRefresh>(
    "/admin/scraped-prices/refresh",
    { method: "POST" },
    token,
    60_000,
  );
}

export interface BackendAdminStats {
  readonly ingredients: number;
  readonly recipes: number;
  readonly pending_prices: number;
  readonly approved_prices: number;
  readonly users: number;
  readonly scraper_failures: number;
}

export async function backendAdminStats(token: string): Promise<BackendAdminStats> {
  return backendFetch<BackendAdminStats>("/admin/stats", { method: "GET" }, token);
}

/* ------------------------------------------------------------------ */
/* Keamanan pangan & artikel & notifikasi                              */
/* ------------------------------------------------------------------ */

export interface BackendFoodSafety {
  readonly id: number;
  readonly code: string | null;
  readonly topic: string;
  readonly risk_type: string;
  readonly hazard: string;
  readonly handling: string;
  readonly source: string;
  readonly verification: string;
}

/** Publik: hanya entri yang sudah diverifikasi admin. */
export async function backendListVerifiedFoodSafety(): Promise<BackendFoodSafety[]> {
  return backendFetch<BackendFoodSafety[]>("/food-safety", { method: "GET" });
}

export interface BackendArticle {
  readonly id: number;
  readonly code: string | null;
  readonly title: string;
  readonly excerpt: string;
  readonly category: string;
  readonly read_minutes: number;
  readonly body: string[];
  readonly created_at: string;
}

export async function backendListArticles(): Promise<BackendArticle[]> {
  return backendFetch<BackendArticle[]>("/articles", { method: "GET" });
}

export async function backendGetArticle(
  id: number | string,
): Promise<BackendArticle | null> {
  try {
    return await backendFetch<BackendArticle>(`/articles/${id}`, { method: "GET" });
  } catch (error) {
    // 404 = artikel tidak ada; biarkan pemanggil memanggil notFound().
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
}

export interface BackendNotification {
  readonly id: number;
  readonly user_id: number | null;
  readonly title: string;
  readonly message: string;
  readonly kind: string;
  readonly read: boolean;
  readonly created_at: string;
}

/**
 * Daftar notifikasi. Token bersifat opsional: tanpa sesi backend tetap
 * menerima notifikasi global.
 */
export async function backendListNotifications(
  token?: string,
): Promise<BackendNotification[]> {
  return backendFetch<BackendNotification[]>(
    "/notifications",
    { method: "GET" },
    token || undefined,
  );
}

/* ------------------------------------------------------------------ */
/* Akun halaman Profil (FR-02)                                         */
/* ------------------------------------------------------------------ */

export interface BackendAccount {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly role: string;
  readonly created_at: string;
  readonly notifications_enabled: boolean;
}

export async function backendGetAccount(token: string): Promise<BackendAccount> {
  return backendFetch<BackendAccount>("/account", { method: "GET" }, token);
}

export interface BackendAccountInput {
  readonly name?: string;
  readonly phone?: string | null;
  readonly notifications_enabled?: boolean;
}

export async function backendUpdateAccount(
  token: string,
  input: BackendAccountInput,
): Promise<BackendAccount> {
  return backendFetch<BackendAccount>(
    "/account",
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

export async function backendChangePassword(
  token: string,
  input: {
    readonly current_password: string;
    readonly new_password: string;
    readonly confirm_password: string;
  },
): Promise<void> {
  await backendFetch<undefined>(
    "/account/password",
    { method: "PUT", body: JSON.stringify(input) },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Meal planner & daftar belanja (FR-15 s.d. FR-17, FR-26 s.d. FR-29) */
/* ------------------------------------------------------------------ */

export interface BackendMealPlanEntry {
  readonly id: number;
  readonly week_id: string;
  readonly day: string;
  readonly slot: string;
  readonly note: string;
  readonly recipe: BackendRecipe | null;
  readonly school_id?: number | null;
  readonly group_id?: number | null;
  readonly mbg_slot?: string | null;
}

/** Cakupan paket MBG SPPG: satu sekolah + satu kelompok penerima. */
export interface MealPlanScope {
  readonly schoolId?: string | null;
  readonly groupId?: string | null;
  /** Semua paket MBG milik pengguna, tanpa jadwal keluarga. */
  readonly sppgAll?: boolean;
}

function scopeQuery(scope?: MealPlanScope): string {
  if (scope?.sppgAll) return "&scope=sppg";
  if (!scope?.schoolId) return "";
  const group = scope.groupId ? `&group_id=${scope.groupId}` : "";
  return `&school_id=${scope.schoolId}${group}`;
}

export async function backendListMealPlans(
  token: string,
  weekId: string,
  scope?: MealPlanScope,
): Promise<BackendMealPlanEntry[]> {
  return backendFetch<BackendMealPlanEntry[]>(
    `/meal-plans?week_id=${encodeURIComponent(weekId)}${scopeQuery(scope)}`,
    { method: "GET" },
    token,
  );
}

export async function backendAssignMealPlan(
  token: string,
  input: {
    readonly week_id: string;
    readonly day: string;
    readonly slot: string;
    readonly recipe_id: number;
    readonly note: string;
    readonly school_id?: number | null;
    readonly group_id?: number | null;
    readonly mbg_slot?: string | null;
    readonly append?: boolean;
    readonly replace_entry_id?: number | null;
  },
): Promise<BackendMealPlanEntry> {
  return backendFetch<BackendMealPlanEntry>(
    "/meal-plans",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export interface BackendGeneratedMealItem {
  readonly recipe_id: number;
  readonly slot: string;
  readonly component: string | null;
}

export interface BackendGeneratedMealDay {
  readonly day: string;
  readonly items: BackendGeneratedMealItem[];
  readonly cost_per_day: number;
  readonly cost_per_portion: number | null;
}

export interface BackendWeeklyMealPlan {
  readonly status: "ok" | "infeasible";
  readonly week_id: string;
  readonly scope: "keluarga" | "sppg";
  readonly goal: string | null;
  readonly days: BackendGeneratedMealDay[];
  readonly warnings: string[];
  readonly reason: string | null;
  readonly suggestion: string | null;
  readonly minimum_budget: number | null;
  readonly total_cost: number;
  readonly daily_budget: number | null;
  readonly budget_per_portion: number | null;
}

export interface BackendGenerateMealPlanInput {
  readonly week_id: string;
  readonly scope: "keluarga" | "sppg";
  readonly goal?: string;
  readonly school_id?: number | null;
  readonly group_id?: number | null;
  readonly budget_per_portion?: number | null;
  readonly mode?: "replace" | "fill_empty";
}

export async function backendGenerateMealPlan(
  token: string,
  input: BackendGenerateMealPlanInput,
): Promise<BackendWeeklyMealPlan> {
  return backendFetch<BackendWeeklyMealPlan>(
    "/meal-plans/generate",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendApplyMealPlan(
  token: string,
  input: BackendGenerateMealPlanInput,
): Promise<{ readonly saved: number }> {
  return backendFetch<{ readonly saved: number }>(
    "/meal-plans/apply",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendCopyMealPlanDay(
  token: string,
  input: {
    readonly week_id: string;
    readonly from_day: string;
    readonly to_day: string;
    readonly school_id?: number | null;
    readonly group_id?: number | null;
  },
): Promise<BackendMealPlanEntry[]> {
  return backendFetch<BackendMealPlanEntry[]>(
    "/meal-plans/copy",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendRemoveMealPlan(
  token: string,
  entryId: number | string,
): Promise<{ readonly entry_id: number }> {
  return backendFetch<{ entry_id: number }>(
    `/meal-plans?entry_id=${encodeURIComponent(String(entryId))}`,
    { method: "DELETE" },
    token,
  );
}

export interface BackendShoppingItem {
  readonly id: number;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly estimated_price: number;
  readonly price_available?: boolean;
  readonly checked: boolean;
}

export interface BackendShoppingList {
  readonly id: number;
  readonly title: string;
  readonly note: string | null;
  readonly total_estimated_cost: number;
  readonly total_checked_cost?: number;
  readonly total_remaining_cost?: number;
  readonly unpriced_count?: number;
  readonly generated_at: string;
  readonly items: readonly BackendShoppingItem[];
}

export async function backendGetShoppingList(token: string): Promise<BackendShoppingList> {
  return backendFetch<BackendShoppingList>("/shopping-list", { method: "GET" }, token);
}

export async function backendGenerateShoppingList(
  token: string,
  input: {
    readonly week_id?: string;
    readonly recipe_id?: number;
    readonly school_id?: number | null;
    readonly group_id?: number | null;
  },
): Promise<BackendShoppingList> {
  return backendFetch<BackendShoppingList>(
    "/shopping-list",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendAddManualShoppingItem(
  token: string,
  input: {
    readonly name: string;
    readonly quantity: number;
    readonly unit: string;
    readonly estimated_price: number;
  },
): Promise<BackendShoppingList> {
  return backendFetch<BackendShoppingList>(
    "/shopping-list/item",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

export async function backendPatchShoppingList(
  token: string,
  input: { readonly item_id?: number; readonly checked?: boolean; readonly note?: string },
): Promise<BackendShoppingList> {
  return backendFetch<BackendShoppingList>(
    "/shopping-list",
    { method: "PATCH", body: JSON.stringify(input) },
    token,
  );
}

export async function backendDeleteShoppingItem(
  token: string,
  itemId: number | string,
): Promise<BackendShoppingList> {
  return backendFetch<BackendShoppingList>(
    `/shopping-list?item_id=${encodeURIComponent(String(itemId))}`,
    { method: "DELETE" },
    token,
  );
}

/* ------------------------------------------------------------------ */
/* Mesin rekomendasi paket makan (FR-07 s.d. FR-11)                    */
/* ------------------------------------------------------------------ */

export interface BackendFamilyMemberInput {
  readonly name: string;
  readonly age: number;
  readonly gender: "laki-laki" | "perempuan";
  readonly weight_kg: number;
  readonly height_cm: number;
  readonly activity_level?: "rendah" | "sedang" | "tinggi";
  readonly allergies: string[];
}

export interface BackendFamilyInput {
  readonly daily_budget: number;
  readonly region: string;
  readonly meals_per_day: number;
  /** FR-05 revisi: slot waktu makan pilihan pengguna (opsional). */
  readonly meal_slots?: string[];
  readonly include_susu: boolean;
  readonly goal?: string;
  readonly preferences: string[];
  readonly avoided_ingredients: string[];
  readonly members: BackendFamilyMemberInput[];
}

export interface BackendMealItem {
  readonly slot: string;
  readonly recipe_id: number;
  readonly kode: string;
  readonly nama_menu: string;
  readonly menutup: string[];
  readonly biaya: number;
  readonly kalori: number;
  readonly protein: number;
  readonly kalsium_mg: number;
  readonly besi_mg: number;
  readonly vitamin_a_mcg: number;
  readonly vitamin_c_mg: number;
  readonly gula_g: number;
  readonly natrium_mg: number;
  readonly alergen: string[];
  readonly score_nutrition: number;
  readonly score_budget: number;
  readonly score_seasonal: number;
  readonly score_local: number;
  readonly score_total: number;
  readonly gizi_meta?: QualityMap;
  readonly alergen_meta?: AllergenQuality;
  readonly ketersediaan_meta?: AvailabilityMeta;
  readonly sumber_meta?: Record<string, unknown>;
  readonly komposisi_meta?: Array<Record<string, unknown>>;
}

export interface BackendMealSummary {
  readonly jumlah_komponen: number;
  readonly total_biaya: number;
  readonly sisa_anggaran: number;
  readonly pemakaian_anggaran: number;
  readonly total_kcal: number | null;
  readonly total_protein: number | null;
  readonly pct_kcal: number | null;
  readonly pct_protein: number | null;
  readonly gula_g: number;
  readonly natrium_mg: number;
  readonly gula_pct_energi: number | null;
  readonly patuh_anggaran: boolean;
  readonly patuh_ggl: boolean;
  readonly gizi_meta?: QualityMap;
  readonly ketersediaan_meta?: AvailabilityMeta;
}

export interface BackendMemberTarget {
  readonly nama: string;
  readonly umur: number;
  readonly gender: string;
  readonly bb: number;
  readonly tb: number;
  readonly bmi: number;
  readonly status_gizi: string;
  readonly energi: number;
  readonly energi_akg: number;
  readonly protein: number;
  readonly dasar: string;
  readonly kelompok_akg?: string | null;
  readonly aktivitas?: string | null;
  readonly faktor_porsi?: number | null;
  readonly alergi?: string[];
  readonly z_bb_u?: number | null;
  readonly z_tb_u?: number | null;
  readonly z_imt_u?: number | null;
}

export type BackendCandidateStatus =
  | "terpilih"
  | "tidak_ada_kandidat"
  | "tidak_ada_kandidat_terjangkau";
export type BackendBudgetStatus =
  | "dalam_anggaran"
  | "melebihi_anggaran"
  | "tidak_dievaluasi";
export type BackendEnergyStatus =
  | "terpenuhi"
  | "tidak_terpenuhi"
  | "data_tidak_lengkap"
  | "tidak_dievaluasi";
export type BackendNutritionStatus =
  | "lengkap"
  | "sebagian"
  | "tidak_tersedia";

export interface BackendFieldAlokasiSesi {
  readonly share_energi?: number | null;
  readonly share_anggaran?: number | null;
  readonly target_energi_kcal?: number | null;
  readonly aktual_energi_kcal?: number | null;
  readonly shortfall_energi_kcal?: number | null;
  readonly budget_target_slot?: number | null;
  readonly actual_cost_slot?: number | null;
  readonly remaining_budget_slot?: number | null;
  readonly status_kandidat_slot?: BackendCandidateStatus | null;
  readonly status_anggaran_slot?: BackendBudgetStatus | null;
  readonly status_energi_slot?: BackendEnergyStatus | null;
}

export interface BackendWaktuMakan extends BackendFieldAlokasiSesi {
  readonly jenis_sesi?: "utama" | "selingan" | null;
  readonly waktu: string;
  readonly slot: string;
  readonly anggaran_per_porsi: number;
  readonly paket: BackendMealItem[];
  readonly ringkas: BackendMealSummary | null;
}

export interface BackendSelinganItem extends BackendFieldAlokasiSesi {
  readonly waktu?: string | null;
  readonly recipe_id?: number | null;
  readonly nama_menu?: string | null;
  readonly slot?: "selingan_pagi" | "selingan_sore" | null;
  readonly biaya?: number | null;
  readonly kalori?: number | null;
  readonly protein?: number | null;
  readonly jenis_sesi?: "selingan" | null;
}

export interface BackendNutritionSummary {
  readonly aktual_energi_kcal?: number | null;
  readonly aktual_protein_g?: number | null;
  readonly aktual_karbohidrat_g?: number | null;
  readonly aktual_lemak_g?: number | null;
  readonly aktual_serat_g?: number | null;
  readonly target_energi_harian_kcal?: number | null;
  readonly target_protein_harian_g?: number | null;
  readonly persen_energi?: number | null;
  readonly persen_protein?: number | null;
  readonly status_energi?: BackendNutritionStatus | null;
  readonly status_protein?: BackendNutritionStatus | null;
  readonly status_karbohidrat?: BackendNutritionStatus | null;
  readonly status_lemak?: BackendNutritionStatus | null;
  readonly status_serat?: BackendNutritionStatus | null;
  readonly kualitas_gizi?: QualityMap;
}

export interface BackendDaftarBelanjaBaris {
  readonly ingredient_id?: number | null;
  readonly nama_bahan: string;
  readonly kategori?: string | null;
  readonly gram: number;
  readonly kg: number;
  readonly biaya: number;
}

export interface BackendRecommendationShopping {
  readonly label: string;
  readonly faktor_porsi: number;
  readonly baris: ReadonlyArray<BackendDaftarBelanjaBaris>;
  readonly total_biaya: number;
  readonly peringatan: string[];
}

export interface BackendMealPlan {
  readonly status: "ok" | "infeasible";
  readonly slot_wajib: string[];
  readonly anggaran_per_porsi: number;
  readonly anggaran_harian: number;
  readonly total_biaya_harian: number;
  readonly patuh_anggaran: boolean;
  readonly target: {
    readonly energi_harian: number;
    readonly protein_harian: number;
    readonly porsi_dewasa_per_makan: number;
    readonly energi_per_porsi: number;
    readonly protein_per_porsi: number;
    readonly andil_waktu_makan: number[];
    readonly anggota: BackendMemberTarget[];
  };
  readonly waktu_makan: ReadonlyArray<BackendWaktuMakan>;
  readonly selingan: ReadonlyArray<BackendSelinganItem>;
  readonly peringatan: string[];
  readonly penyesuaian: string[];
  readonly variasi: number;
  // B5 (infeasible yang informatif): alasan, saran, minimum dibutuhkan, dan
  // slot yang ditinggalkan dikirim ke UI supaya pengguna tahu apa yang harus
  // dilakukan, bukan sekadar "belum bisa disusun".
  readonly alasan?: string | null;
  readonly saran?: string | null;
  readonly minimum_dibutuhkan?: number | null;
  readonly slot_ditinggalkan?: string[] | null;
  readonly ringkasan_nutrisi_harian?: BackendNutritionSummary | null;
}

export interface BackendFamilyResult {
  readonly keluarga: BackendMealPlan | null;
  readonly belanja: BackendRecommendationShopping | null;
}

export async function backendFamilyRecommendation(
  input: BackendFamilyInput,
  token?: string,
): Promise<BackendFamilyResult> {
  return backendFetch<BackendFamilyResult>(
    "/recommendations/keluarga?mode=komponen",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    token,
  );
}

export interface BackendSppgGroupInput {
  readonly level: string;
  readonly student_count: number;
  readonly budget_per_portion?: number | null;
}

export interface BackendSppgInput {
  readonly name: string;
  readonly region: string;
  readonly allergies: string[];
  readonly groups: BackendSppgGroupInput[];
}

export interface BackendSppgGroup {
  readonly level: string;
  readonly label: string;
  readonly siswa: number;
  readonly anggaran_per_porsi: number;
  readonly target_kcal: number;
  readonly target_protein: number;
  readonly paket: BackendMealItem[];
  readonly ringkas: BackendMealSummary | null;
  readonly biaya_batch: number;
  readonly anggaran_batch: number;
  readonly minimum_dibutuhkan?: number | null;
  readonly status?: string;
}

export interface BackendSppgPlan {
  readonly status: "ok" | "infeasible";
  readonly sekolah: string;
  readonly wilayah: string;
  readonly total_siswa: number;
  readonly total_biaya: number;
  readonly alergi: string[];
  readonly kelompok: BackendSppgGroup[];
  readonly peringatan: string[];
  readonly alasan?: string | null;
  readonly saran?: string | null;
}

export async function backendSppgRecommendation(
  input: BackendSppgInput,
  token?: string,
): Promise<{ sppg: BackendSppgPlan | null }> {
  return backendFetch<{ sppg: BackendSppgPlan | null }>(
    "/recommendations/sppg",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    token,
  );
}



/* ------------------------------------------------------------------ */
/* FR-23 perluasan: input harga oleh Petugas Lapangan                  */
/* ------------------------------------------------------------------ */
export interface BackendFieldIngredient {
  readonly id: number;
  readonly name: string;
  readonly unit: string;
  readonly category: string;
}

export interface BackendFieldPrice {
  readonly id: number;
  readonly ingredient_id: number;
  readonly ingredient_name: string;
  readonly region_id: number | null;
  readonly price: number;
  readonly unit: string;
  readonly recorded_date: string;
  readonly source: string;
  readonly status: string;
  readonly created_at: string;
  readonly created_by: number | null;
}

export interface BackendFieldCreateInput {
  readonly ingredient_id: number;
  readonly price: number;
  readonly unit: string;
  readonly source: string;
  readonly recorded_date?: string;
  readonly region_id?: number | null;
}

/** Bahan yang bisa dipilih petugas (baca saja). */
export async function backendFieldIngredients(token: string): Promise<BackendFieldIngredient[]> {
  return backendFetch<BackendFieldIngredient[]>("/field/ingredients", { method: "GET" }, token);
}

/** Kiriman milik petugas ini (admin melihat semua). */
export async function backendFieldPrices(
  token: string,
  statusFilter?: string,
): Promise<BackendFieldPrice[]> {
  const query = statusFilter ? `?status_filter=${encodeURIComponent(statusFilter)}` : "";
  return backendFetch<BackendFieldPrice[]>(`/field/prices${query}`, { method: "GET" }, token);
}

/** Catat harga dari pasar. Status & sumber ditetapkan server. */
export async function backendFieldCreatePrice(
  token: string,
  input: BackendFieldCreateInput,
): Promise<BackendFieldPrice> {
  return backendFetch<BackendFieldPrice>(
    "/field/prices",
    { method: "POST", body: JSON.stringify(input) },
    token,
  );
}

/** Tarik kiriman sendiri selama masih pending. */
export async function backendFieldDeletePrice(token: string, id: number): Promise<void> {
  await backendFetch<void>(`/field/prices/${id}`, { method: "DELETE" }, token);
}
