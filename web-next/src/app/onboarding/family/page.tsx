import type { Metadata } from "next";
import { GlassShell } from "@/components/glass-shell";
import { OnboardingFlow } from "@/components/onboarding-flow";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Data Keluarga",
  description:
    "Isi data keluarga (anggota, usia, anggaran, alergi) sebagai dasar rekomendasi menu NutriVillage AI.",
  robots: { index: false, follow: false },
};

interface FamilyOnboardingPageProps {
  readonly searchParams: Promise<{ edit?: string | string[] }>;
}

/** FR-04 & FR-05: form data keluarga (tanpa carousel). */
export default async function FamilyOnboardingPage({ searchParams }: FamilyOnboardingPageProps) {
  const params = await searchParams;
  const isEdit = params.edit === "1" || params.edit === "true";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <GlassShell className="flex-1">
        <main id="konten-utama">
          <OnboardingFlow editMode={isEdit} />
        </main>
      </GlassShell>
      <SiteFooter />
    </div>
  );
}
