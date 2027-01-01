/**
 * All motion for the site, in one framework-free module, started by components/Motion.tsx.
 *
 * Pages only carry data-attributes:
 *  data-dark     the header lies open over this part; its text turns light, unless the value is "plain"; "hour": light in the evening and at night only
 *  data-rise     the first screen, a short drone film (film.ts)
 *  data-show     house models side by side (show.ts)
 *  data-gate     the arches of the logo as a wall; the page walks through (gate.ts)
 *  data-turn     a house model that turns with the page and by hand (turn.ts)
 *  data-walk     the cover of a project page walks into the house with one scroll (walk.ts)
 *  data-day-night  one view by day and by night with a line to move (daynight.ts)
 *  data-deep     frame of a picture that moves a little slower than the page
 *  data-wall     the long wall of the home page, to drag sideways (wall.ts)
 *  data-grow     link to a project: its picture grows into the opening of that page
 *  data-hours    morning, noon, evening or night: colours, models and pictures of the whole site
 *  data-cursor   with a mouse a soft knob goes along with the pointer here and says what a press does (hint.ts)
 *  data-head     header; leaves while scrolling down, comes back while scrolling up
 *  data-reach    call, WhatsApp and write at hand on phones, except where the page itself shows them (.show, .end, data-away)
 *  data-homes    our houses with buttons that show one status at a time
 *  data-way      a sample number: says so instead of calling
 *  data-demo-form  answers on the page, sends nothing
 *  data-fade     quiet fade when an element comes into view
 *
 * With data saving, on weak devices and with "reduce motion", the "live" class is missing from <html>
 * and the same markup reads as a page with a plain row of house pictures.
 */
import { hourNow, modeOf, type Hour } from "@/lib/hours";
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";
import { startWall } from "./wall";
import { startShow } from "./show";
import { startFilm } from "./film";
import { startGate } from "./gate";
import { startTurn } from "./turn";
import { startDayNight } from "./daynight";
import { HEAD } from "@/lib/theme";
import { startWalk } from "./walk";
import { startCursor } from "./hint";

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
  // should something have changed the page before it started, React builds it anew and <html> has lost what was decided in the head
  if (!root.classList.contains("js")) { const again = document.createElement("script"); again.textContent = HEAD; document.head.append(again); again.remove(); }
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
  hourSwitch(cleanups);
  demoForm(cleanups);
  reach(cleanups);
  homes(cleanups);
  if (document.documentElement.classList.contains("live")) $$("[data-turn]").forEach((el) => cleanups.push(startTurn(el)));
  $$("[data-day-night]").forEach((el) => cleanups.push(startDayNight(el)));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => cleanups.forEach((f) => f());
  gsap.registerPlugin(ScrollTrigger);
  grow(gsap, cleanups);

  const lenis = new Lenis({ lerp: 0.13, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const ctx = gsap.context(() => {
    $$("[data-fade]").forEach((el) => {
      gsap.to(el, { opacity: 1, duration: 1.1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
    // pictures lie a little deeper than the page: they lag behind while scrolling by
    if (document.documentElement.classList.contains("live")) $$("[data-deep]").forEach((el) => {
      gsap.fromTo($$("img", el), { yPercent: -5.5 }, { yPercent: 5.5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
  const show = $("[data-show]");
  if (show && document.documentElement.classList.contains("live")) cleanups.push(startShow(show));
  const gate = $("[data-gate]"), rise = $("[data-rise]");
  if (gate && document.documentElement.classList.contains("live")) cleanups.push(startGate(gate));
  if (rise && document.documentElement.classList.contains("live")) cleanups.push(startFilm(rise));
  const walk = $("[data-walk]");
  if (walk && document.documentElement.classList.contains("live")) cleanups.push(startWalk(walk));
  if (document.documentElement.classList.contains("live")) cleanups.push(startCursor());
  const wall = $("[data-wall]");
  if (wall && document.documentElement.classList.contains("live")) cleanups.push(startWall(wall));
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
  const dark = $$("[data-dark]");
  const over = () => {
    const y = head.offsetHeight / 2;
    const now = dark.find((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    head.classList.toggle("is-over", !!now);
    head.classList.toggle("is-light", !!now && now.dataset.dark !== "plain" && (now.dataset.dark !== "hour" || document.documentElement.dataset.mode !== "day"));
  };
  // out of the way while reading on, back with the first scroll upwards
  let last = window.scrollY;
  const scroll = () => {
    const y = window.scrollY;
    if (Math.abs(y - last) > 6 || y < 80) head.classList.toggle("is-away", y > last && y > 80 && !menu?.open), (last = y);
    if (dark.length) over();
  };
  scroll();
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("mode", over);
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu?.open) {
      menu.open = false;
      $("summary", menu)?.focus();
    }
  };
  document.addEventListener("keydown", key);
  cleanups.push(() => {
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("mode", over);
    document.removeEventListener("keydown", key);
  });
}

/** Morning, noon, evening or night for the whole site: by the visitor's clock, or chosen by hand (components/Hours.tsx). The colours are in site.config.ts, <html data-hour> switches them; a choice stays in this browser. */
function hourSwitch(cleanups: Cleanup[]) {
  const root = document.documentElement, box = $("[data-hours]"), stop = new AbortController(), { signal } = stop;
  const chosen = () => { try { return localStorage.getItem("hour"); } catch { return null; } };
  const mark = () => {
    const now = hourNow();
    if (box) $$("label", box).forEach((l) => {
      const input = $<HTMLInputElement>("input", l)!, is = l.dataset.for === now;
      input.checked = input.value === root.dataset.hour;
      l.toggleAttribute("data-now", is);
      const word = $(`b[data-for=${l.dataset.for}]`, box)!.textContent!;
      l.title = is ? `${word} (${box.dataset.nowWord})` : word;
    });
  };
  const change = (hour: Hour, picked = false) => {
    // the first screen stays with its sunset until a time is picked by hand
    const pick = () => { if (picked) root.dataset.picked = "", window.dispatchEvent(new Event("picked")); };
    if (hour === root.dataset.hour) return mark(), pick();
    const turn = async () => {
      root.dataset.hour = hour;
      root.dataset.mode = modeOf(hour);
      mark();
      window.dispatchEvent(new Event("mode"));
      pick();
      // the pictures on the screen come along, unless they take too long
      const seen = $$<HTMLImageElement>("img").filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < window.innerHeight; });
      seen.forEach((i) => { i.loading = "eager"; });
      await Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 700))]);
    };
    if (document.startViewTransition && !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(turn).finished.catch(() => {}); else void turn();
  };
  box?.addEventListener("change", (e) => {
    const hour = (e.target as HTMLInputElement).value as Hour;
    // choosing what the clock says anyway means: go with the clock again
    try { if (hour === hourNow()) localStorage.removeItem("hour"); else localStorage.setItem("hour", hour); } catch {}
    change(hour, true);
  }, { signal });
  // pressing the one already marked changes nothing in the page, but the first screen may still show its sunset
  box?.addEventListener("click", (e) => { const i = e.target as HTMLInputElement; if (i.matches("input") && i.value === root.dataset.hour) change(i.value as Hour, true); }, { signal });
  // the page stays open and the hour passes
  const pass = () => { if (!document.hidden) (chosen() ? mark() : change(hourNow())); }, timer = window.setInterval(pass, 60000);
  document.addEventListener("visibilitychange", pass, { signal });
  mark();
  cleanups.push(() => { stop.abort(); clearInterval(timer); });
}

function homes(cleanups: Cleanup[]) {
  const box = $("[data-homes]"), stop = new AbortController(), { signal } = stop;
  if (box) $$("[data-pick]", box).forEach((b) => b.addEventListener("click", () => {
    $$("[data-pick]", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$("[data-status]", box).forEach((h) => { h.hidden = !!b.dataset.pick && h.dataset.status !== b.dataset.pick; });
  }, { signal }));
  // floor plans: a room and its line in the list light up together
  $$("[data-plan]").forEach((plan) => {
    const mark = (e: Event) => { const at = (e.target as Element).closest<HTMLElement>("[data-room]")?.dataset.room; plan.querySelectorAll<HTMLElement>("[data-room]").forEach((x) => x.classList.toggle("is-on", x.dataset.room === at)); };
    for (const type of ["pointerover", "pointerleave", "click"]) plan.addEventListener(type, mark, { signal });
  });
  // on the contact page a press on the sample number says that it is one
  const note = $("[data-sample]"), say = () => { if (note) note.textContent = note.dataset.sample!, note.classList.add("is-said"); };
  if (note) $$("[data-way]", note.parentElement!).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); say(); }, { signal }));
  cleanups.push(() => stop.abort());
}

/** The button stays out of the way on the first screen and where the page itself asks to write. */
function reach(cleanups: Cleanup[]) {
  const button = $("[data-reach]"), away = $$(".rise, .show, .end, .foot, [data-away]");
  if (!button) return;
  const seen = new Set<Element>(), watch = new IntersectionObserver((list) => { list.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); button.classList.toggle("is-on", !seen.size); }, { threshold: 0.12 });
  away.forEach((a) => watch.observe(a));
  cleanups.push(() => watch.disconnect());
}

function demoForm(cleanups: Cleanup[]) {
  const form = $<HTMLFormElement>("[data-demo-form]"), result = form && $("[data-result]", form);
  if (!form || !result) return;
  // "ask about this house" brings the house along in the address
  const house = $<HTMLSelectElement>("[data-house]", form), wish = new URLSearchParams(window.location.search).get("ev");
  if (house && wish && [...house.options].some((o) => o.value === wish)) house.value = wish;
  const submit = (e: Event) => {
    e.preventDefault();
    const bad = $$<HTMLInputElement>("input", form).filter((i) => {
      const v = i.value.trim(), wrong = i.type === "checkbox" ? !i.checked : !v || ("reachable" in i.dataset && !/^\S+@\S+\.\S+$/.test(v) && v.replace(/\D/g, "").length < 7);
      i.setAttribute("aria-invalid", String(wrong));
      return wrong;
    });
    result.textContent = (!bad.length ? form.dataset.sent : bad[0].type === "checkbox" ? form.dataset.unread : form.dataset.missing) ?? "";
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
    const own = $$<HTMLImageElement>("img", link).find((i) => i.offsetWidth);
    const src = own && fitting(own.src), from = own?.getBoundingClientRect();
    if (!src || !from || from.width < 1) return;
    e.preventDefault();
    const to = link.href, go = () => window.location.assign(to);
    layer = document.createElement("div");
    layer.className = `grow ${link.dataset.grow}`;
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
