import type { ReactNode } from "react";
import { Badge, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

/**
 * Satu-satunya gaya tabel untuk seluruh panel admin.
 * Garis kolom + baris eksplisit, header rata dengan isi, sel aksi lebar stabil,
 * dan scroll horizontal yang rapi di layar sempit.
 */

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  readonly title: string;
  readonly description: string;
  readonly action?: ReactNode;
}) {
  return (
    <div data-reveal suppressHydrationWarning className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-stone-900 dark:text-stone-50">{title}</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{description}</p>
      </div>
      {action}
    </div>
  );
}

export type AdminAlign = "left" | "center" | "right";

const ALIGN_CLASS: Record<AdminAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function AdminTable({
  headers,
  aligns,
  minWidth = "720px",
  loading = false,
  skeletonRows = 5,
  empty,
  children,
}: {
  readonly headers: readonly string[];
  /** Perataan per kolom; dipakai header DAN sel agar tidak saling geser. */
  readonly aligns?: readonly AdminAlign[];
  /** Lebar minimum tabel sebelum digulir horizontal. */
  readonly minWidth?: string;
  /** true = tampilkan skeleton baris. */
  readonly loading?: boolean;
  readonly skeletonRows?: number;
  /** Konten empty state (dipakai hanya bila tidak loading dan children kosong). */
  readonly empty?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <div data-reveal suppressHydrationWarning className="overflow-x-auto rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <table className="w-full border-collapse text-sm" style={{ minWidth }}>
        <thead className="border-b border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-800/50">
          <tr>
            {headers.map((head, i) => (
              <th
                key={head}
                scope="col"
                className={cn(
                  "border-r border-stone-200 px-4 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-stone-500 uppercase last:border-r-0 dark:border-stone-800 dark:text-stone-400",
                  ALIGN_CLASS[aligns?.[i] ?? "left"],
                )}
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
          {loading
            ? Array.from({ length: skeletonRows }).map((_, row) => (
                <tr key={row} aria-hidden="true">
                  {headers.map((head, i) => (
                    <td
                      key={head}
                      className={cn(
                        "border-r border-stone-100 px-4 py-3.5 last:border-r-0 dark:border-stone-800/60",
                        ALIGN_CLASS[aligns?.[i] ?? "left"],
                      )}
                    >
                      <Skeleton
                        className={cn("h-4", i === 0 ? "w-32" : "w-20")}
                      />
                    </td>
                  ))}
                </tr>
              ))
            : children}
        </tbody>
      </table>
      {!loading && empty ? empty : null}
    </div>
  );
}

export function AdminCell({
  children,
  className,
  align = "left",
  colSpan,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  /** Samakan dengan `aligns` pada AdminTable. Default: kiri. */
  readonly align?: AdminAlign;
  readonly colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        "border-r border-stone-200 px-4 py-3 align-middle text-stone-700 last:border-r-0 dark:border-stone-800 dark:text-stone-200",
        ALIGN_CLASS[align],
        className,
      )}
    >
      {children}
    </td>
  );
}

/** Sel aksi: lebar tetap + tombol tidak membengkakkan baris. */
export function AdminActionCell({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <AdminCell align="right" className={cn("w-px whitespace-nowrap", className)}>
      <div className="flex flex-wrap items-center justify-end gap-1">{children}</div>
    </AdminCell>
  );
}

export type AdminStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "success"
  | "partial"
  | "failed"
  | "verified";

const STATUS_MAP: Record<AdminStatus, { tone: "harvest" | "brand" | "danger"; label: string }> = {
  pending: { tone: "harvest", label: "Menunggu" },
  approved: { tone: "brand", label: "Disetujui" },
  rejected: { tone: "danger", label: "Ditolak" },
  verified: { tone: "brand", label: "Terverifikasi" },
  success: { tone: "brand", label: "Berhasil" },
  partial: { tone: "harvest", label: "Sebagian" },
  failed: { tone: "danger", label: "Gagal" },
};

export function AdminStatusBadge({ status }: { readonly status: AdminStatus }) {
  const meta = STATUS_MAP[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
