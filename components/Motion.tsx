"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * One place for all motion. Pages only carry data-attributes:
 *  data-reveal  heading line rises out of a mask (child <span>)
 *  data-fade    text block fades up
 *  data-clip    image opens from a horizontal band
 *  data-zoom    full-bleed image settles from a slow push-in
 *  data-parallax image drifts against the scroll (needs an overflow-hidden parent)
 *  data-count   number counts up (data-to, data-locale)
 * Nothing bounces; everything eases out and settles.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.085, anchors: true });
    const target = window.location.hash ? document.querySelector<HTMLElement>(window.location.hash) : null;
    lenis.scrollTo(target ?? 0, { immediate: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
        gsap.fromTo(el, { scale: 1.14 }, { scale: 1.03, duration: 3.4, ease: "power2.out" });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const inner = el.firstElementChild;
        if (!inner) return;
        gsap.to(inner, {
          y: 0,
          duration: 1.35,
          ease: "expo.out",
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: "power3.out",
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        gsap.to(el, {
          clipPath: "inset(0% 0 0% 0)",
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5, scale: 1.12 },
          {
            yPercent: 5,
            scale: 1.12,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const to = Number(el.dataset.to);
        const fmt = new Intl.NumberFormat(el.dataset.locale);
        const state = { v: 0 };
        el.textContent = fmt.format(0);
        gsap.to(state, {
          v: to,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = fmt.format(Math.round(state.v));
          },
        });
      });
    });

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [pathname]);

  return null;
}
