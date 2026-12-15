/* Preview entry: the same engine as the site, fed with the CDN globals.
 * Bundled by scripts/build-preview.mjs into preview/assets/motion.js. */
import { startMotion, type MotionDeps } from "../../lib/motion/engine";

const w = window as unknown as Partial<MotionDeps>;
if (w.gsap && w.ScrollTrigger && w.Lenis) {
  startMotion({ gsap: w.gsap, ScrollTrigger: w.ScrollTrigger, Lenis: w.Lenis });
} else {
  // libraries did not load: show the page as plain HTML
  document.documentElement.classList.remove("js");
  document.querySelector("[data-preloader]")?.remove();
}
