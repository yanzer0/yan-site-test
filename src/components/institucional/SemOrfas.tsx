"use client";

import { useEffect } from "react";

const BLOCOS = ".ins p, .ins li, .ins dd";
const COLA = "data-sem-orfa";
/** Chromium balances at most 6 lines; above that the CSS rule (text-wrap: balance) is ignored. */
const LINHAS_DO_BALANCE = 6;
const PALAVRAS_JUNTAS = 4;

function linhas(el: HTMLElement): number {
  const r = document.createRange();
  r.selectNodeContents(el);
  const topos: number[] = [];
  for (const rc of r.getClientRects()) {
    if (rc.height === 0) continue;
    if (!topos.some((t) => Math.abs(t - rc.top) < 4)) topos.push(rc.top);
  }
  return topos.length;
}

function ultimoTexto(el: HTMLElement): Text | null {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let ultimo: Text | null = null;
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent?.trim()) ultimo = n as Text;
  return ultimo;
}

function descola(): void {
  for (const s of document.querySelectorAll<HTMLElement>(`[${COLA}]`)) {
    const pai = s.parentNode;
    if (!pai) continue;
    s.replaceWith(...s.childNodes);
    pai.normalize();
  }
}

/** Glues the last words of a long block so its last line never holds 1 to 3 words alone. */
function cola(): void {
  descola();
  for (const el of document.querySelectorAll<HTMLElement>(BLOCOS)) {
    if (!el.getClientRects().length || el.closest("[aria-hidden='true']")) continue;
    if ([...el.children].some((c) => !getComputedStyle(c).display.startsWith("inline"))) continue;
    if (linhas(el) <= LINHAS_DO_BALANCE) continue;
    const t = ultimoTexto(el);
    if (!t) continue;
    const palavras = [...t.data.matchAll(/\S+/g)];
    if (palavras.length < 2) continue;
    const inicio = palavras[Math.max(0, palavras.length - PALAVRAS_JUNTAS)].index ?? 0;
    const resto = t.splitText(inicio);
    const span = document.createElement("span");
    span.setAttribute(COLA, "");
    span.style.whiteSpace = "nowrap";
    resto.replaceWith(span);
    span.append(resto);
  }
}

/** Keeps long paragraphs without a widow; short ones are handled by text-wrap: balance in pecas.css. */
export function SemOrfas(): null {
  useEffect(() => {
    let largura = window.innerWidth;
    let espera = 0;
    const pronto = document.fonts?.ready ?? Promise.resolve();
    void pronto.then(cola);
    const ajusta = (): void => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      window.clearTimeout(espera);
      espera = window.setTimeout(cola, 150);
    };
    window.addEventListener("resize", ajusta);
    return () => {
      window.removeEventListener("resize", ajusta);
      window.clearTimeout(espera);
      descola();
    };
  }, []);
  return null;
}
