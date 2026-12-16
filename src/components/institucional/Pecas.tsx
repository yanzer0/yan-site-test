"use client";

import { useEffect } from "react";

/**
 * Starts the three library pieces of the page. Renders nothing.
 *
 * - Sky (Ceru): the opening is a night landscape drawn in pixel cells by a shader; it resolves from big blocks while
 *   the copy rises and dissolves into the 22h07 scene on scroll. The gas (WebGL2) lights the dot grid of that scene.
 * - Swarm (Kairo): agents build movement 3 on screen.
 * - Dawn (Trami): in movement 4 the panel rises from behind the canopy.
 * - Esteira: the words of the operation run on two rows that follow the scroll, between the cause and the protocol.
 * - Integrations (Trami): in movement 5 the systems around the panel light their wires one at a time.
 * - Closing (Colina): the copy rises and the Infuser mark climbs from behind the front hill.
 *
 * Everything is in the server HTML already; this only adds motion. Under prefers-reduced-motion nothing moves and
 * the CSS shows every piece in its final state; only the integration stage and the still sky are laid out. Modules load on demand so GSAP stays out of the first paint.
 */
export function Pecas() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".ins");
    if (!raiz) return;
    let vivo = true;
    const paradas: (() => void)[] = [];
    const para = (): void => {
      vivo = false;
      paradas.forEach((p) => p());
      raiz.classList.remove("tem-pecas");
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // nothing moves, but the integration wires are drawn by script, so the stage is laid out still
      void Promise.all([import("./motion/integracoes"), import("./motion/ceu")]).then(([{ integracoes }, { ceu }]) => {
        if (!vivo) return;
        raiz.querySelectorAll<HTMLElement>("[data-integracoes]").forEach((el) => paradas.push(integracoes(el, { parado: true })));
        raiz.querySelectorAll<HTMLElement>("[data-ceu]").forEach((el) => paradas.push(ceu(el, { parado: true })));
      });
      return para;
    }

    void (async () => {
      const [{ ajustarTudo }, { ceu }, { campo }, { enxame }, { amanhecer }, { integracoes }, { mountEsteira }, { fecho }] =
        await Promise.all([
        import("./motion/ajuste"),
        import("./motion/ceu"),
        import("./motion/campo"),
        import("./motion/enxame"),
        import("./motion/amanhecer"),
        import("./motion/integracoes"),
        import("./motion/esteira"),
        import("./motion/fecho"),
      ]);
      if (!vivo) return;
      raiz.classList.add("tem-pecas");
      await document.fonts?.ready;
      if (!vivo) return;
      paradas.push(ajustarTudo(raiz));

      raiz.querySelectorAll<HTMLElement>("[data-ceu]").forEach((el) => paradas.push(ceu(el)));
      raiz.querySelectorAll<HTMLElement>("[data-arte]").forEach((arte) => {
        const canvas = arte.querySelector<HTMLCanvasElement>("canvas[data-campo]");
        if (canvas) paradas.push(campo(canvas, arte));
      });
      const elEnxame = raiz.querySelector<HTMLElement>("[data-enxame]");
      if (elEnxame) paradas.push(enxame(elEnxame));
      const elAmanhecer = raiz.querySelector<HTMLElement>("[data-amanhecer]");
      if (elAmanhecer) paradas.push(amanhecer(elAmanhecer));
      raiz.querySelectorAll<HTMLElement>("[data-integracoes]").forEach((el) => paradas.push(integracoes(el)));
      raiz.querySelectorAll<HTMLElement>("[data-esteira]").forEach((el) => paradas.push(mountEsteira(el)));
      raiz.querySelectorAll<HTMLElement>("[data-fecho]").forEach((el) => paradas.push(fecho(el)));
    })();

    return para;
  }, []);

  return null;
}
