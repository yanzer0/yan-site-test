// The room, ported from the Hook template (motion/sala.js). A CSS perspective box: the back wall has the size of the
// screen and is pushed back (--d) until it looks small (s0); scrolling moves the camera (translateZ) until it fills
// the screen. With perspective p, a plane at distance z looks p / (p + z) of its size; to look scaled by a, the camera
// sits at d + p - p / a. The mouse moves the perspective origin, so the room "looks around".
// Native scroll instead of Lenis (the page has no smooth-scroll library); the rest is the template's math.
import { gsap } from "gsap";

const limita = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const curva = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2; // easeInOutSine

const recortes: ((c: string) => string)[] = [
  (c) => `inset(${c}px 0 0 0)`,
  (c) => `inset(0 0 ${c}px 0)`,
  (c) => `inset(0 0 0 ${c}px)`,
  (c) => `inset(0 ${c}px 0 0)`,
];

export interface Sala {
  abrir: () => Promise<void>;
  destruir: () => void;
}

export function sala(raiz: HTMLElement): Sala {
  const palco = raiz.querySelector<HTMLElement>("[data-palco]");
  const camera = raiz.querySelector<HTMLElement>("[data-camera]");
  const paredes = ["teto", "chao", "esq", "dir"]
    .map((n) => raiz.querySelector<HTMLElement>(`.parede--${n}`))
    .filter((el): el is HTMLElement => !!el);
  if (!palco || !camera || paredes.length !== 4) return { abrir: () => Promise.resolve(), destruir: () => {} };

  const ultimo = { cam: "", corte: "", origem: "" };
  const estado = { W: 0, H: 0, abre: 0, cheia: false };
  const alvo = { x: 0, y: 0 };
  const olhar = { x: 0, y: 0 };
  let raizTopo = 0;
  let p = 0;
  let d = 0;
  let s0 = 0.5;
  let zoomDist = 1;
  let zSuave: number | null = null;
  let visivel = true;

  function medir(): void {
    const W = palco!.clientWidth;
    const H = palco!.clientHeight;
    estado.W = W;
    estado.H = H;
    const estreita = W < 760;
    // how much of the screen the back wall takes at the start; the hero copy lives on it, so it stays readable
    s0 = estreita ? 0.74 : 0.52;
    p = Math.min(W, H) * 0.93;
    d = p * (1 / s0 - 1);
    zoomDist = H * (estreita ? 1.0 : 1.15);
    raiz.style.setProperty("--p", `${p.toFixed(1)}px`);
    raiz.style.setProperty("--d", `${d.toFixed(1)}px`);
    raiz.style.setProperty("--zoom-dist", `${zoomDist.toFixed(0)}px`);
    raizTopo = raiz.getBoundingClientRect().top + scrollY;
    quadro(0, 16, true);
  }

  function quadro(_t: number, dtMs = 16, forca = false): void {
    if (!visivel && !forca) return;
    const dt = Math.min(0.1, dtMs / 1000);
    const y = scrollY - raizTopo;
    const zAlvo = limita(y / zoomDist);
    zSuave = zSuave === null || forca ? zAlvo : zSuave + (zAlvo - zSuave) * (1 - Math.exp(-dt / 0.07));
    if (Math.abs(zAlvo - zSuave) < 0.0004) zSuave = zAlvo;
    const z = Math.max(zSuave, estado.abre);
    const a = s0 + (1 - s0) * curva(z);
    const cam = d + p - p / a;

    const k = 1 - Math.exp(-dt / 0.24);
    olhar.x += (alvo.x - olhar.x) * k;
    olhar.y += (alvo.y - olhar.y) * k;
    const ox = estado.W / 2 + olhar.x * estado.W * 0.06;
    const oy = estado.H / 2 + olhar.y * estado.H * 0.055;

    // each value goes straight to the element that uses it, and only when it changes
    const camTxt = `translateZ(${cam.toFixed(2)}px)`;
    if (camTxt !== ultimo.cam) {
      camera!.style.transform = camTxt;
      ultimo.cam = camTxt;
    }
    // the part of the walls already past the eye leaves by clip (Safari draws what crosses the eye plane wrong)
    const corte = Math.max(0, cam - p * 0.88).toFixed(1);
    if (corte !== ultimo.corte) {
      paredes.forEach((el, i) => {
        el.style.clipPath = recortes[i](corte);
      });
      ultimo.corte = corte;
    }
    const origem = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    if (origem !== ultimo.origem) {
      palco!.style.perspectiveOrigin = origem;
      ultimo.origem = origem;
    }
    const cheia = a > 0.9996;
    if (cheia !== estado.cheia) raiz.classList.toggle("is-cheia", cheia);
    estado.cheia = cheia;
  }

  const aoMover = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    alvo.x = limita((e.clientX / estado.W) * 2 - 1, -1, 1);
    alvo.y = limita((e.clientY / estado.H) * 2 - 1, -1, 1);
  };
  const aoSair = (): void => {
    alvo.x = 0;
    alvo.y = 0;
  };

  medir();
  const ro = new ResizeObserver(medir);
  ro.observe(palco);
  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel) quadro(0, 16, true);
  });
  io.observe(raiz);
  const tique = (t: number, dt: number): void => quadro(t, dt);
  gsap.ticker.add(tique);
  const temMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (temMouse) {
    addEventListener("pointermove", aoMover, { passive: true });
    document.documentElement.addEventListener("mouseleave", aoSair);
  }

  // opening: the camera starts almost against the back wall and pulls back until it shows the whole room
  function abrir(): Promise<void> {
    return new Promise((ok) => {
      gsap.fromTo(estado, { abre: 0.92 }, { abre: 0, duration: 2.1, ease: "power2.inOut", onComplete: () => ok() });
    });
  }

  function destruir(): void {
    gsap.ticker.remove(tique);
    gsap.killTweensOf(estado);
    ro.disconnect();
    io.disconnect();
    if (temMouse) {
      removeEventListener("pointermove", aoMover);
      document.documentElement.removeEventListener("mouseleave", aoSair);
    }
  }

  return { abrir, destruir };
}
