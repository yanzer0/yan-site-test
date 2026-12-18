// The situation tabs, ported from the Ceru "recursos" section (motion/secoes.js, the tabs part). The radios #sit-N stay
// the source of truth (Pecas.tsx mirrors them into data-situacao for the CSS; without JavaScript the CSS reads them
// directly); this only turns them by themselves:
// while the section is on screen the next situation comes every 6 s and a bar fills on the active tab. Any choice made
// by the reader (click, keyboard) stops the automatic turn for good. Not started under reduced motion.
const INTERVALO = 6000;

export function abas(sec: HTMLElement): () => void {
  const radios = Array.from(sec.querySelectorAll<HTMLInputElement>('input[name="situacao"]'));
  if (radios.length < 2) return () => {};

  let timer = 0;
  let parou = false;
  let visivel = false;

  const marcarTempo = (): void => {
    sec.classList.remove("is-girando");
    void sec.offsetWidth; // restart the bar animation on the newly active tab
    if (!parou && visivel) sec.classList.add("is-girando");
  };
  const proxima = (): void => {
    const i = radios.findIndex((r) => r.checked);
    const r = radios[(i + 1) % radios.length];
    r.checked = true;
    r.dispatchEvent(new Event("change", { bubbles: true }));
    marcarTempo();
  };
  const ligar = (): void => {
    window.clearInterval(timer);
    timer = 0;
    if (parou || !visivel) {
      sec.classList.remove("is-girando");
      return;
    }
    timer = window.setInterval(proxima, INTERVALO);
    marcarTempo();
  };
  const parar = (): void => {
    parou = true;
    ligar();
  };

  const io = new IntersectionObserver(
    ([e]) => {
      visivel = e.isIntersecting;
      ligar();
    },
    { threshold: 0.35 },
  );
  io.observe(sec);
  const rotulos = Array.from(sec.querySelectorAll<HTMLElement>(".aba"));
  rotulos.forEach((l) => l.addEventListener("pointerdown", parar));
  radios.forEach((r) => r.addEventListener("keydown", parar));

  return () => {
    window.clearInterval(timer);
    io.disconnect();
    rotulos.forEach((l) => l.removeEventListener("pointerdown", parar));
    radios.forEach((r) => r.removeEventListener("keydown", parar));
    sec.classList.remove("is-girando");
  };
}
