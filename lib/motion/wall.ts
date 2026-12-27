/**
 * The living-room wall goes on: scrolling down walks along it, past the framed photographs (public/home/duvar.webp).
 * The section is as tall as the wall is long (app/globals.css, .wall), so one screen of scroll is one screen of wall.
 */
export function startWall(el: HTMLElement): () => void {
  const strip = el.querySelector<HTMLElement>("[data-strip]")!, abort = new AbortController();
  let raf = 0;
  const draw = () => {
    raf = 0;
    const r = el.getBoundingClientRect(), room = r.height - window.innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, room)));
    strip.style.transform = `translate3d(${-p * (strip.offsetWidth - el.clientWidth)}px,0,0)`;
  };
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  window.addEventListener("scroll", wake, { signal: abort.signal, passive: true });
  window.addEventListener("resize", wake, { signal: abort.signal });
  draw();
  return () => (abort.abort(), cancelAnimationFrame(raf));
}
