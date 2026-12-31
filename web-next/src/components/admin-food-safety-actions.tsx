"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui";
import { csrfHeader } from "@/lib/api-client";
import type { FoodSafetyVerification } from "@/schemas/admin";

export interface AdminFoodSafetyActionsProps {
  readonly id: number;
  readonly verification: FoodSafetyVerification;
}

/** Verifikasi informasi keamanan pangan (setujui / tolak) oleh admin. */
export function AdminFoodSafetyActions({ id, verification }: AdminFoodSafetyActionsProps) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<FoodSafetyVerification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const toast = useToast();

  const setStatus = async (next: FoodSafetyVerification) => {
    setLoading(next);
    setError(null);
    try {
      const response = await fetch(`/api/admin/food-safety/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...csrfHeader() },
        body: JSON.stringify({ verification: next }),
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" && body !== null && "message" in body
            ? String((body as { message: unknown }).message)
            : "Gagal memperbarui status";
        throw new Error(message);
      }
      await queryClient.invalidateQueries({ queryKey: ["admin-master", "food-safety"] });
      toast.notify("success", next === "verified" ? "Informasi terverifikasi." : "Informasi ditolak.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal");
    } finally {
      setLoading(null);
    }
  };

  // Kolom "Status" sudah menampilkan badge verifikasi, jadi sel Aksi tidak mengulang.
  if (verification !== "pending") {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {error ? <span role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</span> : null}
      <Button
        intent="primary"
        size="sm"
        loading={loading === "verified"}
        onClick={() => void setStatus("verified")}
      >
        <Check className="size-3.5" aria-hidden="true" /> Verifikasi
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
