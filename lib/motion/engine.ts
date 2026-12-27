/**
 * All motion for the site, in one framework-free module, started by components/Motion.tsx.
 *
 * Pages only carry data-attributes:
 *  data-opening  first screen of the home page (opening.ts)
 *  data-slices   row of buttons, one of them open
 *  data-bow      arch with a second picture: on hover in CSS, on touch screens while it passes the middle
 *  data-grow     link to a project: its picture grows into the opening of that page
 *  data-head     header, stays at the top
 *  data-demo-form  answers on the page, sends nothing
 *  data-fade     quiet fade when an element comes into view
 *
 * With data saving, on weak devices and with "reduce motion", the "live" class is missing from <html>
 * and the same markup reads as a page without the opening film.
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";
import { startOpening } from "./opening";

export type MotionDeps = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  Lenis: typeof LenisType;
};

type Cleanup = () => void;

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
/** phones get the smaller file, like <Picture> in components/Picture.tsx */
const fitting = (src: string) => (window.matchMedia("(max-width: 767px)").matches ? src.replace(/(-small)?\.webp$/, "-small.webp") : src);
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

function run({ gsap, ScrollTrigger, Lenis }: MotionDeps): Cleanup {
  const cleanups: Cleanup[] = [];
  header(cleanups);
  demoForm(cleanups);
  slices(cleanups);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => cleanups.forEach((f) => f());
  gsap.registerPlugin(ScrollTrigger);
  grow(gsap, cleanups);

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
  const opening = $("[data-opening]");
  if (opening && document.documentElement.classList.contains("live")) cleanups.push(startOpening(opening, $("[data-head]")));
  bows(cleanups);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    ctx.revert();
    cleanups.forEach((f) => f());
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}

function header(cleanups: Cleanup[]) {
  const head = $("[data-head]"), menu = $<HTMLDetailsElement>("[data-menu]");
  if (!head) return;
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu?.open) {
      menu.open = false;
      $("summary", menu)?.focus();
    }
  };
  document.addEventListener("keydown", key);
  cleanups.push(() => {
    document.removeEventListener("keydown", key);
  });
}

function demoForm(cleanups: Cleanup[]) {
  const form = $<HTMLFormElement>("[data-demo-form]"), result = form && $("[data-result]", form);
  if (!form || !result) return;
  const submit = (e: Event) => {
    e.preventDefault();
    const bad = $$<HTMLInputElement>("input", form).filter((i) => {
      const wrong = !i.checkValidity() || !i.value.trim();
      i.setAttribute("aria-invalid", String(wrong));
      return wrong;
    });
    result.textContent = (bad.length ? form.dataset.missing : form.dataset.sent) ?? "";
    bad[0]?.focus();
  };
  form.addEventListener("submit", submit);
  cleanups.push(() => form.removeEventListener("submit", submit));
}

/** The picture leaves its place, becomes the opening picture of the project page, then that page loads underneath the same picture. */
function grow(gsap: MotionDeps["gsap"], cleanups: Cleanup[]) {
  let layer: HTMLElement | null = null;
  const click = (e: MouseEvent) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-grow]");
    if (!link || layer || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const own = $<HTMLImageElement>("img", link);
    const src = own && fitting(own.src), from = own?.getBoundingClientRect();
    if (!src || !from || from.width < 1) return;
    e.preventDefault();
    const to = link.href, go = () => window.location.assign(to);
    layer = document.createElement("div");
    layer.className = "grow";
    const img = new Image();
    img.src = src;
    img.alt = "";
    img.className = "hero";
    layer.append(img);
    document.body.append(layer);
    const end = img.getBoundingClientRect();
    gsap.timeline({ onComplete: go })
      .fromTo(layer, { backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: getComputedStyle(document.documentElement).backgroundColor, duration: 0.5, ease: "none" }, 0)
      .fromTo(img, { left: from.left, top: from.top, width: from.width, height: from.height }, { left: end.left, top: end.top, width: end.width, height: end.height, duration: 0.95, ease: "power3.inOut" }, 0);
  };
  // coming back with the browser's back button shows the page as it was left
  const show = () => {
    layer?.remove();
    layer = null;
  };
  document.addEventListener("click", click);
  window.addEventListener("pageshow", show);
  cleanups.push(() => {
    show();
    document.removeEventListener("click", click);
    window.removeEventListener("pageshow", show);
  });
}

/** One slice of the row is open. A mouse opens it by pointing, everything else by pressing. */
function slices(cleanups: Cleanup[]) {
  for (const row of $$("[data-slices]")) {
    const all = $$<HTMLButtonElement>("button", row);
    const open = (e: Event) => {
      const b = (e.target as Element).closest("button");
      if (b && (e.type === "click" || (e as PointerEvent).pointerType === "mouse")) all.forEach((x) => x.setAttribute("aria-expanded", String(x === b)));
    };
    row.addEventListener("click", open);
    row.addEventListener("pointerover", open);
    cleanups.push(() => (row.removeEventListener("click", open), row.removeEventListener("pointerover", open)));
  }
}

function bows(cleanups: Cleanup[]) {
  if (!window.matchMedia("(hover: none)").matches) return;
  const o = new IntersectionObserver((l) => l.forEach((e) => e.target.parentElement!.classList.toggle("is-on", e.isIntersecting)), { rootMargin: "-20% 0px -50% 0px" });
  $$("[data-bow] > div").forEach((el) => o.observe(el));
  cleanups.push(() => o.disconnect());
}
