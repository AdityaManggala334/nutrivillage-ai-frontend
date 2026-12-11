import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SppgMenuDetail } from "@/components/sppg/sppg-menu-detail";

export const metadata: Metadata = {
  title: "Detail Menu SPPG",
  description:
    "Gizi, biaya, alergen, dan kontribusi satu menu di dalam paket MBG satu kelompok penerima.",
  robots: { index: false, follow: false },
};

interface PageProps {
  readonly params: Promise<{ level: string; recipeId: string }>;
  readonly searchParams: Promise<{ h?: string; g?: string }>;
}

/** Detail satu menu di dalam paket satu jenjang. */
export default async function SppgMenuDetailPage({ params, searchParams }: PageProps) {
  const { level, recipeId } = await params;
  const { h, g } = await searchParams;

  if (!level) notFound();
  const id = Number(recipeId);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const groupIndex = Number(g ?? 0);
  if (!Number.isInteger(groupIndex) || groupIndex < 0) notFound();

  return (
    <SppgMenuDetail
      level={level}
      groupIndex={groupIndex}
      recipeId={id}
      planHash={h ?? ""}
    />
  );
}
