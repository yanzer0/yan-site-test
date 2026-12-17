// The movement of the ProfitizeBuild "Esteira" component, as delivered (step 4 of its prompt): two rows that slide in
// opposite directions with the scroll, 0.3 px sideways per px scrolled (0.2 on a phone), plus a slow drift while the
// page is still. Each row holds its set three times and a positive modulo wraps it without a seam. Only transform,
// written straight to the row every frame; measured at start and on resize; the loop runs only while on screen.
// Under reduced motion the rows stand still.
export function mountEsteira(section: HTMLElement): () => void {
  const rows = Array.from(section.querySelectorAll<HTMLElement>(".esteira__row"));
  if (rows.length < 2) return () => {};
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = matchMedia("(max-width: 900px)");
  const DRIFT = 18; // px per second with the page still
  // period of ONE copy: (width of the three copies + the missing gap) / 3 (three copies have 3n - 1 gaps, not 3n)
  let sets = [0, 0];
  const measure = (): void => {
    sets = rows.map((r) => (r.scrollWidth + parseFloat(getComputedStyle(r).columnGap)) / 3);
  };
  let drift = 0;
  let last = performance.now();
  let raf = 0;
  let visible = false;
  const frame = (now: number): void => {
    raf = 0;
    if (!still) drift += Math.min(64, now - last) * (DRIFT / 1000);
    last = now;
    const speed = narrow.matches ? 0.2 : 0.3;
    const scrolled = still ? 0 : (innerHeight - section.getBoundingClientRect().top) * speed;
    const off = scrolled + drift;
    const m = sets.map((w) => (w ? ((off % w) + w) % w : 0));
    rows[0].style.transform = `translate3d(${m[0] - sets[0]}px, 0, 0)`; // to the right
    rows[1].style.transform = `translate3d(${-m[1]}px, 0, 0)`; // to the left
    if (visible && !still) raf = requestAnimationFrame(frame);
  };
  const kick = (): void => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  measure();
  frame(performance.now());
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = performance.now();
    if (visible) kick();
  });
  io.observe(section);
  const ro = new ResizeObserver(() => {
    measure();
    kick();
  });
  rows.forEach((r) => ro.observe(r));
  return () => {
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(raf);
  };
}
