// The before/after comparator of "Antes de valer", ported from the Kenji template (src/motion/processo.js): drag with
// the mouse or a finger (horizontal; vertical swipes still scroll the page), arrows / Page Up / Page Down / Home / End
// on the handle. The first time it reaches the screen and nobody touched it, the handle goes to 28%, to 66% and back
// to the middle (2.2 s), showing that it drags. The position lives in --p (0 to 100), read by CSS transforms only.

const lim = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const suave = (k: number): number => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

const texto = (v: number): string =>
  v < 8
    ? "só a rotina nova"
    : v > 92
      ? "só a rotina antiga"
      : v < 42
        ? "mais rotina nova que antiga"
        : v > 58
          ? "mais rotina antiga que nova"
          : "metade de cada rotina";

/** `parado` (prefers-reduced-motion): dragging and keys still work, the hint does not play. */
export function compara(quadro: HTMLElement, { parado = false }: { parado?: boolean } = {}): () => void {
  const alca = quadro.querySelector<HTMLElement>(".cmp__alca");
  if (!alca) return () => {};
  let p = 50;
  let mexeu = false;
  let dica = 0;

  const poe = (v: number): void => {
    p = lim(v, 0, 100);
    quadro.style.setProperty("--p", p.toFixed(2));
    alca.setAttribute("aria-valuenow", String(Math.round(p)));
    alca.setAttribute("aria-valuetext", texto(p));
  };
  const para = (): void => {
    mexeu = true;
    cancelAnimationFrame(dica);
  };
  const pelo = (e: PointerEvent): void => {
    const r = quadro.getBoundingClientRect();
    poe(((e.clientX - r.left) / r.width) * 100);
  };

  const desce = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    para();
    quadro.setPointerCapture(e.pointerId);
    quadro.classList.add("is-arrasto");
    pelo(e);
  };
  const move = (e: PointerEvent): void => {
    if (quadro.classList.contains("is-arrasto")) pelo(e);
  };
  const solta = (): void => quadro.classList.remove("is-arrasto");
  const tecla = (e: KeyboardEvent): void => {
    const passo = ({ ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5, PageDown: -20, PageUp: 20 } as Record<string, number>)[e.key];
    if (passo !== undefined) poe(p + passo);
    else if (e.key === "Home") poe(0);
    else if (e.key === "End") poe(100);
    else return;
    e.preventDefault();
    para();
  };
  quadro.addEventListener("pointerdown", desce);
  quadro.addEventListener("pointermove", move);
  quadro.addEventListener("pointerup", solta);
  quadro.addEventListener("pointercancel", solta);
  quadro.addEventListener("lostpointercapture", solta);
  alca.addEventListener("keydown", tecla);

  // the hint: three legs played once, when the frame first reaches 70% of the screen
  const pernas: [number, number, number][] = [
    [50, 28, 700],
    [28, 66, 900],
    [66, 50, 600],
  ];
  const toca = (): void => {
    let perna = 0;
    let t0 = 0;
    const q = (t: number): void => {
      if (mexeu) return;
      if (!t0) t0 = t;
      const [de, ate, dur] = pernas[perna];
      const k = Math.min(1, (t - t0) / dur);
      poe(de + (ate - de) * suave(k));
      if (k < 1) dica = requestAnimationFrame(q);
      else if (++perna < pernas.length) {
        t0 = t;
        dica = requestAnimationFrame(q);
      }
    };
    dica = requestAnimationFrame(q);
  };
  let io: IntersectionObserver | null = null;
  let espera = 0;
  if (!parado) {
    io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io?.disconnect();
        espera = window.setTimeout(() => !mexeu && toca(), 500);
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    io.observe(quadro);
  }

  return () => {
    io?.disconnect();
    clearTimeout(espera);
    cancelAnimationFrame(dica);
    quadro.removeEventListener("pointerdown", desce);
    quadro.removeEventListener("pointermove", move);
    quadro.removeEventListener("pointerup", solta);
    quadro.removeEventListener("pointercancel", solta);
    quadro.removeEventListener("lostpointercapture", solta);
    alca.removeEventListener("keydown", tecla);
  };
}
