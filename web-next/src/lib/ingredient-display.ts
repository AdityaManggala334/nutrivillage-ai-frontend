/** Tampilan bahan belanja: label kategori, warna badge, dan kunci ikon (tanpa emoji). */

export interface TampilanBahan {
  readonly label: string;
  readonly badgeClass: string;
  readonly icon: string;
}

const BADGE: Readonly<Record<string, string>> = {
  Protein: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  Nabati: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  Karbo: "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  Sayur: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  Buah: "bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300",
  Bumbu: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  Lemak: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  Pokok: "bg-yellow-50 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-200",
  Minyak: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  Cairan: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  Bahan: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const ICON_DEFAULT: Readonly<Record<string, string>> = {
  Protein: "protein",
  Nabati: "bean",
  Karbo: "wheat",
  Sayur: "salad",
  Buah: "apple",
  Bumbu: "leaf",
  Lemak: "nut",
  Pokok: "wheat",
  Minyak: "flame",
  Cairan: "droplet",
  Bahan: "utensils",
};

const ICON_KEYWORDS: ReadonlyArray<readonly [RegExp, string]> = [
  [/santan|kelapa/, "nut"],
  [/minyak/, "flame"],
  [/\bair\b/, "droplet"],
  [/telur/, "egg"],
  [/susu/, "milk"],
  [/tempe|tahu/, "bean"],
  [/\bayam\b/, "chicken"],
  [/daging|sapi|kambing/, "meat"],
  [/\bikan|lele|teri|bandeng|kembung|tongkol|tuna|cakalang/, "fish"],
  [/udang|petis|kerang|cumi/, "shrimp"],
  [/beras|nasi/, "wheat"],
  [/jagung/, "wheat"],
  [/tepung|gaplek|terigu|bihun|mie|mi\b/, "wheat"],
  [/kentang|singkong|ubi|tiwul/, "wheat"],
  [/wortel/, "carrot"],
  [/tomat|jeruk|semangka|melon|mangga|pepaya|nanas|alpukat/, "citrus"],
  [/cabai|cabe/, "flame"],
  [/bawang|jahe|kunyit|kencur|lengkuas|temu/, "leaf"],
  [/garam/, "salt"],
  [/gula/, "candy"],
  [/pisang/, "banana"],
  [/apel|jambu|rambutan|manggis|kelengkeng|sirsak|belimbing|buah naga/, "apple"],
  [/ketumbar|kemiri|merica|jinten|kluwek|pala|cengkeh/, "nut"],
];

function labelKategori(nama: string, kategori?: string | null): string {
  const n = nama.toLowerCase();
  const k = (kategori ?? "").toLowerCase();

  if (/\bair\b/.test(n) && !/santan/.test(n)) return "Cairan";
  if (/minyak/.test(n)) return "Minyak";
  if (/santan|kelapa/.test(n)) return "Lemak";
  if (/tempe|tahu/.test(n)) return "Nabati";
  if (/\b(telur|susu|ayam|daging|sapi|ikan|teri|udang|petis|lele|bandeng|kembung|tongkol|tuna)\b/.test(n)) {
    return "Protein";
  }
  if (/beras|nasi/.test(n)) return "Pokok";
  if (/tepung|gaplek|terigu|bihun|\bmie\b|gula|kentang|singkong|\bubi\b|tiwul|jagung/.test(n)) return "Karbo";
  if (/bawang|cabai|cabe|garam|jahe|kunyit|kencur|lengkuas|temu|kemiri|ketumbar|merica|jinten|kluwek|asam|serai|seledri|kecap|terasi|bumbu/.test(n)) {
    return "Bumbu";
  }
  if (/pisang|jeruk|semangka|melon|mangga|pepaya|apel|alpukat|nanas|jambu|rambutan|manggis|kelengkeng|sirsak|belimbing|buah/.test(n)) {
    return "Buah";
  }
  if (/bayam|kangkung|sawi|selada|kol|kubis|buncis|labu|daun|sayur|taoge|mentimun|timun|wortel|tomat|kacang panjang/.test(n)) {
    return "Sayur";
  }
  if (k === "protein" || k === "susu") return "Protein";
  if (k === "pokok") return "Pokok";
  if (k === "sayur") return "Sayur";
  if (k === "buah") return "Buah";
  if (k === "bumbu") return "Bumbu";
  return "Bahan";
}

export function tampilanBahan(nama: string, kategori?: string | null): TampilanBahan {
  const label = labelKategori(nama, kategori);
  const n = nama.toLowerCase();
  const icon =
    ICON_KEYWORDS.find(([re]) => re.test(n))?.[1] ?? ICON_DEFAULT[label] ?? "utensils";
  return { label, badgeClass: BADGE[label] ?? "bg-slate-100 text-slate-600", icon };
}
