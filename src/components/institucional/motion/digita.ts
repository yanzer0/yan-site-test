// Typing, ported from the Kairo template (motion/digita.js): the layer's text becomes one element per character (the
// layout stays final, just invisible) and the agent reveals them in bursts, with a blinking caret at the end. When it
// finishes, the original text nodes come back.
import { relogio } from "./relogio";

import type { Agente } from "./agentes";

export interface Divisao {
  el: HTMLElement;
  unidades: HTMLElement[];
}

export function divide(el: HTMLElement): Divisao {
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
  anda(el);
  return { el, unidades };
}

// undoes the split without rebuilding the HTML: letters go back to text, inner elements stay the same nodes
export function junta(div: Divisao): void {
  for (const u of div.unidades) {
    if (u.localName === "x-l") u.replaceWith(u.textContent ?? "");
    else u.classList.remove("ch", "on");
  }
  div.el.normalize();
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

/** `origem` converts a viewport rect to stage coordinates. */
export function digita(
  div: Divisao,
  a: Agente,
  palco: HTMLElement,
  fonte: number,
  origem: () => { x: number; y: number },
): Promise<boolean> {
  const { unidades } = div;
  const ts = tempos(unidades);
  const total = ts.at(-1) || 0.01;
  const altura = fonte * 1.12;
  const caret = document.createElement("i");
  caret.className = "caret";
  caret.style.height = `${altura}px`;
  palco.append(caret);

  let k = 0;
  const posiciona = (segue: boolean): void => {
    const u = unidades[Math.max(0, k - 1)];
    if (!u) return;
    const r = u.getBoundingClientRect();
    const o = origem();
    const x = (k ? r.right : r.left) - o.x;
    const y = r.top + r.height / 2 - altura / 2 - o.y;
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
