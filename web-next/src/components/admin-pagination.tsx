"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui";

/** Pagination sederhana untuk tabel admin (client-side). */
export function AdminPagination({
  page,
  pageCount,
  onPageChange,
  total,
  shownFrom,
  shownTo,
}: {
  readonly page: number;
  readonly pageCount: number;
  readonly onPageChange: (page: number) => void;
  readonly total: number;
  readonly shownFrom: number;
  readonly shownTo: number;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav
      aria-label="Navigasi halaman tabel"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-sm dark:border-stone-800"
    >
      <p className="text-xs text-stone-500 dark:text-stone-400">
        Menampilkan {shownFrom}–{shownTo} dari {total} data
      </p>
      <div className="flex items-center gap-1">
        <Button
          intent="ghost"
          size="icon"
          className="size-8"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <span className="min-w-16 text-center text-xs font-medium text-stone-600 dark:text-stone-300">
          {page} / {pageCount}
        </span>
        <Button
          intent="ghost"
          size="icon"
          className="size-8"
          aria-label="Halaman berikutnya"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
