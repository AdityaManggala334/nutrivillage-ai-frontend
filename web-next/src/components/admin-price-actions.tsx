"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, History, X } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useToast } from "@/components/toast";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { csrfHeader } from "@/lib/api-client";
import type { PriceStatus } from "@/schemas/admin";

export interface AdminPriceActionsProps {
  readonly id: number;
  readonly status: PriceStatus;
}

interface PriceHistoryRow {
  readonly id: number;
  readonly price: number;
  readonly unit: string;
  readonly recorded_date: string;
  readonly source: string;
  readonly status: string;
  readonly action: string;
  readonly changed_at: string;
}

function formatWaktuHistory(iso: string): string {
  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return iso;
  return tanggal.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** FR-23: admin memverifikasi data harga dan melihat riwayat perubahannya. */
export function AdminPriceActions({ id, status }: AdminPriceActionsProps) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<PriceStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyRows, setHistoryRows] = useState<PriceHistoryRow[] | null>(null);
  const toast = useToast();

  const setStatus = async (next: PriceStatus) => {
    setLoading(next);
    setError(null);
    try {
      const response = await fetch(`/api/admin/prices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...csrfHeader() },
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
      await queryClient.invalidateQueries({ queryKey: ["admin-master", "prices"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.notify("success", next === "approved" ? "Harga disetujui." : "Harga ditolak.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal");
    } finally {
      setLoading(null);
    }
  };

  const loadHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const response = await fetch(`/api/admin/prices/${id}/history`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" && body !== null && "message" in body
            ? String((body as { message: unknown }).message)
            : `Gagal memuat riwayat (HTTP ${response.status})`;
        throw new Error(message);
      }
      setHistoryRows((await response.json()) as PriceHistoryRow[]);
    } catch (loadError) {
      setHistoryError(loadError instanceof Error ? loadError.message : "Gagal memuat riwayat.");
      setHistoryRows(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {status === "pending" ? (
        <>
          {error ? (
            <span role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </span>
          ) : null}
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
        </>
      ) : null}
      <Button intent="ghost" size="sm" className="text-xs" onClick={() => void loadHistory()}>
        <History className="size-3.5" aria-hidden="true" /> Riwayat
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

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Riwayat Perubahan Harga</DialogTitle>
          </DialogHeader>
          {historyLoading ? (
            <p className="text-sm text-stone-500">Memuat riwayat…</p>
          ) : historyError ? (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {historyError}
            </p>
          ) : !historyRows || historyRows.length === 0 ? (
            <p className="text-sm text-stone-500">Belum ada riwayat untuk harga ini.</p>
          ) : (
            <ol className="space-y-2">
              {historyRows.map((row) => (
                <li
                  key={row.id}
                  className="rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-stone-800 dark:text-stone-100">
                      {row.action}
                    </span>
                    <span className="text-stone-500">{formatWaktuHistory(row.changed_at)}</span>
                  </div>
                  <p className="mt-1 text-stone-600 dark:text-stone-300">
                    Rp{Number(row.price).toLocaleString("id-ID")} / {row.unit} · status {row.status}
                    {" "}· sumber {row.source}
                  </p>
                  <p className="mt-0.5 text-stone-400">
                    Tanggal catat {row.recorded_date}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
