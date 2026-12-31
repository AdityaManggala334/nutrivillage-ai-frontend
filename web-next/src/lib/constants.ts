import type {
  AgeGroup,
  DayOfWeek,
  MealSlot,
  RecommendationGoal,
  SppgComponent,
} from "@/schemas/domain";
import type { BeneficiaryLevel } from "@/schemas/school";

/** Nama bulan indeks 0 = Januari. Dipakai halaman Data Musim. */
export const MONTH_LABELS: readonly string[] = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const AGE_GROUP_ORDER: readonly AgeGroup[] = [
  "balita",
  "anak",
  "dewasa",
  "lansia",
];

export const AGE_GROUP_LABELS: Readonly<Record<AgeGroup, string>> = {
  balita: "Balita (1-3 th)",
  anak: "Anak (4-12 th)",
  dewasa: "Dewasa (13-59 th)",
  lansia: "Lansia (60+ th)",
};

export const AGE_GROUP_SHORT: Readonly<Record<AgeGroup, string>> = {
  balita: "Balita",
  anak: "Anak",
  dewasa: "Dewasa",
  lansia: "Lansia",
};

export const MEAL_SLOTS: readonly MealSlot[] = [
  "sarapan",
  "selingan-pagi",
  "makan-siang",
  "selingan-sore",
  "makan-malam",
];

export const MEAL_SLOT_LABELS: Readonly<Record<MealSlot, string>> = {
  sarapan: "Sarapan",
  "selingan-pagi": "Selingan",
  "makan-siang": "Makan siang",
  "selingan-sore": "Selingan",
  "makan-malam": "Makan malam",
};

/** Penanda kecil untuk dua slot selingan yang labelnya sama. */
export const MEAL_SLOT_HINTS: Readonly<Partial<Record<MealSlot, string>>> = {
  "selingan-pagi": "pagi",
  "selingan-sore": "sore",
};

export const DAYS: readonly DayOfWeek[] = [
  "senin",
  "selasa",
  "rabu",
  "kamis",
  "jumat",
  "sabtu",
  "minggu",
];

export const DAY_LABELS: Readonly<Record<DayOfWeek, string>> = {
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
};

/** Hari ini dalam penamaan jadwal (`DAYS` dimulai dari Senin). */
export const todayDayOfWeek = (date = new Date()): DayOfWeek =>
  DAYS[(date.getDay() + 6) % 7] ?? "senin";

/** Hari distribusi MBG bawaan: Senin–Jumat; Sabtu untuk sekolah yang masuk Sabtu. */
export const SPPG_WEEKDAYS: readonly DayOfWeek[] = [
  "senin",
  "selasa",
  "rabu",
  "kamis",
  "jumat",
];

/** Seluruh kemungkinan hari distribusi SPPG (Senin–Sabtu). */
export const SPPG_DAYS: readonly DayOfWeek[] = [...SPPG_WEEKDAYS, "sabtu"];

/**
 * Komponen paket MBG (Isi Piringku + susu). Satu paket sekali makan wajib
 * memuat makanan pokok, lauk hewani, lauk nabati, sayur, dan buah.
 */
export const SPPG_COMPONENTS: readonly SppgComponent[] = [
  "pokok",
  "hewani",
  "nabati",
  "sayur",
  "buah",
  "susu",
];

export const SPPG_COMPONENT_LABELS: Readonly<Record<SppgComponent, string>> = {
  pokok: "Makanan pokok",
  hewani: "Lauk hewani",
  nabati: "Lauk nabati",
  sayur: "Sayur",
  buah: "Buah",
  susu: "Susu",
};

/** Komponen wajib; susu disajikan bila tersedia. */
export const SPPG_REQUIRED_COMPONENTS: readonly SppgComponent[] = [
  "pokok",
  "hewani",
  "nabati",
  "sayur",
  "buah",
];

/**
 * Batas anggaran bahan pangan per porsi menurut Peraturan BGN 13/2026.
 * Cermin `ANGGARAN_BGN` di
 * nutrivillage-ai-backend-main/app/services/recommender.py — ubah keduanya
 * bersamaan.
 */
export const SPPG_BUDGET_PER_PORSI: Readonly<Record<BeneficiaryLevel, number>> = {
  sd_1_3: 8_000,
  sd_4_6: 10_000,
  smp: 10_000,
  sma: 10_000,
  lainnya: 10_000,
};

export const GOAL_LABELS: Readonly<Record<RecommendationGoal, string>> = {
  hemat: "Hemat anggaran",
  seimbang: "Gizi seimbang",
  "tinggi-protein": "Tinggi protein",
  "rendah-lemak": "Rendah lemak",
  "pangan-lokal": "Pangan lokal maksimal",
};

export const GOAL_DESCRIPTIONS: Readonly<Record<RecommendationGoal, string>> = {
  hemat: "Prioritaskan menu dengan biaya paling efisien.",
  seimbang: "Kombinasi nutrisi, biaya, dan pangan lokal yang seimbang.",
  "tinggi-protein": "Utamakan lauk berprotein tinggi untuk pertumbuhan.",
  "rendah-lemak": "Hanya menu dengan lemak di bawah 30% kalori.",
  "pangan-lokal": "Utamakan bahan yang tumbuh di Madiun.",
};

/** Dimensi skor SAW; urutan ini dipakai strip bobot di form Explore. */
export const SAW_DIMENSIONS = [
  { key: "nutrition", label: "Nutrisi" },
  { key: "budget", label: "Anggaran" },
  { key: "local", label: "Lokal" },
  { key: "season", label: "Musim" },
] as const;

export type SawDimension = (typeof SAW_DIMENSIONS)[number]["key"];

/**
 * Bobot SAW per tujuan gizi, dalam persen.
 * Harus sama dengan BOBOT_GOAL di
 * nutrivillage-ai-backend-main/app/services/recommender.py. `seimbang`
 * mengikuti bobot admin (SystemConfig) yang di-seed 40/30/15/15.
 */
export const GOAL_WEIGHTS: Readonly<Record<RecommendationGoal, Readonly<Record<SawDimension, number>>>> = {
  seimbang: { nutrition: 40, budget: 30, local: 15, season: 15 },
  hemat: { nutrition: 30, budget: 40, local: 15, season: 15 },
  "tinggi-protein": { nutrition: 50, budget: 20, local: 15, season: 15 },
  "rendah-lemak": { nutrition: 45, budget: 25, local: 15, season: 15 },
  "pangan-lokal": { nutrition: 30, budget: 20, local: 35, season: 15 },
};

/** Lingkup layanan saat ini: rekomendasi hanya untuk wilayah Madiun. */
export const MADIUN_REGION = "Kabupaten Madiun";

export const DEFAULT_WEEK_ID = "pekan-ini";

export const SESSION_COOKIE = "nutrivillage_session";
export const ROLE_COOKIE = "nutrivillage_role";
export const CSRF_COOKIE = "nv_csrf";
export const THEME_STORAGE_KEY = "nutrivillage-theme";
export const PROTECTED_ROUTES = [
  "/dashboard",
  "/explore",
  "/history",
  "/favorites",
  "/meal-planner",
  "/shopping-list",
  "/profile",
  "/notifications",
  "/onboarding",
  "/waiting-verification",
  "/admin",
  "/sppg",
  "/lapangan",
] as const;
