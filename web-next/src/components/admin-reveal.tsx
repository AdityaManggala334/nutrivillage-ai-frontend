"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/**
 * Reveal masuk untuk halaman admin (Operate): halus, cepat, bermakna.
 * Satu momen animasi per halaman — konten naik + fade berurutan singkat.
 * Menghormati prefers-reduced-motion (langsung keadaan akhir).
 */

export function AdminReveal({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = el.querySelectorAll<HTMLElement>("[data-reveal]");
    if (reduce || targets.length === 0) {
      gsap.set(targets, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(targets, {
        opacity: 0,
        y: 10,
        duration: 0.28,
        stagger: 0.045,
        ease: "power1.out",
        clearProps: "all",
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
