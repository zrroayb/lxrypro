/**
 * Full-screen projects: the page below is drawn over the resting picture like a curtain. The new picture hardly moves,
 * only its edge does, and the picture under it gets darker. Markup: components/Home.tsx, [data-panels].
 */
export function startPanels(el: HTMLElement): () => void {
  const list = [...el.querySelectorAll<HTMLElement>(".panel")], abort = new AbortController();
  const before = document.querySelector<HTMLElement>("[data-picture] .panel"), after = el.nextElementSibling as HTMLElement | null;
  const all = [...(before ? [before] : []), ...list];
  let raf = 0;
  const draw = () => {
    raf = 0;
    const h = window.innerHeight;
    all.forEach((p, i) => {
      const next = all[i + 1] ?? after, own = list.includes(p) ? Math.max(0, p.getBoundingClientRect().top) : 0;
      const cover = next ? 1 - Math.min(1, Math.max(0, next.getBoundingClientRect().top / h)) : 0;
      if (own >= h || (cover >= 1 && p.style.getPropertyValue("--cover") === "1")) return;
      p.style.setProperty("--move", `${(-own * 0.72).toFixed(1)}px`);
      p.style.setProperty("--cover", cover.toFixed(3));
      p.classList.toggle("is-in", own < h * 0.12 && cover < 0.3);
    });
  };
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  window.addEventListener("scroll", wake, { signal: abort.signal, passive: true });
  window.addEventListener("resize", wake, { signal: abort.signal });
  draw();
  return () => (abort.abort(), cancelAnimationFrame(raf));
}
