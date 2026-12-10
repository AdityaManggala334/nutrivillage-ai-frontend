"use client";

import { Chip } from "@/components/chip";
import { ALLERGY_OPTIONS, PREFERENCE_ONLY } from "@/schemas/explore";

export interface DietaryPreferencesProps {
  readonly preferences: readonly string[];
  readonly allergies: readonly string[];
  readonly onChange: (next: { preferences: string[]; allergies: string[] }) => void;
  /** Sembunyikan judul bila induk sudah memberi judul sendiri (mis. di dalam details). */
  readonly hideHeading?: boolean;
}

/**
 * Satu tempat untuk selera dan pantangan: "Disukai" menambah skor menu,
 * "Dihindari" membuang menu. Pilihan saling eksklusif — bahan yang ditandai
 * dihindari tidak masuk daftar disukai, begitu pula sebaliknya.
 */
export function DietaryPreferences({
  preferences,
  allergies,
  onChange,
  hideHeading = false,
}: DietaryPreferencesProps) {
  const toggle = (kind: "preferences" | "allergies", value: string) => {
    const current = kind === "preferences" ? preferences : allergies;
    const nextCurrent = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    const nextOther = (kind === "preferences" ? allergies : preferences).filter(
      (item) => item !== value,
    );
    onChange(
      kind === "preferences"
        ? { preferences: nextCurrent, allergies: nextOther }
        : { preferences: nextOther, allergies: nextCurrent },
    );
  };

  return (
    <section aria-labelledby="dietary-heading" className="space-y-3">
      <div>
        {hideHeading ? null : (
          <h3 id="dietary-heading" className="text-sm font-semibold text-stone-800 dark:text-stone-100">
            Dietary preferences
          </h3>
        )}
        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
          Pilih bahan yang disukai, dan yang harus dihindari karena alergi atau pantangan.
        </p>
      </div>

      <div className="space-y-1.5">
        <p id="dietary-suka" className="text-xs font-medium text-stone-600 dark:text-stone-300">
          Disukai
        </p>
        <div aria-labelledby="dietary-suka" role="group" className="flex flex-wrap gap-1.5">
          {PREFERENCE_ONLY.map((option) => (
            <Chip
              key={option}
              active={preferences.includes(option)}
              onClick={() => toggle("preferences", option)}
            >
              {option}
            </Chip>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <p id="dietary-hindari" className="text-xs font-medium text-stone-600 dark:text-stone-300">
          Dihindari
        </p>
        <div aria-labelledby="dietary-hindari" role="group" className="flex flex-wrap gap-1.5">
          {ALLERGY_OPTIONS.map((option) => (
            <Chip
              key={option}
              danger
              active={allergies.includes(option)}
              onClick={() => toggle("allergies", option)}
            >
              {option}
            </Chip>
          ))}
        </div>
      </div>
    </section>
  );
}
