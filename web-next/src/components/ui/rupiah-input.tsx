"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { fieldBase } from "./input";

/** Ubah digit menjadi format ribuan Indonesia: "50000" -> "50.000". */
export const formatRibuan = (digits: string): string =>
  digits.replace(/\D/g, "").replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export interface RupiahInputProps
  extends Omit<ComponentProps<"input">, "type" | "value" | "onChange"> {
  /** Nilai mentah berupa digit, mis. "50000". */
  readonly value: string;
  readonly onChange: (digits: string) => void;
  readonly invalid?: boolean;
}

/**
 * Input nominal Rupiah: awalan "Rp." di dalam field dan pemisah ribuan,
 * supaya pengguna tidak salah menghitung nol. Nilai yang disimpan tetap digit
 * polos agar schema `z.coerce.number()` membacanya sebagai 50000, bukan 50.
 */
export function RupiahInput({
  value,
  onChange,
  invalid = false,
  className,
  ...props
}: RupiahInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-medium text-stone-500 dark:text-stone-400"
      >
        Rp.
      </span>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatRibuan(value)}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
        aria-invalid={invalid || undefined}
        className={cn(
          fieldBase,
          "pl-12 tabular-nums",
          invalid
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/30"
            : "border-stone-300 dark:border-stone-700",
          className,
        )}
      />
    </div>
  );
}
