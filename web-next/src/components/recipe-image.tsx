"use client";

import { CookingPot, Egg, Fish, Leaf, Salad, Soup, UtensilsCrossed } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ImageTheme {
  readonly from: string;
  readonly to: string;
  readonly icon: typeof Salad;
}

const IMAGE_THEMES: Readonly<Record<string, ImageTheme>> = {
  pecel: { from: "from-brand-400", to: "to-brand-700", icon: Salad },
  lodeh: { from: "from-emerald-400", to: "to-teal-700", icon: Soup },
  oseng: { from: "from-lime-400", to: "to-green-700", icon: Leaf },
  sup: { from: "from-amber-300", to: "to-orange-600", icon: CookingPot },
  "tahu-telur": { from: "from-yellow-300", to: "to-amber-600", icon: Egg },
  pepes: { from: "from-teal-300", to: "to-cyan-700", icon: Fish },
  urap: { from: "from-green-300", to: "to-emerald-700", icon: Salad },
  buntil: { from: "from-lime-300", to: "to-green-800", icon: Leaf },
};

const FALLBACK: ImageTheme = { from: "from-stone-300", to: "to-stone-600", icon: UtensilsCrossed };

export interface RecipeImageProps {
  readonly imageKey: string;
  readonly imageUrl?: string | null;
  readonly alt: string;
  readonly className?: string;
  readonly priority?: boolean;
}

/** Foto menu dengan fallback gradien bila URL gagal dimuat atau kosong. */
export function RecipeImage({
  imageKey,
  imageUrl,
  alt,
  className,
  priority = false,
}: RecipeImageProps) {
  const theme = IMAGE_THEMES[imageKey] ?? FALLBACK;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={priority}
          onError={() => setFailedUrl(imageUrl)}
        />
      </div>
    );
  }

  const Icon = theme.icon;
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br",
        theme.from,
        theme.to,
        className,
      )}
    >
      <Icon className="size-14 text-white/85 drop-shadow-sm" strokeWidth={1.5} aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_55%)]"
      />
      {priority ? <span className="sr-only">{alt}</span> : null}
    </div>
  );
}
