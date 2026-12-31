"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { apiGet, apiSend } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { HistoryEntrySchema, type HistoryEntry } from "@/schemas/domain";

const EntryOrNull = HistoryEntrySchema.nullable();

/**
 * FR-04: toggle favorit di halaman detail resep.
 * Belum ada entri riwayat -> simpan dulu (idempoten), lalu tandai favorit.
 */
export function FavoriteToggleButton({
  recipeId,
  className,
}: {
  readonly recipeId: string;
  readonly className?: string;
}) {
  const queryClient = useQueryClient();
  const [entry, setEntry] = useState<HistoryEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const dimuat = useRef(false);

  const muat = useMutation({
    mutationFn: () => apiGet(`/api/history/by-recipe/${recipeId}`, EntryOrNull),
    onSuccess: (data) => setEntry(data),
  });

  useEffect(() => {
    if (dimuat.current) return;
    dimuat.current = true;
    muat.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cukup sekali per recipeId
  }, [recipeId]);

  const toggle = useMutation({
    mutationFn: async () => {
      setBusy(true);
      try {
        const target = entry ?? (await apiGet(`/api/history/by-recipe/${recipeId}`, EntryOrNull));
        if (!target) {
          const baru = await apiSend("/api/history", "POST", {
            recipeId,
            kind: "recommendation",
            note: "",
          }, HistoryEntrySchema);
          const selesai = await apiSend(`/api/history/${baru.id}`, "PATCH", { favorite: true }, HistoryEntrySchema);
          setEntry(selesai);
          return;
        }
        const selesai = await apiSend(`/api/history/${target.id}`, "PATCH", { favorite: !target.favorite }, HistoryEntrySchema);
        setEntry(selesai);
      } finally {
        setBusy(false);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });

  const aktif = entry?.favorite ?? false;
  return (
    <Button
      type="button"
      size="sm"
      intent="outline"
      loading={toggle.isPending || busy || muat.isPending}
      onClick={() => toggle.mutate()}
      aria-pressed={aktif}
      aria-label={aktif ? "Hapus dari favorit" : "Tambahkan ke favorit"}
      className={cn(
        "border border-rose-400/60 bg-neutral-800 text-rose-200 shadow-sm hover:border-rose-300 hover:bg-neutral-700 hover:text-rose-100 dark:border-rose-400/60 dark:hover:border-rose-300",
        aktif ? "border-rose-300 ring-1 ring-rose-400/40 dark:border-rose-300" : "",
        className,
      )}
    >
      <Heart className="size-4" fill={aktif ? "currentColor" : "none"} aria-hidden="true" />
      {aktif ? "Favorit" : "Favoritkan"}
    </Button>
  );
}
