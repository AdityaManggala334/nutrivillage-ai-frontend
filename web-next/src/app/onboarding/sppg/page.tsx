import type { Metadata } from "next";
import { GlassShell } from "@/components/glass-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SppgProfileForm } from "@/components/sppg/sppg-profile-form";

export const metadata: Metadata = {
  title: "Profil Petugas SPPG",
  description: "Lengkapi data petugas SPPG untuk proses verifikasi akun.",
  robots: { index: false, follow: false },
};

export default function SppgOnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <GlassShell className="flex-1">
        <main id="konten-utama">
          <SppgProfileForm />
        </main>
      </GlassShell>
      <SiteFooter />
    </div>
  );
}
