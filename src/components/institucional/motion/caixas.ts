// Selection box an agent draws around a layer, ported from the Kairo template (motion/caixas.js): thin line, handles
// at the corners, a size tag and the draft placeholder.
import { relogio } from "./relogio";

const ICONE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="m4.5 16.5 4.8-4.8 3.7 3.7 2.4-2.4 4.1 4.1"/><circle cx="15.6" cy="9.4" r="1.5"/></svg>';

export interface Retangulo {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Tweens here give their start value (fromTo): a plain .to reads the computed style first, and on a freshly appended
// element that read forced a page layout (round 38).
export interface Caixa {
  el: HTMLElement;
  tamanho: (w: number, h: number) => void;
  fixa: () => void;
  digitando: () => void;
  some: (rapido?: boolean, dur?: number) => void;
}

// one size tag per spot: a box whose tag would land on top of another's goes without it
const etiquetas = new Set<{ x: number; y: number }>();
export const limpaEtiquetas = (): void => etiquetas.clear();

export function caixa(palco: HTMLElement, r: Retangulo, { icone = false, grande = false } = {}): Caixa {
  const el = document.createElement("div");
  el.className = "cx";
  el.innerHTML = '<i class="cx__h"></i><i class="cx__h"></i><i class="cx__h"></i><i class="cx__h"></i><b class="cx__tam"></b>';
  el.style.transform = `translate(${r.x}px, ${r.y}px)`;
  const tam = el.querySelector<HTMLElement>(".cx__tam");

  const fill = document.createElement("i");
  fill.className = "cx__fill";
  if (icone) fill.innerHTML = ICONE;
  if (grande) fill.classList.add("cx__fill--grande");
  el.prepend(fill);
  palco.append(el);

  let viva = true;
  const ponto = { x: r.x + r.w / 2, y: r.y + r.h };
  const colide = [...etiquetas].some((e) => Math.abs(e.x - ponto.x) < 70 && Math.abs(e.y - ponto.y) < 22);
  if (colide) el.classList.add("sem-medida");
  else etiquetas.add(ponto);

  const api: Caixa = {
    el,
    tamanho(w, h) {
      if (!viva) return;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      if (tam) tam.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    },
    fixa() {
      if (!viva) return;
      el.classList.add("fixa");
      relogio.fromTo(fill, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power1.out" });
    },
    digitando() {
      if (!viva) return;
      el.classList.add("digitando");
      relogio.fromTo(fill, { opacity: 1 }, { opacity: 0, duration: 0.18, ease: "power1.out" });
    },
    some(rapido = false, dur = 0.3) {
      if (!viva) return;
      viva = false;
      etiquetas.delete(ponto);
      const tira = (): void => el.remove();
      if (rapido) return tira();
      relogio.fromTo(el, { opacity: 1 }, { opacity: 0, duration: dur, ease: "power1.out", onComplete: tira, onInterrupt: tira });
    },
  };
  api.tamanho(0, 0);
  return api;
}
