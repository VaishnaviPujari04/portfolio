"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Extra offset for anchor jumps. Lenis already subtracts the page's
 * scroll-padding-top (5rem in globals.css, the fixed header), so none is needed.
 */
const HEADER_OFFSET = 0;

/** Smooth-scrolls to a "#id" on this page; returns false if it isn't here. */
export function smoothScrollTo(hash: string) {
  const target = document.querySelector(hash);
  if (!target) return false;
  if (window.__lenis) {
    window.__lenis.scrollTo(target as HTMLElement, { offset: HEADER_OFFSET, duration: 1.4 });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
  history.pushState(null, "", hash === "#top" ? location.pathname : hash);
  return true;
}

/**
 * Lenis inertia scrolling for the whole page. Turns itself off when the
 * visitor prefers reduced motion. Same-page anchor links (#id or /#id while
 * on /) glide to their section instead of jumping.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      wheelMultiplier: 1,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    window.__lenis = lenis;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) {
        return;
      }
      if (smoothScrollTo(decodeURIComponent(url.hash))) e.preventDefault();
    };
    // Capture phase: runs before next/link's own handler, which then sees
    // defaultPrevented and leaves the scroll to Lenis.
    document.addEventListener("click", onClick, true);

    // Arriving from another page with a hash (e.g. /blog → /#work).
    if (location.hash) {
      const hash = location.hash;
      requestAnimationFrame(() => {
        const el = document.querySelector(hash);
        if (el) lenis.scrollTo(el as HTMLElement, { offset: HEADER_OFFSET, immediate: true });
      });
    }

    return () => {
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
      if (window.__lenis === lenis) window.__lenis = undefined;
    };
  }, []);

  return null;
}
