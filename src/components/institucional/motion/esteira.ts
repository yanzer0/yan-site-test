// The movement of the ProfitizeBuild "Esteira" component, as delivered (step 4 of its prompt): two rows that slide in
// opposite directions with the scroll, 0.3 px sideways per px scrolled, plus a slow drift while the page is still.
// Each row holds its set three times and a positive modulo wraps it without a seam. Only transform, written straight
// to the row every frame; measured at start and on resize; the loop runs only while on screen.
//
// On a phone or any touch screen (round 31) the rows drift by a CSS animation instead: a frame loop tied to the scroll
// stutters there, because the page scrolls on the compositor while the loop waits for the main thread. The animation
// runs on the compositor too, so it keeps its pace while the finger scrolls. Paused while off screen.
// Under reduced motion the rows stand still.
const DRIFT = 18; // px per second with the page still (desktop)
const DRIFT_TOQUE = 26; // px per second of the CSS drift on touch screens

export function mountEsteira(section: HTMLElement): () => void {
  const rows = Array.from(section.querySelectorAll<HTMLElement>(".esteira__row"));
  if (rows.length < 2) return () => {};
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(max-width: 900px), (pointer: coarse)");
  // period of ONE copy: (width of the three copies + the missing gap) / 3 (three copies have 3n - 1 gaps, not 3n)
  let sets = [0, 0];
  const measure = (): void => {
    sets = rows.map((r) => (r.scrollWidth + parseFloat(getComputedStyle(r).columnGap)) / 3);
    rows.forEach((r, i) => {
      r.style.setProperty("--set", `${sets[i]}px`);
      r.style.setProperty("--dur", `${(sets[i] / DRIFT_TOQUE).toFixed(1)}s`);
    });
  };
  let drift = 0;
  let last = performance.now();
  let raf = 0;
  let visible = false;
  const auto = (): boolean => toque.matches && !still;
  const frame = (now: number): void => {
    raf = 0;
    if (auto()) return;
    if (!still) drift += Math.min(64, now - last) * (DRIFT / 1000);
    last = now;
    const scrolled = still ? 0 : (innerHeight - section.getBoundingClientRect().top) * 0.3;
    const off = scrolled + drift;
    const m = sets.map((w) => (w ? ((off % w) + w) % w : 0));
    rows[0].style.transform = `translate3d(${m[0] - sets[0]}px, 0, 0)`; // to the right
    rows[1].style.transform = `translate3d(${-m[1]}px, 0, 0)`; // to the left
    if (visible && !still) raf = requestAnimationFrame(frame);
  };
  const kick = (): void => {
    if (!raf && !auto()) raf = requestAnimationFrame(frame);
  };
  const modo = (): void => {
    section.classList.toggle("esteira--auto", auto());
    if (auto()) rows.forEach((r) => (r.style.transform = ""));
    else {
      last = performance.now();
      frame(last);
    }
  };
  measure();
  modo();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    section.classList.toggle("esteira--visivel", visible);
    last = performance.now();
    if (visible) kick();
  });
  io.observe(section);
  const ro = new ResizeObserver(() => {
    measure();
    kick();
  });
  rows.forEach((r) => ro.observe(r));
  toque.addEventListener("change", modo);
  return () => {
    io.disconnect();
    ro.disconnect();
    toque.removeEventListener("change", modo);
    cancelAnimationFrame(raf);
  };
}
