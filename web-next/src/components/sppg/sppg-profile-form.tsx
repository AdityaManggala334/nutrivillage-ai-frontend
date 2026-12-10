"use client";

import { FileText, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, FieldError, GlassCard, Input, Label } from "@/components/ui";
import { useSppgProfileMutation, useUploadAssignmentLetterMutation } from "@/hooks/use-auth";
import {
  ASSIGNMENT_ALLOWED_TYPES,
  ASSIGNMENT_MAX_BYTES,
  SppgProfileSchema,
} from "@/schemas/auth";

type FormErrors = Record<string, string>;

const mapIssues = (issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): FormErrors => {
  const errors: FormErrors = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
};

/** Tahap 2 pendaftaran Petugas SPPG: lengkapi NIP, unit, dan wilayah. */
export function SppgProfileForm() {
  const router = useRouter();
  const mutation = useSppgProfileMutation();
  const uploadMutation = useUploadAssignmentLetterMutation();

  const [nip, setNip] = useState("");
  const [sppgUnit, setSppgUnit] = useState("");
  const [region, setRegion] = useState("");
  const [position, setPosition] = useState("");
  const [letter, setLetter] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const pilihSurat = (file: File | null) => {
    setServerError(null);
    if (!file) {
      setLetter(null);
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "jpg", "jpeg", "png"].includes(ext)) {
      setErrors((prev) => ({ ...prev, letter: "Format harus PDF, JPG, atau PNG." }));
      return;
    }
    if (file.size > ASSIGNMENT_MAX_BYTES) {
      setErrors((prev) => ({ ...prev, letter: "Ukuran maksimal 2 MB." }));
      return;
    }
    if (!ASSIGNMENT_ALLOWED_TYPES.includes(file.type as (typeof ASSIGNMENT_ALLOWED_TYPES)[number]) && file.type) {
      setErrors((prev) => ({ ...prev, letter: "Format harus PDF, JPG, atau PNG." }));
      return;
    }
    setErrors((prev) => ({ ...prev, letter: "" }));
    setLetter(file);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = SppgProfileSchema.safeParse({ nip, sppgUnit, region, position });
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error.issues));
      return;
    }
    setErrors({});
    setServerError(null);
    mutation.mutate(parsed.data, {
      onSuccess: async () => {
        try {
          if (letter) await uploadMutation.mutateAsync(letter);
          router.replace("/waiting-verification");
          router.refresh();
        } catch (error) {
          setServerError(error instanceof Error ? error.message : "Gagal mengunggah surat tugas.");
        }
      },
      onError: (error) => setServerError(error.message),
    });
  };

  const loading = mutation.isPending || uploadMutation.isPending;

  return (
    <section aria-labelledby="sppg-profile-title" className="app-container flex justify-center py-14">
      <div className="w-full max-w-lg">
        <div className="text-center">
          <h1 id="sppg-profile-title" className="text-2xl sm:text-3xl">
            Lengkapi Profil Petugas SPPG
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
            Data ini diperlukan untuk verifikasi akun oleh admin.
          </p>
        </div>

        <GlassCard tone="strong" className="animate-scale-in mt-6 p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {serverError ? (
              <div
                role="alert"
                aria-live="assertive"
                className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
              >
                {serverError}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="sppg-nip">NIP Petugas</Label>
              <Input
                id="sppg-nip"
                value={nip}
                invalid={Boolean(errors.nip)}
                placeholder="Contoh: 199203152019032007"
                onChange={(event) => setNip(event.target.value)}
              />
              <FieldError>{errors.nip}</FieldError>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sppg-unit">Nama Unit SPPG</Label>
              <Input
                id="sppg-unit"
                value={sppgUnit}
                invalid={Boolean(errors.sppgUnit)}
                placeholder="Contoh: SPPG Dolopo"
                onChange={(event) => setSppgUnit(event.target.value)}
              />
              <FieldError>{errors.sppgUnit}</FieldError>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sppg-region">Wilayah SPPG</Label>
              <Input
                id="sppg-region"
                value={region}
                invalid={Boolean(errors.region)}
                placeholder="Contoh: Kec. Dolopo, Kab. Madiun"
                onChange={(event) => setRegion(event.target.value)}
              />
              <FieldError>{errors.region}</FieldError>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sppg-position">Jabatan (opsional)</Label>
              <Input
                id="sppg-position"
                value={position}
                invalid={Boolean(errors.position)}
                placeholder="Contoh: Ahli Gizi"
                onChange={(event) => setPosition(event.target.value)}
              />
              <FieldError>{errors.position}</FieldError>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sppg-letter">Surat Tugas</Label>
              <label
                htmlFor="sppg-letter"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  pilihSurat(event.dataTransfer.files?.[0] ?? null);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 px-4 py-3 text-sm text-stone-500 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-stone-700 dark:text-stone-400 dark:hover:border-brand-600 dark:hover:text-brand-300"
              >
                <FileText className="size-4 shrink-0" aria-hidden="true" />
                {letter ? letter.name : "Tarik file ke sini atau pilih PDF/JPG/PNG (maks 2 MB)"}
              </label>
              <input
                id="sppg-letter"
                type="file"
                accept="application/pdf,image/jpeg,image/png"
                className="sr-only"
                onChange={(event) => pilihSurat(event.target.files?.[0] ?? null)}
              />
              <FieldError>{errors.letter}</FieldError>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Dokumen disimpan privat dan hanya dapat dibuka admin untuk verifikasi.
              </p>
            </div>

            <Button type="submit" size="lg" fullWidth loading={loading}>
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Mengunggah…
                </>
              ) : (
                "Simpan Profil & Lanjut Verifikasi"
              )}
            </Button>
          </form>
        </GlassCard>
      </div>
    </section>
  );
}
