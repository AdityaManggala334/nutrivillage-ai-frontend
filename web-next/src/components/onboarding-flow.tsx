"use client";

import { Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DietaryPreferences } from "@/components/explore/dietary-preferences";
import { Button, FieldError, Input, Label, RupiahInput, Select } from "@/components/ui";
import { useProfile, useSaveProfileMutation } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { MADIUN_REGION } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ALLERGY_OPTIONS } from "@/schemas/explore";
import {
  familyProfileFormSchema,
  type ActivityLevel,
  type Gender,
} from "@/schemas/profile";

interface MemberInput {
  name: string;
  age: string;
  gender: Gender;
  weightKg: string;
  heightCm: string;
  activityLevel: ActivityLevel;
  allergies: string[];
}

const emptyMember = (): MemberInput => ({
  name: "",
  age: "",
  gender: "laki-laki",
  weightKg: "",
  heightCm: "",
  activityLevel: "sedang",
  allergies: [],
});

const toggleItem = (list: readonly string[], value: string): string[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

type FormErrors = Record<string, string>;

const mapIssues = (issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): FormErrors => {
  const errors: FormErrors = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
};

/** FR-04 (onboarding) & FR-05 (input data keluarga). */
export function OnboardingFlow({ editMode = false }: { readonly editMode?: boolean }) {
  const router = useRouter();
  const profileQuery = useProfile();
  const saveMutation = useSaveProfileMutation();
  const sessionQuery = useSession();
  const isGuest = sessionQuery.data?.role === "guest";
  const prefilled = useRef(false);

  const [dailyBudget, setDailyBudget] = useState("75000");
  const [preferences, setPreferences] = useState<string[]>(["Sayur"]);
  const [avoidedIngredients, setAvoidedIngredients] = useState<string[]>([]);
  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [includeSusu, setIncludeSusu] = useState(true);
  const [members, setMembers] = useState<MemberInput[]>([emptyMember()]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isOnboarded = profileQuery.data?.onboarded === true;
  useEffect(() => {
    if (isOnboarded && !editMode) {
      router.replace("/dashboard");
    }
  }, [isOnboarded, editMode, router]);

  useEffect(() => {
    const profile = profileQuery.data;
    if (!editMode || prefilled.current || !profile) return;
    setDailyBudget(String(profile.dailyBudget));
    setPreferences(profile.preferences);
    setAvoidedIngredients(profile.avoidedIngredients);
    setMealsPerDay(String(profile.mealsPerDay));
    setIncludeSusu(profile.includeSusu);
    setMembers(
      profile.members.map((member) => ({
        name: member.name,
        age: String(member.age),
        gender: member.gender,
        weightKg: String(member.weightKg),
        heightCm: member.heightCm === null ? "" : String(member.heightCm),
        activityLevel: member.activityLevel,
        allergies: member.allergies,
      })),
    );
    prefilled.current = true;
  }, [editMode, profileQuery.data]);

  // B1: profil sudah lengkap -> jangan render slide onboarding sama sekali.
  // Sebelumnya slide sempat tampil lalu hilang setelah data profil tiba
  // (useEffect replace di atas), yang terlihat sebagai "onboarding berkedip".
  if (profileQuery.isPending && !editMode) {
    return (
      <section aria-labelledby="onboarding-title" className="app-container flex justify-center py-24">
        <div className="w-full max-w-md text-center" role="status" aria-live="polite">
          <Loader2 className="mx-auto size-8 animate-spin text-brand-600" aria-hidden="true" />
          <h2 id="onboarding-title" className="mt-6 text-xl">
            Memeriksa profil keluarga…
          </h2>
        </div>
      </section>
    );
  }
  if (isOnboarded && !editMode) {
    return null;
  }

  const updateMember = (index: number, patch: Partial<MemberInput>) => {
    setMembers((current) =>
      current.map((member, position) => (position === index ? { ...member, ...patch } : member)),
    );
  };

  const addMember = () => setMembers((current) => [...current, emptyMember()]);

  const removeMember = (index: number) => {
    setMembers((current) =>
      current.length > 1 ? current.filter((_, position) => position !== index) : current,
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      dailyBudget,
      region: MADIUN_REGION,
      preferences,
      avoidedIngredients,
      mealsPerDay,
      includeSusu,
      members,
    };

    const parsed = familyProfileFormSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error.issues));
      setServerError("Periksa kembali isian yang ditandai merah.");
      return;
    }

    setErrors({});
    setServerError(null);
    saveMutation.mutate(payload, {
      onSuccess: () => {
        setIsProcessing(true);
        window.setTimeout(() => {
          router.replace(editMode ? "/profile" : "/dashboard");
          router.refresh();
        }, 1600);
      },
      onError: (error) => setServerError(error.message),
    });
  };

  if (isProcessing) {
    return (
      <section aria-labelledby="onboarding-title" className="app-container flex justify-center py-24">
        <div className="w-full max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Loader2 className="size-8 animate-spin" aria-hidden="true" />
          </span>
          <h2 id="onboarding-title" className="mt-6 text-2xl">
            AI sedang menganalisis profil keluarga
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            Menghitung kebutuhan gizi tiap anggota keluarga dan mencocokkan bahan pangan lokal
            Kabupaten Madiun. Mohon tunggu sebentar...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="onboarding-title" className="app-container flex justify-center py-14">
      <div className="w-full max-w-4xl">
        <h1 id="onboarding-title" className="sr-only">
          Pengenalan NutriVillage AI
        </h1>

        <div className="glass-strong animate-scale-in mt-6 rounded-3xl p-6 sm:p-10">
            <form onSubmit={handleSubmit} noValidate className="animate-fade-in">
              {serverError ? (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
                >
                  {serverError}
                </div>
              ) : null}

              {isGuest ? (
                <div role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                  Mode tamu tidak menyimpan profil keluarga. Daftar atau masuk agar data keluarga,
                  riwayat, dan rencana menu tersimpan. Anda tetap bisa memakai menu Jelajahi secara manual.
                </div>
              ) : null}
              <h2 className="text-xl">Ringkasan keluarga</h2>
              <p className="mt-1 text-sm text-stone-600">
                Isi anggaran, wilayah, dan anggota keluarga agar rekomendasi lebih tepat.
              </p>

              <div className="mt-5 grid gap-x-4 sm:grid-cols-2">
                <div className="mb-3 space-y-1.5">
                  <Label htmlFor="family-budget">Anggaran harian</Label>
                  <RupiahInput
                    id="family-budget"
                    placeholder="75.000"
                    value={dailyBudget}
                    invalid={Boolean(errors.dailyBudget)}
                    onChange={setDailyBudget}
                  />
                  <FieldError>{errors.dailyBudget}</FieldError>
                </div>
                <div className="mb-3 space-y-1.5">
                  <Label>Wilayah</Label>
                  <p className="flex h-11 items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm font-medium text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200">
                    <Lock className="size-3.5 shrink-0 text-stone-400" aria-hidden="true" />
                    {MADIUN_REGION}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Layanan saat ini hanya menjangkau Kabupaten Madiun.
                  </p>
                </div>
                <div className="mb-3 space-y-1.5">
                  <Label htmlFor="family-meals">Waktu makan per hari</Label>
                  <Input
                    id="family-meals"
                    type="number"
                    min={1}
                    max={5}
                    value={mealsPerDay}
                    invalid={Boolean(errors.mealsPerDay)}
                    onChange={(event) => setMealsPerDay(event.target.value)}
                  />
                  <FieldError>{errors.mealsPerDay}</FieldError>
                </div>
                <div className="mb-3 space-y-1.5">
                  <Label htmlFor="family-susu">Sertakan susu</Label>
                  <label className="flex items-center gap-2 py-2 text-sm text-stone-700 dark:text-stone-200">
                    <input
                      id="family-susu"
                      type="checkbox"
                      className="size-4 rounded border-stone-300 accent-brand-600"
                      checked={includeSusu}
                      onChange={(event) => setIncludeSusu(event.target.checked)}
                    />
                    Ya, sediakan susu dalam paket makan (standar MBG)
                  </label>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-stone-200 p-4 dark:border-stone-800">
                <DietaryPreferences
                  preferences={preferences}
                  allergies={avoidedIngredients}
                  onChange={({ preferences: nextPreferences, allergies: nextAvoided }) => {
                    setPreferences(nextPreferences);
                    setAvoidedIngredients(nextAvoided);
                  }}
                />
              </div>

              <h3 className="mt-8 text-lg">Anggota keluarga</h3>
              <p className="mt-1 text-sm text-stone-600">Tambahkan seluruh anggota keluarga.</p>

              <div className="mt-4 space-y-4">
                {members.map((member, index) => (
                  <fieldset
                    key={index}
                    className="glass-subtle rounded-xl border border-white/50 p-4 dark:border-white/10"
                  >
                    <legend className="px-1 text-sm font-semibold text-stone-700">
                      Anggota Keluarga {index + 1}
                    </legend>
                    <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-name`}>Nama</Label>
                        <Input
                          id={`member-${index}-name`}
                          placeholder="Nama anggota"
                          value={member.name}
                          invalid={Boolean(errors[`members.${index}.name`])}
                          onChange={(event) => updateMember(index, { name: event.target.value })}
                        />
                        <FieldError>{errors[`members.${index}.name`]}</FieldError>
                      </div>
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-age`}>Usia (tahun)</Label>
                        <Input
                          id={`member-${index}-age`}
                          type="number"
                          min={1}
                          max={120}
                          placeholder="Contoh: 30"
                          value={member.age}
                          invalid={Boolean(errors[`members.${index}.age`])}
                          onChange={(event) => updateMember(index, { age: event.target.value })}
                        />
                        <FieldError>{errors[`members.${index}.age`]}</FieldError>
                      </div>
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-gender`}>Jenis Kelamin</Label>
                        <Select
                          id={`member-${index}-gender`}
                          value={member.gender}
                          onChange={(event) =>
                            updateMember(index, { gender: event.target.value as Gender })
                          }
                        >
                          <option value="laki-laki">Laki-laki</option>
                          <option value="perempuan">Perempuan</option>
                        </Select>
                      </div>
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-weight`}>Berat Badan (kg)</Label>
                        <Input
                          id={`member-${index}-weight`}
                          type="number"
                          min={5}
                          max={250}
                          step={0.5}
                          placeholder="Contoh: 60"
                          value={member.weightKg}
                          invalid={Boolean(errors[`members.${index}.weightKg`])}
                          onChange={(event) => updateMember(index, { weightKg: event.target.value })}
                        />
                        <FieldError>{errors[`members.${index}.weightKg`]}</FieldError>
                      </div>
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-height`}>Tinggi Badan (cm)</Label>
                        <Input
                          id={`member-${index}-height`}
                          type="number"
                          min={50}
                          max={250}
                          step={0.5}
                          placeholder="Contoh: 165"
                          value={member.heightCm}
                          invalid={Boolean(errors[`members.${index}.heightCm`])}
                          onChange={(event) => updateMember(index, { heightCm: event.target.value })}
                        />
                        <FieldError>{errors[`members.${index}.heightCm`]}</FieldError>
                      </div>
                      <div className="mb-3 space-y-1.5">
                        <Label htmlFor={`member-${index}-activity`}>Tingkat Aktivitas</Label>
                        <Select
                          id={`member-${index}-activity`}
                          value={member.activityLevel}
                          onChange={(event) =>
                            updateMember(index, {
                              activityLevel: event.target.value as ActivityLevel,
                            })
                          }
                        >
                          <option value="rendah">Rendah (jarang olahraga)</option>
                          <option value="sedang">Sedang (olahraga ringan)</option>
                          <option value="tinggi">Tinggi (aktif berolahraga)</option>
                        </Select>
                      </div>
                      <div className="mb-3 space-y-1.5 sm:col-span-2">
                        <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
                          Alergi / Pantangan
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {ALLERGY_OPTIONS.map((option) => {
                            const active = member.allergies.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  updateMember(index, {
                                    allergies: toggleItem(member.allergies, option),
                                  })
                                }
                                className={cn(
                                  "press rounded-full border px-3 py-1.5 text-xs font-medium transition",
                                  active
                                    ? "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                                    : "border-stone-300 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800",
                                )}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-xs text-stone-500">
                          Pilih bahan yang menjadi alergi/pantangan. Kosongkan bila tidak ada.
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 text-right">
                      <Button
                        type="button"
                        intent="ghost"
                        size="sm"
                        onClick={() => removeMember(index)}
                        disabled={members.length === 1}
                      >
                        <Trash2 className="size-4" aria-hidden="true" /> Hapus Anggota
                      </Button>
                    </div>
                  </fieldset>
                ))}
              </div>

              <FieldError>{errors.members}</FieldError>

              <div className="mt-4">
                <Button type="button" intent="secondary" size="sm" onClick={addMember}>
                  <Plus className="size-4" aria-hidden="true" /> Tambah Anggota
                </Button>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
                <Button type="submit" size="lg" fullWidth loading={saveMutation.isPending}>
                  Simpan &amp; Lanjut
                </Button>
              </div>
            </form>
        </div>
      </div>
    </section>
  );
}
