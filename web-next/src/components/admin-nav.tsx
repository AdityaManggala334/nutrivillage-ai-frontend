"use client";

import {
  CalendarRange,
  LayoutDashboard,
  Leaf,
  ListTree,
  MapPin,
  Salad,
  School,
  ScrollText,
  ShieldAlert,
  Tags,
  Upload,
  UserCog,
  Utensils,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminUsers } from "@/hooks/use-admin-users";
import { useBudgetPolicies } from "@/hooks/use-schools";
import { useMasterList } from "@/hooks/use-master";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "Utama",
    links: [{ href: "/admin", label: "Dasbor", icon: LayoutDashboard }],
  },
  {
    title: "Data Master",
    links: [
      { href: "/admin/bahan", label: "Bahan Pangan", icon: Salad },
      { href: "/admin/nutrisi", label: "Nutrisi", icon: ListTree },
      { href: "/admin/menu", label: "Menu & Resep", icon: ScrollText },
      { href: "/admin/musim", label: "Musim", icon: CalendarRange },
      { href: "/admin/lokal", label: "Komoditas Lokal", icon: MapPin },
    ],
  },
  {
    title: "Harga & Pengambil Harga",
    links: [
      { href: "/admin/harga", label: "Verifikasi Harga", icon: Tags },
      { href: "/admin/harga-siap-santap", label: "Harga Siap Santap", icon: Utensils },
      { href: "/admin/impor", label: "Impor Dataset", icon: Upload },
      { href: "/admin/anggaran", label: "Kebijakan Anggaran", icon: Wallet },
      { href: "/admin/monitoring", label: "Pemantauan Pengambil Harga", icon: Leaf },
    ],
  },
  {
    title: "Keamanan Pangan",
    links: [
      { href: "/admin/keamanan-pangan", label: "Informasi Keamanan", icon: ShieldAlert },
      { href: "/admin/artikel", label: "Artikel Gizi", icon: ScrollText },
    ],
  },
  {
    title: "Pengguna & Referensi",
    links: [
      { href: "/admin/pengguna", label: "Kelola Pengguna", icon: UserCog },
      { href: "/admin/sekolah", label: "Data Sekolah", icon: School },
    ],
  },
] as const;

export interface AdminNavProps {
  readonly orientation?: "vertical" | "horizontal";
}

/** Navigasi panel admin (FR-22 s.d. FR-34). */
export function AdminNav({ orientation = "vertical" }: AdminNavProps) {
  const pathname = usePathname();
  const isHorizontal = orientation === "horizontal";

  // Jumlah pekerjaan menunggu per item nav (badge angka merah).
  const pricesQuery = useMasterList("prices");
  const safetyQuery = useMasterList("food-safety");
  const usersQuery = useAdminUsers();
  const budgetQuery = useBudgetPolicies();

  const badge = (href: string): number | null => {
    if (href === "/admin/harga") {
      return (pricesQuery.data ?? []).filter((r) => r.status === "pending").length || null;
    }
    if (href === "/admin/keamanan-pangan") {
      return (
        (safetyQuery.data ?? []).filter((r) => r.verification === "pending").length || null
      );
    }
    if (href === "/admin/pengguna") {
      return (
        (usersQuery.data ?? []).filter(
          (u) => u.role === "petugas_sppg" && !u.isActive,
        ).length || null
      );
    }
    if (href === "/admin/anggaran") {
      return (
        (budgetQuery.data ?? []).filter(
          (b) => b.amountPerPortion === null || !b.verified,
        ).length || null
      );
    }
    return null;
  };

  return (
    <div className={cn(isHorizontal ? "flex gap-5 overflow-x-auto pb-1" : "space-y-5")}>
      {GROUPS.map((group) => (
        <div key={group.title} className={cn(isHorizontal && "shrink-0")}>
          <p
            className={cn(
              "text-[10px] font-bold tracking-wider text-stone-500 uppercase",
              isHorizontal ? "mb-1 px-3" : "mb-2 px-3",
            )}
          >
            {group.title}
          </p>
          <div className={cn("flex gap-1", isHorizontal ? "flex-row" : "flex-col")}>
            {group.links.map((item) => {
              const isActive =
                item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              const Icon = item.icon;
              const jumlah = badge(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition",
                    isActive
                      ? "bg-brand-700 text-white shadow-sm shadow-brand-900/30"
                      : "text-stone-400 hover:bg-stone-800 hover:text-white",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                  {jumlah !== null ? (
                    <span
                      className={cn(
                        "ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                        isActive
                          ? "bg-white text-brand-700"
                          : "bg-red-500 text-white",
                      )}
                    >
                      {jumlah}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
