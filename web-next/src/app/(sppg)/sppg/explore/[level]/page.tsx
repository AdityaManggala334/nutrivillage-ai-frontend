import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SppgExploreDetail } from "@/components/sppg/sppg-explore-detail";

export const metadata: Metadata = {
  title: "Rincian Jenjang SPPG",
  description: "Rincian gizi, biaya, dan penjelasan paket MBG untuk satu kelompok penerima manfaat.",
  robots: { index: false, follow: false },
};

interface PageProps {
  readonly params: Promise<{ level: string }>;
  readonly searchParams: Promise<{ h?: string; g?: string }>;
}

/**
 * Detail satu jenjang dari hasil Explore SPPG.
 *
 * `g` = indeks kelompok, karena petugas bisa menambah dua baris jenjang yang
 * sama (mis. dua rombel SD 1–3 dengan anggaran berbeda). Tanpa indeks, URL
 * akan ambigu.
 */
export default async function SppgExploreLevelPage({ params, searchParams }: PageProps) {
  const { level } = await params;
  const { h, g } = await searchParams;
  if (!level) notFound();

  const groupIndex = Number(g ?? 0);
  if (!Number.isInteger(groupIndex) || groupIndex < 0) notFound();

  return <SppgExploreDetail level={level} groupIndex={groupIndex} planHash={h ?? ""} />;
}
