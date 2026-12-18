"use client";

import { useEffect } from "react";

import { PASSO_DO_MARCO, TEMA_DO_MARCO, type Marco } from "@/app/institucional/conteudo";

const MARCOS = new Set<string>(Object.keys(TEMA_DO_MARCO));
const isMarco = (valor: string | undefined): valor is Marco => !!valor && MARCOS.has(valor);

/**
 * Scroll wiring for the institutional page. Renders nothing.
 *
 * - Watches every `[data-marco]` section crossing the middle band of the
 *   viewport and writes the moment on the page root (`data-fase`, `data-tema`,
 *   `data-passo`). Everything visual reacts in CSS; no scroll listener, no
 *   per-frame work.
 *
 * Without JavaScript the page keeps its static per-section colours, so nothing
 * depends on this to be read.
 */
export function Rolagem() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".ins");
    if (!raiz) return;
    raiz.classList.add("is-js");

    const aplicar = (marco: Marco) => {
      raiz.dataset.fase = marco;
      raiz.dataset.tema = TEMA_DO_MARCO[marco];
      raiz.dataset.passo = String(PASSO_DO_MARCO[marco] ?? 0);
    };

    const fases = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          const marco = (entrada.target as HTMLElement).dataset.marco;
          if (entrada.isIntersecting && isMarco(marco)) aplicar(marco);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    raiz.querySelectorAll<HTMLElement>("[data-marco]").forEach((el) => fases.observe(el));

    // The fixed mobile CTA steps aside while an in-page CTA or the footer is on
    // screen, so the visitor never sees two identical buttons stacked.
    const fixo = raiz.querySelector<HTMLElement>(".ins-cta-fixo");
    const visiveis = new Set<Element>();
    const vizinhos = new IntersectionObserver((entradas) => {
      for (const entrada of entradas) {
        if (entrada.isIntersecting) visiveis.add(entrada.target);
        else visiveis.delete(entrada.target);
      }
      if (!fixo) return;
      const oculto = visiveis.size > 0;
      fixo.classList.toggle("ins-cta-fixo--some", oculto);
      fixo.inert = oculto;
    });
    raiz.querySelectorAll("main .ins-btn, .fim__painel").forEach((el) => vizinhos.observe(el));

    // In-page links jump straight to their section. The site-wide SmoothAnchorScroll (root layout) animates every
    // anchor for 1.6 s, which on this long page felt like a dead tap on the phone and ignored scroll-margin.
    // Handled on the page root, so it runs before that document listener and marks the event as handled.
    const salta = (ev: MouseEvent): void => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      const alvo = a && a.hash.length > 1 ? document.getElementById(decodeURIComponent(a.hash.slice(1))) : null;
      if (!alvo) return;
      ev.preventDefault();
      alvo.scrollIntoView({ block: "start" });
      history.replaceState(null, "", a!.hash);
    };
    raiz.addEventListener("click", salta);

    return () => {
      raiz.removeEventListener("click", salta);
      fases.disconnect();
      vizinhos.disconnect();
      raiz.classList.remove("is-js");
    };
  }, []);

  return null;
}
