/* Preview entry: the same engine as the site, fed with the CDN globals.
 * Bundled by scripts/build-preview.mjs into preview/assets/motion.js;
 * the 3D map (lib/map/scene.ts with three.js) is a separate file, assets/map.js, loaded on demand. */
import { startMotion, type MotionDeps } from "../../lib/motion/engine";

type MapModule = Awaited<ReturnType<NonNullable<MotionDeps["loadMap"]>>>;

// files are addressed from the preview root: this script lives in <root>/assets/
const here = (document.currentScript as HTMLScriptElement | null)?.src ?? "";
const root = here.replace(/assets\/motion\.js.*$/, "");

let mapModule: Promise<MapModule> | null = null;
const loadMap = () =>
  (mapModule ??= new Promise<MapModule>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `${root}assets/map.js`;
    s.onload = () => {
      const mod = (window as unknown as { BielMap?: MapModule }).BielMap;
      if (mod) resolve(mod);
      else reject(new Error("map.js did not load"));
    };
    s.onerror = () => reject(new Error("map.js did not load"));
    document.head.appendChild(s);
  }));

const w = window as unknown as Partial<MotionDeps>;
if (w.gsap && w.ScrollTrigger && w.Lenis) {
  startMotion({ gsap: w.gsap, ScrollTrigger: w.ScrollTrigger, Lenis: w.Lenis, loadMap, assetUrl: (src) => root + src.replace(/^\//, "") });
} else {
  // libraries did not load: show the page as plain HTML
  document.documentElement.classList.remove("js");
  document.querySelector("[data-preloader]")?.remove();
}
