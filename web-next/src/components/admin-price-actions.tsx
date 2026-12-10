"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui";
import type { PriceStatus } from "@/schemas/admin";

export interface AdminPriceActionsProps {
  readonly id: number;
  readonly status: PriceStatus;
}

/** FR-23: admin memverifikasi data harga (setujui / tolak). */
export function AdminPriceActions({ id, status }: AdminPriceActionsProps) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<PriceStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const toast = useToast();

  const setStatus = async (next: PriceStatus) => {
    setLoading(next);
    setError(null);
    try {
      const response = await fetch(`/api/admin/prices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" && body !== null && "message" in body
            ? String((body as { message: unknown }).message)
            : "Gagal memperbarui status harga";
        throw new Error(message);
      }
      // Muat ulang daftar harga & statistik dashboard.
      await queryClient.invalidateQueries({ queryKey: ["admin-master", "prices"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.notify("success", next === "approved" ? "Harga disetujui." : "Harga ditolak.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal");
    } finally {
      setLoading(null);
    }
  };

  // Status sudah tampil di kolomnya sendiri, jadi sel Aksi tidak mengulanginya.
  if (status !== "pending") {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {error ? <span role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</span> : null}
      <Button
        intent="primary"
        size="sm"
        loading={loading === "approved"}
        onClick={() => void setStatus("approved")}
      >
        <Check className="size-3.5" aria-hidden="true" /> Setujui
      </Button>
      <Button intent="outline" size="sm" onClick={() => setConfirmReject(true)}>
        <X className="size-3.5" aria-hidden="true" /> Tolak
      </Button>

      <ConfirmDialog
        open={confirmReject}
        onOpenChange={setConfirmReject}
        title="Tolak data ini?"
        description="Data yang ditolak tidak akan dipakai oleh sistem. Tindakan ini dapat dipulihkan dengan menyetujuinya kembali."
        confirmLabel="Ya, Tolak"
        loading={loading === "rejected"}
        onConfirm={() => {
          setConfirmReject(false);
          void setStatus("rejected");
        }}
      />
    </div>
  );
}
