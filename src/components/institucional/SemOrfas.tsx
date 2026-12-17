"use client";

import { useEffect } from "react";

const COLA = "data-sem-orfa";
/** Yan's rule: a block that breaks never ends on a line holding only 1 to 3 words. */
const MINIMO_NA_ULTIMA = 4;

interface Palavra {
  topo: number;
}

function palavras(el: HTMLElement): Palavra[] {
  const out: Palavra[] = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
    for (const m of n.data.matchAll(/\S+/g)) {
      r.setStart(n, m.index ?? 0);
      r.setEnd(n, (m.index ?? 0) + m[0].length);
      const rc = r.getClientRects()[0];
      if (rc && rc.width > 0) out.push({ topo: rc.top });
    }
  }
  return out;
}

/** Words on the last line, or 0 when the block fits on one line. */
function naUltimaLinha(el: HTMLElement): { ultima: number; total: number } {
  const ps = palavras(el);
  if (!ps.length) return { ultima: 0, total: 0 };
  const ultimo = Math.max(...ps.map((p) => p.topo));
  const primeiro = Math.min(...ps.map((p) => p.topo));
  if (ultimo - primeiro < 4) return { ultima: 0, total: ps.length };
  return { ultima: ps.filter((p) => Math.abs(p.topo - ultimo) < 4).length, total: ps.length };
}

/** Words per line, top to bottom. */
function porLinha(el: HTMLElement): number[] {
  const linhas: { topo: number; n: number }[] = [];
  for (const p of palavras(el)) {
    const l = linhas.find((x) => Math.abs(x.topo - p.topo) < 4);
    if (l) l.n++;
    else linhas.push({ topo: p.topo, n: 1 });
  }
  return linhas.sort((a, b) => a.topo - b.topo).map((l) => l.n);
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

function candidato(el: HTMLElement): boolean {
  const cs = getComputedStyle(el);
  if (cs.display.startsWith("inline") || cs.display === "none" || cs.whiteSpace === "nowrap") return false;
  if (el.closest("[data-ajuste], .ins-sr")) return false;
  for (const c of el.children) if (!getComputedStyle(c).display.startsWith("inline")) return false;
  return el.getClientRects().length > 0 && el.getBoundingClientRect().width > 40 && !!el.textContent?.trim();
}

/**
 * Glues the last words of a block so its last line holds at least four words. When four do not fit the width (big
 * display type on a phone holds two or three words a line), it glues as many as fit, so the last line is as full as
 * the others instead of a word left alone.
 */
function colaUm(el: HTMLElement): void {
  const { ultima, total } = naUltimaLinha(el);
  if (ultima === 0 || ultima >= MINIMO_NA_ULTIMA || total < 2) return;
  // a glued group must not widen the block: in a grid or flex item the box grows to fit it instead of overflowing,
  // which pushes the card past its column (round 30, the flow cards overlapped)
  const largura = el.getBoundingClientRect().width;
  for (let n = MINIMO_NA_ULTIMA; n > ultima; n--) {
    const t = ultimoTexto(el);
    if (!t) return;
    const ps = [...t.data.matchAll(/\S+/g)];
    if (ps.length < 2) return;
    const inicio = ps[Math.max(0, ps.length - n)].index ?? 0;
    const resto = t.splitText(inicio);
    const span = document.createElement("span");
    span.setAttribute(COLA, "");
    span.style.whiteSpace = "nowrap";
    resto.replaceWith(span);
    span.append(resto);
    // keep it only if it fits the block as it was and no earlier line is left shorter than the new last one
    // (gluing three words of a four-word title would leave "Carro / comprado em leilão"); else try one word fewer
    const linhas = porLinha(el);
    const cabe = el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().width <= largura + 0.5;
    if (cabe && Math.min(...linhas.slice(0, -1)) >= linhas[linhas.length - 1]) return;
    span.replaceWith(...span.childNodes);
    el.normalize();
  }
}

function cola(): void {
  descola();
  for (const el of document.querySelectorAll<HTMLElement>(".ins *")) if (candidato(el)) colaUm(el);
}

/** Keeps every block of the institutional pages without a widow, at any width; text-wrap: balance does the rest. */
export function SemOrfas(): null {
  useEffect(() => {
    let largura = window.innerWidth;
    let espera = 0;
    const agenda = (): void => {
      window.clearTimeout(espera);
      espera = window.setTimeout(cola, 150);
    };
    void (document.fonts?.ready ?? Promise.resolve()).then(cola);
    const redimensiona = (): void => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      agenda();
    };
    window.addEventListener("resize", redimensiona);
    // an opened case shows text that had no lines to measure before
    document.addEventListener("toggle", agenda, true);
    return () => {
      window.removeEventListener("resize", redimensiona);
      document.removeEventListener("toggle", agenda, true);
      window.clearTimeout(espera);
      descola();
    };
  }, []);
  return null;
}
