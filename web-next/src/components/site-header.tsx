import Link from "next/link";
import { BrandLogo } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { ButtonLink } from "@/components/ui";

/** Header situs untuk halaman publik (landing, auth, onboarding) — FR-03. */
export function SiteHeader() {
  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0 border-b border-white/50 dark:border-white/10">
      <div className="app-container flex h-16 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg"
          aria-label="NutriVillage AI, kembali ke beranda"
        >
          <BrandLogo markClassName="h-9 w-9" />
        </Link>
        <nav aria-label="Navigasi utama" className="flex items-center gap-1">
          <ThemeToggle />
          <ButtonLink intent="ghost" size="sm" href="/katalog" className="hidden sm:inline-flex">
            Katalog
          </ButtonLink>
          <ButtonLink intent="ghost" size="sm" href="/artikel" className="hidden sm:inline-flex">
            Artikel
          </ButtonLink>
          <ButtonLink size="sm" href="/login">
            Masuk / Daftar
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
