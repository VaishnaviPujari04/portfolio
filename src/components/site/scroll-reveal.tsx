"use client";

import { animate } from "animejs";
import { useEffect } from "react";

/**
 * Reveals every [data-reveal] element with anime.js as it enters the
 * viewport. Set data-reveal-delay (ms) on an element to stagger a list.
 * Mounted once per page; renders nothing.
 */
export function ScrollReveal() {
  useEffect(() => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      for (const el of els) el.style.opacity = "1";
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          animate(el, {
            opacity: [0, 1],
            translateY: [18, 0],
            filter: ["blur(4px)", "blur(0px)"],
            duration: 700,
            delay: Number(el.dataset.revealDelay ?? 0),
            ease: "outExpo",
          });
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);

  return null;
}
