import Image from "next/image";

/** Logo NutriVillage AI (NV + daun + kilau). Dekoratif karena teks brand ada di sebelahnya. */
export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <Image
      src="/nutrivillage-logo.png"
      alt=""
      width={913}
      height={940}
      className={`${className} object-contain`}
    />
  );
}

/** Logo lengkap: mark + "NutriVillage" hijau + "AI" dalam kotak kuning, rata bawah di samping mark. */
export function BrandLogo({
  markClassName = "h-9 w-9",
  textClassName = "text-base",
  onDark = false,
  subtitle,
  className = "",
}: {
  markClassName?: string;
  textClassName?: string;
  onDark?: boolean;
  subtitle?: string;
  className?: string;
}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <BrandMark className={markClassName} />
      <span className="flex flex-col">
        <span
          className={`flex translate-y-[5px] items-center gap-1.5 font-bold leading-none ${
            onDark ? "text-white" : "text-black dark:text-white"
          } ${textClassName}`}
        >
          NutriVillage
          <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold leading-none text-black">
            AI
          </span>
        </span>
        {subtitle ? <span className="mt-1 text-[11px] text-stone-400">{subtitle}</span> : null}
      </span>
    </span>
  );
}
