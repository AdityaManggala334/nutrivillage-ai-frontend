"use client";

import { AlertTriangle } from "lucide-react";
import { useState, type ComponentProps } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";

/**
 * Konfirmasi aksi destruktif (hapus / tolak) — pengganti window.confirm agar
 * konsisten dengan tema, dark mode, dan keyboard.
 *
 * `ConfirmDialog` dipakai bila status buka/tutup dikelola pemanggil.
 * `ConfirmButton` membungkus tombol + dialognya sendiri.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  danger = true,
  loading = false,
  onConfirm,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly danger?: boolean;
  readonly loading?: boolean;
  readonly onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {danger ? (
              <span className="flex size-8 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </span>
            ) : null}
            {title}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-stone-600 dark:text-stone-300">{description}</p>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" intent="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            intent={danger ? "danger" : "primary"}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export interface ConfirmButtonProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  /** Pertanyaan singkat, mis. "Hapus menu ini dari jadwal?" */
  readonly title: string;
  /** Akibat tindakan, supaya pengguna tahu apa yang hilang. */
  readonly description: string;
  readonly confirmLabel?: string;
  readonly onConfirm: () => void;
}

/** Tombol yang membuka konfirmasi sebelum menjalankan tindakan. */
export function ConfirmButton({
  title,
  description,
  confirmLabel = "Hapus",
  onConfirm,
  children,
  loading,
  ...buttonProps
}: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button {...buttonProps} loading={loading} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        loading={loading}
        onConfirm={() => {
          setOpen(false);
          onConfirm();
        }}
      />
    </>
  );
}
