"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Sticky pintar untuk panel yang bisa lebih tinggi dari layar.
 *
 * Kartu pendek menempel di atas dengan jarak `gap`. Kartu yang lebih tinggi
 * dari viewport memakai `top` negatif, sehingga bagian bawahnya berhenti
 * tepat `gap` dari dasar layar. Karena hanya satu nilai yang dihitung,
 * gerak naik dan turun tetap simetris tanpa lompatan.
 */
export function useSmartSticky<T extends HTMLElement>(gap = 24) {
  const ref = useRef<T | null>(null);
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const measure = () => {
      setTop(Math.min(gap, window.innerHeight - node.offsetHeight - gap));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [gap]);

  return { ref, top };
}
