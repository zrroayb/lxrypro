/* Plain-script port of components/Motion.tsx for the static preview (no Next.js runtime). */
{
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger || !window.Lenis) {
    root.classList.remove("js"); // show everything if motion can't run
  } else {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new window.Lenis({ lerp: 0.085, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) lenis.scrollTo(target, { immediate: true });

    const all = (sel) => Array.from(document.querySelectorAll(sel));

    all("[data-zoom]").forEach((el) => {
      gsap.fromTo(el, { scale: 1.14 }, { scale: 1.03, duration: 3.4, ease: "power2.out" });
    });

    all("[data-reveal]").forEach((el) => {
      const inner = el.firstElementChild;
      if (!inner) return;
      gsap.to(inner, {
        y: 0,
        duration: 1.35,
        ease: "expo.out",
        delay: Number(el.dataset.delay || 0),
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    all("[data-fade]").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out",
        delay: Number(el.dataset.delay || 0),
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    all("[data-clip]").forEach((el) => {
      gsap.to(el, {
        clipPath: "inset(0% 0 0% 0)",
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    all("[data-parallax]").forEach((el) => {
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

    all("[data-count]").forEach((el) => {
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

    window.addEventListener("load", () => ScrollTrigger.refresh());
  }
}
