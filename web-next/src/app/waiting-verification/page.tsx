import type { Metadata } from "next";
import { GlassShell } from "@/components/glass-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WaitingVerification } from "@/components/waiting-verification";

export const metadata: Metadata = {
  title: "Menunggu Verifikasi",
  description: "Status verifikasi akun Petugas SPPG NutriVillage AI.",
  robots: { index: false, follow: false },
};

export default function WaitingVerificationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <GlassShell className="flex-1">
        <main id="konten-utama">
          <WaitingVerification />
        </main>
      </GlassShell>
      <SiteFooter />
    </div>
  );
}
