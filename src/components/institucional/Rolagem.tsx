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
 *   `data-passo`) and on the fixed stage (`data-estado`). Everything visual
 *   reacts in CSS; no scroll listener, no per-frame work.
 * - Plays the integration lights only while they are on screen, and never
 *   under prefers-reduced-motion.
 *
 * Without JavaScript the page keeps its static per-section colours and the
 * fixed stage stays hidden, so nothing depends on this to be read.
 */
export function Rolagem() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".ins");
    if (!raiz) return;
    const palco = raiz.querySelector<HTMLElement>(".ins-palco--fixo");
    raiz.classList.add("is-js");

    const aplicar = (marco: Marco) => {
      raiz.dataset.fase = marco;
      raiz.dataset.tema = TEMA_DO_MARCO[marco];
      raiz.dataset.passo = String(PASSO_DO_MARCO[marco] ?? 0);
      if (palco) {
        palco.dataset.estado = marco;
        palco.dataset.tema = TEMA_DO_MARCO[marco];
      }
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

    const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const svgs = Array.from(raiz.querySelectorAll<SVGSVGElement>(".palco-integra"));
    svgs.forEach((svg) => svg.pauseAnimations());
    const luzes = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          const svg = entrada.target as SVGSVGElement;
          if (entrada.isIntersecting && !movimentoReduzido.matches) svg.unpauseAnimations();
          else svg.pauseAnimations();
        }
      },
      { threshold: 0.25 },
    );
    svgs.forEach((svg) => luzes.observe(svg));

    return () => {
      fases.disconnect();
      luzes.disconnect();
      raiz.classList.remove("is-js");
    };
  }, []);

  return null;
}
