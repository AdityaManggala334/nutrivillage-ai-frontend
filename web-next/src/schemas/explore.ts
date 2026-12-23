import { z } from "zod";
import { AgeGroupSchema, RecommendationGoalSchema } from "./domain";
import { ActivityLevelSchema, GenderSchema } from "./profile";

/**
 * FR-08: skema parameter input di halaman Explore.
 * Budget harus > 0 dan minimal satu anggota keluarga terisi.
 */

export const ExploreMemberSchema = z.object({
  name: z.string().trim().min(1, "Nama anggota wajib diisi").max(100),
  age: z.coerce.number().int().min(1, "Usia minimal 1 tahun").max(120),
  gender: GenderSchema,
  weightKg: z.coerce.number().positive("Berat badan harus lebih dari 0").max(250),
  heightCm: z.coerce.number().min(50, "Tinggi badan minimal 50 cm").max(250),
  activityLevel: ActivityLevelSchema,
  allergies: z.array(z.string().min(1)),
});
export type ExploreMember = z.infer<typeof ExploreMemberSchema>;

/** FR-05 revisi: opsi slot waktu makan (urut waktu, label tampilan). */
export const MEAL_SLOT_OPTIONS = [
  { value: "sarapan", label: "Sarapan" },
  { value: "selingan_pagi", label: "Selingan", hint: "pagi" },
  { value: "makan_siang", label: "Makan siang" },
  { value: "selingan_sore", label: "Selingan", hint: "sore" },
  { value: "makan_malam", label: "Makan malam" },
] as const;
export type MealSlotValue = (typeof MEAL_SLOT_OPTIONS)[number]["value"];

/** Pemetaan default slot berdasarkan jumlah waktu makan; urut kanonis. */
export const DEFAULT_MEAL_SLOTS: Readonly<Record<number, readonly MealSlotValue[]>> = {
  2: ["sarapan", "makan_malam"],
  3: ["sarapan", "makan_siang", "makan_malam"],
  4: ["sarapan", "selingan_pagi", "makan_siang", "makan_malam"],
  5: ["sarapan", "selingan_pagi", "makan_siang", "selingan_sore", "makan_malam"],
};

/** Kembalikan salinan default slot untuk jumlah waktu makan 2..5. */
export function defaultMealSlots(jumlah: number): MealSlotValue[] {
  const n = Number.isFinite(jumlah)
    ? Math.min(Math.max(Math.trunc(jumlah), 2), 5)
    : 3;
  return [...(DEFAULT_MEAL_SLOTS[n] ?? DEFAULT_MEAL_SLOTS[3]!)];
}

const MEAL_SLOT_VALUES = new Set<string>(MEAL_SLOT_OPTIONS.map((o) => o.value));
const MAIN_SLOT_VALUES = new Set(["sarapan", "makan_siang", "makan_malam"]);
const SNACK_SLOT_VALUES = new Set(["selingan_pagi", "selingan_sore"]);

/** Validasi aturan slot yang sama dengan kontrak backend. */
export function validasiSlotMakan(slots: readonly string[]): string | null {
  const asing = slots.filter((s) => !MEAL_SLOT_VALUES.has(s));
  if (asing.length) {
    return `Slot waktu makan tidak dikenal: ${[...new Set(asing)].join(", ")}.`;
  }
  if (new Set(slots).size !== slots.length) {
    return "Slot waktu makan tidak boleh duplikat.";
  }
  const utama = slots.filter((s) => MAIN_SLOT_VALUES.has(s)).length;
  const selingan = slots.filter((s) => SNACK_SLOT_VALUES.has(s)).length;
  if (utama < 2) {
    return "Minimal 2 makan utama (sarapan, makan siang, makan malam).";
  }
  if (utama > 3) return "Maksimal 3 makan utama.";
  if (selingan > 2) return "Maksimal 2 sesi selingan.";
  if (slots.length > 5) return "Total sesi makan maksimum 5.";
  return null;
}

export const ExploreFormSchema = z
  .object({
    dailyBudget: z.coerce
      .number({ message: "Anggaran harian wajib berupa angka" })
      .positive("Anggaran harian harus lebih dari 0")
      .max(50_000_000, "Anggaran harian tidak wajar"),
    goal: RecommendationGoalSchema,
    members: z.array(ExploreMemberSchema).min(1, "Minimal satu anggota keluarga"),
    preferences: z.array(z.string().min(1)),
    allergies: z.array(z.string().min(1)),
    location: z.string().min(1, "Lokasi wajib diisi"),
    // Opsional di input; jika tidak dikirim, output diisi jumlah meal_slots.
    mealsPerDay: z.coerce.number().int().min(1).max(5).optional(),
    /** FR-05 revisi: slot waktu makan pilihan pengguna (2-5, urut kanonis). */
    mealSlots: z
      .array(z.enum(["sarapan", "selingan_pagi", "makan_siang", "selingan_sore", "makan_malam"]))
      .min(1, "Pilih minimal satu waktu makan")
      .max(5, "Total sesi makan maksimum 5.")
      .default(() => defaultMealSlots(3)),
    includeSusu: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    const pesanSlot = validasiSlotMakan(data.mealSlots);
    if (pesanSlot) {
      ctx.addIssue({ code: "custom", path: ["mealSlots"], message: pesanSlot });
    }
    if (data.mealsPerDay !== undefined && data.mealsPerDay !== data.mealSlots.length) {
      ctx.addIssue({
        code: "custom",
        path: ["mealsPerDay"],
        message: `meals_per_day (${data.mealsPerDay}) harus sama dengan jumlah meal_slots (${data.mealSlots.length}).`,
      });
    }
  })
  .transform((data) => ({
    ...data,
    mealsPerDay: data.mealsPerDay ?? data.mealSlots.length,
  }));

export type ExploreFormInput = z.input<typeof ExploreFormSchema>;
export type ExploreFormData = z.output<typeof ExploreFormSchema>;

export const totalMembers = (members: readonly unknown[]): number => members.length;

/** Label opsi checkbox preferensi & alergi di form Explore. */
export const PREFERENCE_OPTIONS = [
  "Sayur",
  "Ikan",
  "Ayam",
  "Tahu/Tempe",
  "Santan",
  "Pedas",
] as const;

/** Label opsi checkbox alergi/pantangan (dipakai masyarakat & SPPG). */
export const ALLERGY_OPTIONS = [
  "Seafood",
  "Kacang",
  "Telur",
  "Santan",
  "Gluten",
  "Susu",
  "Kedelai",
] as const;

const ALLERGY_SET = new Set<string>(ALLERGY_OPTIONS);

/** Preferensi tanpa bahan yang juga masuk daftar pantangan (mis. Santan). */
export const PREFERENCE_ONLY = PREFERENCE_OPTIONS.filter(
  (option) => !ALLERGY_SET.has(option),
);

export const AGE_GROUPS = AgeGroupSchema.options;
