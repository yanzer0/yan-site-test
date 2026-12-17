// The agents, ported from the Kairo template (motion/agentes.js): coloured cursors of a multiplayer editor. Each has a
// position on the stage (x, y), a mode (arrow, crosshair or text) and moves along a curve to where it will work.
// One ticker draws them all. Colours are the v2 tokens that read on the dawn teal instead of the template's pastels.
import { gsap } from "gsap";

import { relogio } from "./relogio";

export const CORES = ["#c6ff34", "#3bd0a0", "#fbfcfa", "#f0f0e4", "#eef4ef"] as const;

const SVG = `
<svg class="ag__seta" viewBox="0 0 20 20"><path d="M3.6 2.4 17.4 8.7c.8.36.75 1.05-.08 1.3l-5.9 1.75-1.9 6.1c-.25.82-.95.85-1.3.06z"/></svg>
<svg class="ag__mira" viewBox="0 0 20 20"><path class="f" d="M10 3v14M3 10h14"/><path d="M10 3v14M3 10h14"/></svg>
<svg class="ag__ibeam" viewBox="0 0 20 20"><path class="f" d="M7.2 2.8h5.6M10 2.8v14.4M7.2 17.2h5.6"/><path d="M7.2 2.8h5.6M10 2.8v14.4M7.2 17.2h5.6"/></svg>`;

export type Modo = "seta" | "mira" | "texto";

export interface Agente {
  i: number;
  el: HTMLElement;
  cor: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  modo: Modo;
  mov: gsap.core.Tween | null;
}

export function novoAgente(i: number, palco: HTMLElement): Agente {
  const el = document.createElement("div");
  el.className = "ag";
  const cor = CORES[i % CORES.length];
  el.style.setProperty("--c", cor);
  el.innerHTML = SVG;
  palco.append(el);
  return { i, el, cor, x: -200, y: -200, rx: NaN, ry: NaN, modo: "seta", mov: null };
}

export function desenhaAgentes(lista: Agente[]): () => void {
  const desenha = (): void => {
    for (const a of lista) {
      if (a.x === a.rx && a.y === a.ry) continue;
      a.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
      a.rx = a.x;
      a.ry = a.y;
    }
  };
  gsap.ticker.add(desenha);
  return () => gsap.ticker.remove(desenha);
}

export function modo(a: Agente, m: Modo): void {
  if (a.modo === m) return;
  a.el.classList.remove("is-" + a.modo);
  a.modo = m;
  if (m !== "seta") a.el.classList.add("is-" + m);
}

// moves along a curve (quadratic bezier, control point to one side); resolves true on arrival, false if interrupted
export function vai(a: Agente, x: number, y: number, o: { curva?: number; dur?: number; ease?: string } = {}): Promise<boolean> {
  const x0 = a.x;
  const y0 = a.y;
  const dx = x - x0;
  const dy = y - y0;
  const d = Math.hypot(dx, dy) || 1;
  const k = (Math.random() * 2 - 1) * (o.curva ?? 0.22) * d;
  const cx = x0 + dx / 2 - (dy / d) * k;
  const cy = y0 + dy / 2 + (dx / d) * k;
  const dur = o.dur ?? Math.min(0.85, Math.max(0.26, 0.2 + d / 2100));
  const p = { t: 0 };
  a.mov?.kill();
  return new Promise((res) => {
    a.mov = relogio.to(p, {
      t: 1,
      duration: dur,
      ease: o.ease ?? "power2.inOut",
      onUpdate() {
        const t = p.t;
        const u = 1 - t;
        a.x = u * u * x0 + 2 * u * t * cx + t * t * x;
        a.y = u * u * y0 + 2 * u * t * cy + t * t * y;
      },
      onComplete: () => res(true),
      onInterrupt: () => res(false),
    });
  });
}

// ring opening at the click point, in the agent's colour. Web Animations, not GSAP: a GSAP scale tween first parses
// the computed transform of the new element, and that read forced a page layout on every click (round 38).
export function clique(a: Agente, palco: HTMLElement): void {
  const el = document.createElement("i");
  el.className = "clique";
  el.style.setProperty("--c", a.cor);
  const em = `translate(${a.x}px, ${a.y}px)`;
  el.style.transform = em;
  palco.append(el);
  el.animate(
    [
      { transform: `${em} scale(0.2)`, opacity: 1 },
      { transform: `${em} scale(1)`, opacity: 0 },
    ],
    { duration: 420, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" },
  ).onfinish = () => el.remove();
}
