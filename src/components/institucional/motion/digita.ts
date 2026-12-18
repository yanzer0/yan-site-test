// Typing, ported from the Kairo template (motion/digita.js): the layer's text becomes one element per character (the
// layout stays final, just invisible) and the agent reveals them in bursts, with a blinking caret at the end. When it
// finishes, the original text nodes come back.
import { relogio } from "./relogio";

import type { Agente } from "./agentes";

export interface Divisao {
  el: HTMLElement;
  unidades: HTMLElement[];
  html: string; // the markup before the split: junta puts it back in one change instead of one per letter
}

export function divide(el: HTMLElement): Divisao {
  const html = el.innerHTML;
  const unidades: HTMLElement[] = [];
  const anda = (no: Node): void => {
    for (const f of Array.from(no.childNodes)) {
      if (f.nodeType === Node.TEXT_NODE) {
        const txt = (f.textContent ?? "").replace(/\s+/g, " ");
        if (!txt) {
          f.remove();
          continue;
        }
        const frag = document.createDocumentFragment();
        for (const ch of txt) {
          // own element (not <span>), so no page rule for spans catches the loose letters
          const s = document.createElement("x-l");
          s.className = "ch";
          s.textContent = ch;
          frag.append(s);
          unidades.push(s);
        }
        f.replaceWith(frag);
      } else if (f.nodeType === Node.ELEMENT_NODE) {
        anda(f);
      }
    }
  };
  // split a detached copy, then swap it in with one change (a live split fired a mutation per letter, round 38)
  const copia = el.cloneNode(true) as HTMLElement;
  anda(copia);
  el.replaceChildren(...Array.from(copia.childNodes));
  return { el, unidades, html };
}

// undoes the split without rebuilding the HTML: letters go back to text, inner elements stay the same nodes
export function junta(div: Divisao): void {
  // one DOM change: replacing the letters one by one fired thousands of mutations, each re-checked by every :has()
  // rule of the site stylesheet (round 38)
  div.el.innerHTML = div.html;
}

// time per character: a short label types slowly enough to be seen; a paragraph goes in fast bursts
function tempos(unidades: HTMLElement[]): number[] {
  const n = unidades.length;
  const cps = Math.min(100, Math.max(22, 18 + n * 0.9));
  const base = 1 / cps;
  let t = 0;
  return unidades.map((u) => {
    const espaco = u.textContent === " ";
    t += espaco ? base * 0.5 + (Math.random() < 0.22 ? base * 3.5 : 0) : base * (0.55 + Math.random() * 0.9);
    return t;
  });
}

interface Ponto {
  x: number;
  y: number;
}

/** Where the caret stops after each letter, in stage coordinates (`o` is the stage origin in the viewport). */
export interface Medida {
  altura: number;
  inicio: Ponto | null;
  paradas: Ponto[];
}

/**
 * Reads only, no writes: call it for every text in one batch, after the writes, so the page lays out once (round 38).
 * Typing only flips opacity, so the stops never move; reading a rect inside onUpdate forced a full page layout per
 * typist per frame (frames of 50 to 230 ms).
 */
export function mede(div: Divisao, fonte: number, o: Ponto): Medida {
  const altura = fonte * 1.12;
  const retangulos = div.unidades.map((u) => u.getBoundingClientRect());
  const centro = (r: DOMRect): number => r.top + r.height / 2 - altura / 2 - o.y;
  return {
    altura,
    inicio: retangulos[0] ? { x: retangulos[0].left - o.x, y: centro(retangulos[0]) } : null,
    paradas: retangulos.map((r) => ({ x: r.right - o.x, y: centro(r) })),
  };
}

export function digita(div: Divisao, a: Agente, palco: HTMLElement, medida: Medida): Promise<boolean> {
  const { unidades } = div;
  const { altura, inicio, paradas } = medida;
  const ts = tempos(unidades);
  const total = ts.at(-1) || 0.01;
  const caret = document.createElement("i");
  caret.className = "caret";
  caret.style.height = `${altura}px`;
  palco.append(caret);

  let k = 0;
  const posiciona = (segue: boolean): void => {
    const p = k ? paradas[k - 1] : inicio;
    if (!p) return;
    const { x, y } = p;
    caret.style.transform = `translate(${x}px, ${y}px)`;
    if (segue) {
      a.x += (x + 9 - a.x) * 0.35;
      a.y += (y + altura * 0.8 - a.y) * 0.35;
    }
  };
  posiciona(false);

  const p = { t: 0 };
  return new Promise((res) => {
    const fim = (ok: boolean): void => {
      caret.remove();
      res(ok);
    };
    relogio.to(p, {
      t: total,
      duration: total,
      ease: "none",
      onUpdate() {
        while (k < unidades.length && ts[k] <= p.t) unidades[k++].classList.add("on");
        posiciona(true);
      },
      onComplete: () => {
        while (k < unidades.length) unidades[k++].classList.add("on");
        fim(true);
      },
      onInterrupt: () => fim(false),
    });
  });
}
