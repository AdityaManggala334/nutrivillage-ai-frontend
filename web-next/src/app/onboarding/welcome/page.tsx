import type { Metadata } from "next";
import { GlassShell } from "@/components/glass-shell";
import { OnboardingWelcome } from "@/components/onboarding-welcome";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Selamat Datang",
  description: "Mulai susun menu bergizi keluarga bersama NutriVillage AI.",
  robots: { index: false, follow: false },
};

export default function OnboardingWelcomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <GlassShell className="flex-1">
        <main id="konten-utama">
          <OnboardingWelcome />
        </main>
      </GlassShell>
      <SiteFooter />
    </div>
  );
}
