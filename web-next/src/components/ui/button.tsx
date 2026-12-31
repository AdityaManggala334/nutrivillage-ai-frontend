import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[.97] disabled:pointer-events-none disabled:opacity-60 dark:focus-visible:ring-offset-stone-950",
  {
    variants: {
      intent: {
        primary: "bg-brand-700 text-white shadow-sm hover:bg-brand-800 active:bg-brand-900",
        secondary:
          "bg-white text-brand-700 ring-1 ring-brand-200 ring-inset hover:bg-brand-50 active:bg-brand-100 dark:bg-stone-900 dark:text-brand-300 dark:ring-brand-800",
        ghost:
          "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800",
        harvest:
          // Warna teks literal: pemetaan tema gelap mengubah `text-harvest-900`
          // menjadi kuning terang di atas latar kuning, sehingga tak terbaca.
          "bg-harvest-400 text-[#78350f] hover:bg-harvest-300 active:bg-harvest-500",
        danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
        outline:
          "border border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export interface ButtonProps
  extends ComponentProps<"button">,
    ButtonVariants {
  readonly loading?: boolean;
}

/** Komponen tombol reusable (Modul 5). RSC-safe: tidak memakai hook. */
export function Button({
  className,
  intent,
  size,
  fullWidth,
  loading = false,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn("relative", buttonVariants({ intent, size, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center gap-2",
          loading && "opacity-0",
        )}
      >
        {children}
      </span>
      {loading ? (
        <span className="pointer-events-none absolute inset-0 inline-flex items-center justify-center">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
}
