import type { Metadata } from "next";
import { ExploreClient } from "@/components/explore-client";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Jelajahi Menu",
  description:
    "Masukkan anggaran, jumlah anggota keluarga, tujuan gizi, preferensi, dan alergi untuk mendapatkan 3-5 rekomendasi menu bergizi pangan lokal Madiun.",
};

/** FR-08 & FR-10: halaman Explore. RSC shell + Client Component interaktif. */
export default function ExplorePage() {
  return (
    <div className="space-y-5">
      <SectionHeading
        title="Jelajahi menu"
        description="Atur anggaran, tujuan gizi, dan kebutuhan keluarga. Sistem menyusun paket makan per waktu dengan skor nutrisi, anggaran, dan pangan lokal."
      />
      <ExploreClient />
    </div>
  );
}
