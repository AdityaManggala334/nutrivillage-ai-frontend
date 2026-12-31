"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BrandLogo } from "@/components/brand-mark";
import { ButtonLink, GlassCard } from "@/components/ui";
import { useProfile } from "@/hooks/use-profile";

const FEATURES = [
  "Rekomendasi sesuai anggaran & alergi",
  "Porsi gizi dihitung otomatis per anggota",
  "Utamakan bahan lokal & musiman",
] as const;

/** Halaman sambutan singkat sebelum mengisi profil keluarga. */
export function OnboardingWelcome() {
  const router = useRouter();
  const profileQuery = useProfile();
  const isOnboarded = profileQuery.data?.onboarded === true;

  useEffect(() => {
    if (isOnboarded) router.replace("/dashboard");
  }, [isOnboarded, router]);

  return (
    <section aria-labelledby="welcome-title" className="app-container py-14">
      <div className="mx-auto w-full max-w-lg">
        <div className="flex items-center justify-center">
          <BrandLogo markClassName="h-9 w-9" />
        </div>

        <GlassCard tone="strong" className="animate-scale-in mt-6 p-6 text-center sm:p-8">
          <h1 id="welcome-title" className="text-2xl sm:text-3xl">
            Selamat datang di NutriVillage AI
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            Susun menu bergizi untuk keluarga Anda berbasis pangan lokal Madiun.
          </p>

          <ul className="mx-auto mt-6 max-w-sm space-y-3 text-left">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm text-stone-700 dark:text-stone-200">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-8 space-y-3">
            <ButtonLink href="/onboarding/family" size="lg" fullWidth>
              Mulai Isi Profil Keluarga
            </ButtonLink>
            <ButtonLink href="/dashboard" intent="ghost" size="lg" fullWidth>
              Lewati untuk sekarang
            </ButtonLink>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
