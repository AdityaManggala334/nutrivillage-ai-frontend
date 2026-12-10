"use client";

import { useIsFetching } from "@tanstack/react-query";
import { ExploreForm } from "@/components/explore-form";
import { ExploreLockedPanel } from "@/components/explore-locked-panel";
import { RecommendationResults } from "@/components/recommendation-results";
import { useSession } from "@/hooks/use-session";
import { useSmartSticky } from "@/hooks/use-smart-sticky";
import { queryKeys } from "@/lib/query-keys";
import { useExploreStore } from "@/stores/explore-store";

/**
 * Komponen klien tipis untuk halaman Explore. Memisahkan form (Client UI State
 * lokal) dari hasil (Server State TanStack Query).
 *
 * E1: payload terakhir dipersist lewat Zustand sehingga hasil tetap muncul
 * saat kembali dari halaman detail resep / reload.
 *
 * B7 (FR-01 revisi): tamu melihat panel terkunci, bukan form. Explore tetap
 * dibuka supaya tamu paham apa yang akan didapat setelah daftar.
 */
export function ExploreClient() {
  const { data: user, isPending } = useSession();
  const tamu = !isPending && (!user || user.role === "guest");
  const payload = useExploreStore((state) => state.payload);
  const setPayload = useExploreStore((state) => state.setPayload);
  const fetchingCount = useIsFetching({ queryKey: queryKeys.recommendations.all });
  const sticky = useSmartSticky<HTMLDivElement>();

  if (tamu) {
    return <ExploreLockedPanel />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      {/* Pembungkus wajib: elemen sticky menempel di dalam containing block-nya,
          dan grid yang stretch memberi ruang setinggi kolom hasil. */}
      <div className="min-w-0">
        <div
          ref={sticky.ref}
          style={sticky.top === null ? undefined : { top: sticky.top }}
          className="rounded-2xl border border-stone-200 bg-white p-5 lg:sticky dark:border-stone-800 dark:bg-stone-900"
        >
          <ExploreForm onGenerate={setPayload} isLoading={payload !== null && fetchingCount > 0} />
        </div>
      </div>
      <div className="min-w-0">
        <RecommendationResults payload={payload} />
      </div>
    </div>
  );
}
