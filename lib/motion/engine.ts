/**
 * All motion for the site, in one framework-free module, started by components/Motion.tsx.
 *
 * Pages only carry data-attributes:
 *  data-story    the scroll film: [data-stage] sticks to the screen, [data-scene] are its chapters,
 *                [data-beat="in,out"] are texts shown in that scroll share of their chapter
 *  data-grow     link to a project: its picture grows into the opening of that page
 *  data-head     header that comes back when scrolling up
 *  data-demo-form  answers on the page, sends nothing
 *  data-fade     quiet fade when an element comes into view
 *
 * With data saving, on weak devices and with "reduce motion", the "live" class is missing from <html>
 * and the same markup reads as a page of still pictures.
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";
import { createFilm, type Film, type FilmInfo } from "./film";

export type MotionDeps = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  Lenis: typeof LenisType;
};

type Cleanup = () => void;
declare global {
  interface Window {
    __film?: Film;
  }
}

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
  story(gsap, cleanups);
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
  let last = window.scrollY, turn = last;
  const scroll = () => {
    const y = window.scrollY;
    if (y > last !== last > turn) turn = last; // direction changed
    if (y < 120) head.classList.remove("is-back");
    else if (y < turn - 40) head.classList.add("is-back");
    else if (y > turn + 10 && !menu?.open) head.classList.remove("is-back");
    last = y;
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu?.open) {
      menu.open = false;
      $("summary", menu)?.focus();
    }
  };
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("keydown", key);
  cleanups.push(() => {
    window.removeEventListener("scroll", scroll);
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
    const own = $<HTMLImageElement>("img", link), film = window.__film, i = Number(link.dataset.pane ?? -1);
    const any = own ?? $<HTMLImageElement>("img", link.closest("[data-beat]") ?? document), src = any && fitting(any.src);
    let from: { left: number; top: number; width: number; height: number } | null = own?.getBoundingClientRect() ?? null;
    if (!from && document.documentElement.classList.contains("live")) from = film?.paneRect(i) ?? null;
    if (!from) from = $<HTMLImageElement>("img", link.closest("[data-beat]") ?? document)?.getBoundingClientRect() ?? null;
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

function story(gsap: MotionDeps["gsap"], cleanups: Cleanup[]) {
  const root = document.documentElement, el = $("[data-story]"), host = $("[data-stage]");
  if (!el || !host || !root.classList.contains("live")) return;

  let film: Film | null = null, alive = true;
  const still = () => {
    // swap to the still pictures and stay at the same place in the story
    const box = el.getBoundingClientRect(), share = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
    alive = false;
    film?.destroy();
    film = null;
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
  const paneLink = $<HTMLAnchorElement>("[data-pane-link]", el), links = $$<HTMLAnchorElement>("a[data-pane]", el);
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
    film?.scrollTo(i, share);
    film?.tick();
    if (paneLink) {
      // the picture on the wall itself can be clicked while its text is on screen
      const n = links.findIndex((a) => a.closest("[data-beat]")?.classList.contains("is-on")), r = n < 0 ? null : film?.paneRect(n);
      paneLink.style.display = r ? "block" : "none";
      if (r) {
        Object.assign(paneLink.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        if (paneLink.dataset.for !== String(n)) {
          paneLink.dataset.for = String(n);
          paneLink.href = links[n].href;
        }
      }
    }
  }
  const viaPane = (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    links[Number(paneLink!.dataset.for)]?.click();
  };
  paneLink?.addEventListener("click", viaPane);
  cleanups.push(() => paneLink?.removeEventListener("click", viaPane));
  gsap.ticker.add(frame);
  cleanups.push(() => {
    alive = false;
    gsap.ticker.remove(frame);
    film?.destroy();
  });

  const start = () => {
    if (!alive) return;
    // an upright screen gets its own film, framed for it
    const tall = window.innerWidth / window.innerHeight < 0.8, data = JSON.parse(el!.dataset.film!) as { path: string; views: Record<"desktop" | "phone", FilmInfo> }, view = tall ? "phone" : "desktop";
    film = window.__film = createFilm({ host: host!, path: `${data.path}/${view}`, info: data.views[view], scenes: JSON.parse(el!.dataset.story!), onReady: () => host!.classList.add("is-ready"), onFail: still });
    frame();
  };
  // first paint first
  const idle = () => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => start(), { timeout: 1200 });
    else window.setTimeout(() => start(), 200);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
