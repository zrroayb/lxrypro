/**
 * All motion for the site, in one framework-free module, started by components/Motion.tsx.
 *
 * Pages only carry data-attributes:
 *  data-story    the 3D story: [data-stage] sticks to the screen, [data-scene] are its chapters,
 *                [data-beat="in,out"] are texts shown in that scroll share of their chapter
 *  data-fade     quiet fade when an element comes into view
 *
 * Without WebGL, on weak devices and with "reduce motion", the "live" class is missing from <html>
 * and the same markup reads as a page of still pictures.
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";
import type { Stage, StageOptions } from "../three/stage";

export type MotionDeps = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  Lenis: typeof LenisType;
  /** three.js and the scenes; fetched only after text and first picture are on screen */
  loadStage: () => Promise<typeof import("../three/stage")>;
  colors: StageOptions["colors"];
};

type Cleanup = () => void;
declare global {
  interface Window {
    /** set by scripts/stills.cjs and recordings: run the 3D on any renderer at full quality */
    __forceGL?: boolean;
    __stage?: Stage;
  }
}

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function startMotion(deps: MotionDeps): Cleanup {
  const root = document.documentElement;
  try {
    return run(deps);
  } catch (err) {
    root.classList.remove("live", "js"); // the page stays readable whatever happens here
    console.error(err);
    return () => {};
  }
}

function run({ gsap, ScrollTrigger, Lenis, loadStage, colors }: MotionDeps): Cleanup {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  gsap.registerPlugin(ScrollTrigger);
  const cleanups: Cleanup[] = [];

  const lenis = new Lenis({ lerp: 0.085, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const ctx = gsap.context(() => {
    $$("[data-fade]").forEach((el) => {
      gsap.to(el, { opacity: 1, duration: 1.1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
  });
  story(gsap, loadStage, colors, cleanups);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    ctx.revert();
    cleanups.forEach((f) => f());
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}

/** A software renderer counts as a weak device: it would show the 3D as a slide show. */
function canRun3D() {
  if (window.__forceGL) return true;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}

function story(gsap: MotionDeps["gsap"], loadStage: MotionDeps["loadStage"], colors: StageOptions["colors"], cleanups: Cleanup[]) {
  const root = document.documentElement, el = $("[data-story]"), host = $("[data-stage]");
  if (!el || !host || !root.classList.contains("live")) return;

  let stage: Stage | null = null, alive = true;
  const still = () => {
    // swap to the still pictures and stay at the same place in the story
    const box = el.getBoundingClientRect(), share = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
    alive = false;
    stage?.destroy();
    stage = null;
    gsap.ticker.remove(frame);
    root.classList.remove("live");
    if (box.top < 0 && box.bottom > 0) window.scrollTo(0, el.offsetTop + share * (el.offsetHeight - window.innerHeight));
  };

  const chapters = $$("[data-scene]", el).map((node) => ({
    length: Number(node.dataset.length),
    beats: $$("[data-beat]", node).map((b) => {
      const [a, z] = b.dataset.beat!.split(",").map(Number);
      return { b, a, z, on: false };
    }),
  }));
  const total = chapters.reduce((s, c) => s + c.length, 0);
  const title = $("[data-title]", el), hint = $("[data-hint]", el);

  // texts stand still; they only fade, and never two at once
  let top = 0, height = 1, view = 1;
  const measure = () => {
    view = window.innerHeight;
    top = el.getBoundingClientRect().top + window.scrollY;
    height = Math.max(1, el.offsetHeight - view);
  };
  measure();
  window.addEventListener("resize", measure);
  cleanups.push(() => window.removeEventListener("resize", measure));

  function frame() {
    if (!alive) return;
    const y = clamp((window.scrollY - top) / height);
    let rest = y * total, i = 0;
    while (i < chapters.length - 1 && rest > chapters[i].length) rest -= chapters[i++].length;
    const share = clamp(rest / chapters[i].length);
    chapters.forEach((c, n) =>
      c.beats.forEach((t) => {
        const on = n === i && share >= t.a && share < t.z;
        if (on !== t.on) {
          t.on = on;
          t.b.classList.toggle("is-on", on);
        }
      }),
    );
    const start = i === 0 ? share : 1;
    if (title) title.style.opacity = String(1 - clamp((start - 0.42) / 0.3));
    if (hint) hint.style.opacity = String(1 - clamp(start / 0.15));
    stage?.scrollTo(i, share);
    stage?.tick(performance.now());
  }
  gsap.ticker.add(frame);
  cleanups.push(() => {
    alive = false;
    gsap.ticker.remove(frame);
    stage?.destroy();
  });

  const start = async () => {
    if (!alive) return;
    if (!canRun3D()) return still();
    const mobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    try {
      const { createStage } = await loadStage();
      if (!alive) return;
      const s = createStage({ host: host!, story: JSON.parse(el!.dataset.story!), colors, mobile, pictures: JSON.parse(el!.dataset.pictures ?? "[]"), fixedQuality: window.__forceGL, onTooSlow: still });
      stage = window.__stage = s;
    } catch (err) {
      console.error(err);
      return still();
    }
    // the strings draw themselves once; further down the page they are already there
    const clock = { v: window.scrollY > view * 0.4 ? 1 : 0 };
    stage.introTo(clock.v);
    frame();
    stage.renderNow();
    host!.classList.add("is-ready");
    if (clock.v < 1) {
      const tween = gsap.to(clock, { v: 1, duration: 2.6, delay: 0.5, ease: "power1.inOut", onUpdate: () => stage?.introTo(clock.v) });
      cleanups.push(() => tween.kill());
    }
    const seen = new IntersectionObserver(([e]) => stage?.setActive(e.isIntersecting));
    seen.observe(el!);
    cleanups.push(() => seen.disconnect());
    if (window.matchMedia("(hover: hover)").matches) {
      const move = (e: PointerEvent) => stage?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      window.addEventListener("pointermove", move, { passive: true });
      cleanups.push(() => window.removeEventListener("pointermove", move));
    }
  };
  // first paint first
  const idle = () => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => void start(), { timeout: 1200 });
    else window.setTimeout(() => void start(), 200);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
