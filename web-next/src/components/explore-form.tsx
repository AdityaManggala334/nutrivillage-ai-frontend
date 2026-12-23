"use client";

import { ChevronDown, Lock, Pencil, Sparkles, Trash2, UserPlus } from "lucide-react";
import { useId, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DietaryPreferences } from "@/components/explore/dietary-preferences";
import { GoalWeightStrip } from "@/components/explore/goal-weight-strip";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  FieldError,
  Input,
  Label,
  RupiahInput,
  Select,
  Switch,
} from "@/components/ui";
import { useProfile } from "@/hooks/use-profile";
import {
  AGE_GROUP_LABELS,
  GOAL_DESCRIPTIONS,
  GOAL_LABELS,
  MADIUN_REGION,
} from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import {
  ALLERGY_OPTIONS,
  ExploreFormSchema,
  ExploreMemberSchema,
  MEAL_SLOT_OPTIONS,
  defaultMealSlots,
  totalMembers,
  type ExploreFormData,
  type ExploreMember,
  type MealSlotValue,
} from "@/schemas/explore";
import type { ActivityLevel, Gender } from "@/schemas/profile";

export interface ExploreFormProps {
  readonly onGenerate: (data: ExploreFormData) => void;
  readonly isLoading: boolean;
}

type FormErrors = Record<string, string>;

interface MemberDraft {
  name: string;
  age: string;
  gender: Gender;
  weightKg: string;
  heightCm: string;
  activityLevel: ActivityLevel;
  allergies: string[];
}

const emptyMember = (): MemberDraft => ({
  name: "",
  age: "",
  gender: "laki-laki",
  weightKg: "",
  heightCm: "",
  activityLevel: "sedang",
  allergies: [],
});

const toDraft = (member: ExploreMember): MemberDraft => ({
  name: member.name,
  age: String(member.age),
  gender: member.gender,
  weightKg: String(member.weightKg),
  heightCm: String(member.heightCm),
  activityLevel: member.activityLevel,
  allergies: member.allergies,
});

const mapIssues = (issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): FormErrors => {
  const errors: FormErrors = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
};

const toggleItem = (list: readonly string[], value: string): string[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

function MemberDialog({
  draft,
  onSave,
  onClose,
}: {
  readonly draft: MemberDraft;
  readonly onSave: (member: ExploreMember) => void;
  readonly onClose: () => void;
}) {
  const [form, setForm] = useState<MemberDraft>(draft);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const parsed = ExploreMemberSchema.safeParse({
      name: form.name,
      age: form.age,
      gender: form.gender,
      weightKg: form.weightKg,
      heightCm: form.heightCm,
      activityLevel: form.activityLevel,
      allergies: form.allergies,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Data anggota belum valid.");
      return;
    }
    onSave(parsed.data);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Data Anggota</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-xs">Nama</Label>
            <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </div>
          <div>
            <Label className="mb-1 block text-xs">Umur (tahun)</Label>
            <Input type="number" min={1} max={120} value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} />
          </div>
          <div>
            <Label className="mb-1 block text-xs">Jenis kelamin</Label>
            <Select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value as Gender })}>
              <option value="laki-laki">Laki-laki</option>
              <option value="perempuan">Perempuan</option>
            </Select>
          </div>
          <div>
            <Label className="mb-1 block text-xs">Berat badan (kg)</Label>
            <Input type="number" min={1} max={250} step={0.5} value={form.weightKg} onChange={(event) => setForm({ ...form, weightKg: event.target.value })} />
          </div>
          <div>
            <Label className="mb-1 block text-xs">Tinggi badan (cm)</Label>
            <Input type="number" min={50} max={250} step={0.5} value={form.heightCm} onChange={(event) => setForm({ ...form, heightCm: event.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-xs">Aktivitas</Label>
            <Select value={form.activityLevel} onChange={(event) => setForm({ ...form, activityLevel: event.target.value as ActivityLevel })}>
              <option value="rendah">Rendah</option>
              <option value="sedang">Sedang</option>
              <option value="tinggi">Tinggi</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <span className="text-xs font-medium">Alergi / pantangan</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {ALLERGY_OPTIONS.map((option) => {
                const active = form.allergies.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setForm({ ...form, allergies: toggleItem(form.allergies, option) })}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs",
                      active
                        ? "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40"
                        : "border-stone-300 text-stone-600 dark:border-stone-700",
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {error ? <FieldError>{error}</FieldError> : null}
        <div className="mt-5 flex justify-end gap-2">
          <DialogClose asChild><Button type="button" intent="ghost">Batal</Button></DialogClose>
          <Button type="button" onClick={submit}>Simpan</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** FR-08: parameter rekomendasi dengan data per anggota keluarga. */
export function ExploreForm({ onGenerate, isLoading }: ExploreFormProps) {
  const profileQuery = useProfile();
  const budgetId = useId();
  const budgetHintId = useId();
  const [budgetInput, setBudgetInput] = useState("50000");
  const [goal, setGoal] = useState<ExploreFormData["goal"]>("seimbang");
  const [members, setMembers] = useState<ExploreMember[]>([]);
  const [preferences, setPreferences] = useState<string[]>(["Sayur"]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [mealSlots, setMealSlots] = useState<MealSlotValue[]>(() => defaultMealSlots(3));
  const [includeSusu, setIncludeSusu] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [dialog, setDialog] = useState<{ index: number | null; draft: MemberDraft } | null>(null);
  const [konfirmasiPakai, setKonfirmasiPakai] = useState(false);

  const profile = profileQuery.data;
  const groups = members.reduce<Record<string, number>>((acc, member) => {
    const group =
      member.age <= 3 ? "balita" : member.age <= 12 ? "anak" : member.age <= 59 ? "dewasa" : "lansia";
    acc[group] = (acc[group] ?? 0) + 1;
    return acc;
  }, {});

  const rataRataPerWaktu = Math.round(Number(budgetInput || 0) / Math.max(mealSlots.length, 1));

  const pakaiKeluarga = () => {
    if (!profile) return;
    setMembers(
      profile.members.map((member) => ({
        name: member.name,
        age: member.age,
        gender: member.gender,
        weightKg: member.weightKg,
        heightCm: member.heightCm ?? 160,
        activityLevel: member.activityLevel,
        allergies: member.allergies,
      })),
    );
    setBudgetInput(String(profile.dailyBudget));
    setPreferences(profile.preferences);
    setAllergies(profile.avoidedIngredients);
    // Profil tidak menyimpan slot; "Pakai data keluarga" adalah permintaan
    // eksplisit untuk memakai default slot profil, bukan menimpa pilihan manual
    // saat pengguna hanya mengubah jumlah waktu makan.
    setMealSlots(defaultMealSlots(profile.mealsPerDay));
    setIncludeSusu(profile.includeSusu);
    setErrors({});
  };

  const simpanAnggota = (member: ExploreMember) => {
    setMembers((current) => {
      if (dialog?.index === null || dialog?.index === undefined) return [...current, member];
      return current.map((row, index) => (index === dialog.index ? member : row));
    });
    setDialog(null);
  };

  const toggleSlot = (value: MealSlotValue) => {
    setMealSlots((current) => {
      if (current.includes(value)) {
        // Minimal satu waktu makan harus tersisa.
        return current.length === 1 ? current : current.filter((item) => item !== value);
      }
      return current.length >= 5 ? current : [...current, value];
    });
  };

  /** Kembalikan form ke nilai awal tanpa menyentuh profil tersimpan. */
  const aturUlang = () => {
    setBudgetInput("50000");
    setGoal("seimbang");
    setMembers([]);
    setPreferences(["Sayur"]);
    setAllergies([]);
    setMealSlots(defaultMealSlots(3));
    setIncludeSusu(true);
    setErrors({});
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate = {
      dailyBudget: budgetInput,
      goal,
      members,
      preferences,
      allergies,
      location: MADIUN_REGION,
      mealsPerDay: String(mealSlots.length),
      mealSlots,
      includeSusu,
    };
    const result = ExploreFormSchema.safeParse(candidate);
    if (!result.success) {
      setErrors(mapIssues(result.error.issues));
      return;
    }
    setErrors({});
    onGenerate(result.data);
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Form parameter rekomendasi menu" className="space-y-6" noValidate>
      <header className="border-b border-stone-200 pb-3 dark:border-stone-800">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-stone-900 dark:text-stone-50">Parameter menu</h2>
          <div className="flex items-baseline gap-3">
            <p className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
              {members.length} anggota · {mealSlots.length} waktu makan
            </p>
            <button
              type="button"
              onClick={aturUlang}
              className="text-xs font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
            >
              Atur ulang
            </button>
          </div>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          <Lock className="size-3 shrink-0" aria-hidden="true" />
          {MADIUN_REGION} · rekomendasi hanya untuk wilayah ini
        </p>
      </header>

      <div className="space-y-1.5">
        <Label htmlFor={budgetId}>Anggaran harian keluarga</Label>
        <RupiahInput
          id={budgetId}
          value={budgetInput}
          onChange={setBudgetInput}
          placeholder="50.000"
          invalid={Boolean(errors.dailyBudget)}
          aria-describedby={budgetHintId}
        />
        <FieldError>{errors.dailyBudget}</FieldError>
        <p id={budgetHintId} className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
          ≈ {formatRupiah(rataRataPerWaktu)} rata-rata per waktu makan
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="goal">Tujuan gizi</Label>
        <Select id="goal" value={goal} onChange={(event) => setGoal(event.target.value as ExploreFormData["goal"])}>
          {Object.entries(GOAL_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <p className="text-xs text-stone-500 dark:text-stone-400">{GOAL_DESCRIPTIONS[goal]}</p>
        <GoalWeightStrip goal={goal} />
      </div>

      <fieldset className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <legend className="text-sm font-medium text-stone-700 dark:text-stone-200">Waktu makan</legend>
          <span className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
            {mealSlots.length} dari 5
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {MEAL_SLOT_OPTIONS.map((option) => {
            const active = mealSlots.includes(option.value);
            const label = "hint" in option ? `Selingan ${option.hint}` : option.label;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                aria-label={label}
                title={label}
                onClick={() => toggleSlot(option.value)}
                className={cn(
                  "press rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-950/50 dark:text-brand-200"
                    : "border-stone-300 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800",
                )}
              >
                {option.label}
                {"hint" in option ? (
                  <span className="ml-1 font-normal text-stone-400 dark:text-stone-500">
                    {option.hint}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <FieldError>{errors.mealSlots}</FieldError>
        <label className="flex items-center justify-between gap-3 border-t border-stone-200 pt-2.5 text-sm dark:border-stone-800">
          <span>
            <span className="block font-medium text-stone-700 dark:text-stone-200">Sertakan susu</span>
            <span className="block text-xs text-stone-500 dark:text-stone-400">
              Slot susu ikut dihitung dalam paket.
            </span>
          </span>
          <Switch checked={includeSusu} onCheckedChange={setIncludeSusu} aria-label="Sertakan susu" />
        </label>
      </fieldset>

      <section aria-labelledby="anggota-heading" className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="anggota-heading" className="text-sm font-semibold text-stone-800 dark:text-stone-100">
            Anggota keluarga
          </h3>
          <p className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
            {members.length > 0
              ? Object.entries(groups).map(([key, value]) => `${AGE_GROUP_LABELS[key as keyof typeof AGE_GROUP_LABELS]} ${value}`).join(" · ")
              : "Belum diisi"}
          </p>
        </div>

        {members.length > 0 ? (
          <ul className="space-y-2">
            {members.map((member, index) => (
              <li key={`${member.name}-${index}`} className="flex items-start justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-800">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-stone-800 dark:text-stone-100">
                    {member.name} · {member.age} th · {member.gender === "laki-laki" ? "L" : "P"}
                  </p>
                  <p className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
                    {member.weightKg} kg · {member.heightCm} cm · aktivitas {member.activityLevel}
                  </p>
                  {member.allergies.length > 0 ? (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      Menghindari {member.allergies.join(", ")}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button type="button" intent="ghost" size="icon" className="size-8" aria-label={`Ubah ${member.name}`} onClick={() => setDialog({ index, draft: toDraft(member) })}>
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    intent="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Hapus ${member.name}`}
                    onClick={() => setMembers((current) => current.filter((_, pos) => pos !== index))}
                  >
                    <Trash2 className="size-3.5 text-red-600" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="space-y-2">
          <Button
            type="button"
            intent="outline"
            fullWidth
            className="border-brand-300 text-brand-700 hover:bg-brand-50 dark:border-brand-800 dark:text-brand-300 dark:hover:bg-brand-950/40"
            onClick={() => (members.length > 0 ? setKonfirmasiPakai(true) : pakaiKeluarga())}
            disabled={!profile || profileQuery.isPending}
          >
            <Sparkles className="size-4" aria-hidden="true" /> Pakai data keluarga
          </Button>
          <Button
            type="button"
            intent="outline"
            fullWidth
            onClick={() => setDialog({ index: null, draft: emptyMember() })}
          >
            <UserPlus className="size-4" aria-hidden="true" /> Tambah anggota
          </Button>
        </div>
        {!profile && !profileQuery.isPending ? (
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Belum ada profil keluarga. Lengkapi onboarding atau tambah anggota manual.
          </p>
        ) : null}
        <FieldError>{errors.members}</FieldError>
      </section>

      <details className="group border-t border-stone-200 pt-3 dark:border-stone-800">
        <summary className="flex cursor-pointer items-center justify-between gap-2">
          <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">
            Dietary preferences
          </span>
          <span className="flex items-center gap-2">
            <span className="text-xs tabular-nums text-stone-500 dark:text-stone-400">
              Disukai {preferences.length} · Dihindari {allergies.length}
            </span>
            <ChevronDown
              className="size-3.5 shrink-0 text-stone-400 transition group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>
        <div className="pt-3">
          <DietaryPreferences
            preferences={preferences}
            allergies={allergies}
            hideHeading
            onChange={({ preferences: nextPreferences, allergies: nextAllergies }) => {
              setPreferences(nextPreferences);
              setAllergies(nextAllergies);
            }}
          />
        </div>
      </details>

      <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-stone-800">
        <Button type="submit" size="lg" fullWidth loading={isLoading} disabled={members.length === 0}>
          <Sparkles className="size-4" aria-hidden="true" /> Buat rekomendasi menu
        </Button>
        <p className="text-center text-xs tabular-nums text-stone-500 dark:text-stone-400">
          {totalMembers(members)} anggota · {mealSlots.length} waktu makan · {formatRupiah(Number(budgetInput || 0))}
        </p>
        <p className="text-center text-[11px] text-stone-500 dark:text-stone-400">
          {members.length === 0
            ? "Tambahkan minimal satu anggota keluarga untuk mulai."
            : "Maksimal 5 kali per jam. Hasil yang sama tidak dihitung ulang."}
        </p>
      </div>

      <details className="rounded-xl border border-stone-200 px-3 py-2 text-xs dark:border-stone-800">
        <summary className="cursor-pointer font-medium text-stone-700 dark:text-stone-200">
          Cara sistem memilih menu
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-stone-600 dark:text-stone-300">
          <li>Menu diberi skor empat kriteria dengan bobot sesuai tujuan gizi di atas.</li>
          <li>Bahan yang Anda tandai dihindari dibuang sebelum penilaian.</li>
          <li>Slot selingan hanya diisi menu berlabel camilan atau minuman.</li>
        </ul>
      </details>

      {dialog ? <MemberDialog draft={dialog.draft} onSave={simpanAnggota} onClose={() => setDialog(null)} /> : null}

      <ConfirmDialog
        open={konfirmasiPakai}
        onOpenChange={setKonfirmasiPakai}
        danger={false}
        title="Ganti isian dengan data keluarga?"
        description="Daftar anggota, anggaran, preferensi, dan waktu makan akan diganti dengan data profil keluarga."
        confirmLabel="Ganti isian"
        onConfirm={() => {
          setKonfirmasiPakai(false);
          pakaiKeluarga();
        }}
      />
    </form>
  );
}
