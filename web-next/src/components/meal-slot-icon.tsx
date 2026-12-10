import { Apple, Cookie, Moon, Sunrise, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MealSlot } from "@/schemas/domain";

/**
 * Ikon slot makan sebagai SVG (bukan emoji) supaya warnanya mengikuti tema
 * dan bentuknya sama di semua perangkat.
 */
const SLOT_ICONS: Readonly<Record<MealSlot, LucideIcon>> = {
  sarapan: Sunrise,
  "selingan-pagi": Apple,
  "makan-siang": UtensilsCrossed,
  "selingan-sore": Cookie,
  "makan-malam": Moon,
};

export interface MealSlotIconProps {
  readonly slot: MealSlot;
  readonly className?: string;
}

/** Ikon dekoratif: selalu mendampingi label teks, jadi tidak perlu nama aksesibel. */
export function MealSlotIcon({ slot, className }: MealSlotIconProps) {
  const Icon = SLOT_ICONS[slot];
  return <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", className)} />;
}
