"use client";

import { useEffect } from "react";

/**
 * Starts the three library pieces of the page. Renders nothing.
 *
 * - Sky (Ceru): the opening is a night landscape drawn in pixel cells by a shader; it resolves from big blocks while
 *   the copy rises and dissolves into the 22h07 scene on scroll. The gas (WebGL2) lights the dot grid of that scene.
 * - Manifesto, torn sky and tabs (Ceru): the scene lights its words as they pass the middle of the screen, the
 *   night sky of the cause tears open on the dawn while the five movements light up, and the situation tabs turn by
 *   themselves while the protocol is on screen.
 * - Swarm (Kairo): agents build movement 3 on screen.
 * - Dawn (Trami): in movement 4 the panel rises from behind the canopy.
 * - Reveal: the pictures and the 22h07 group chat rise into place when they reach the screen.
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
      void Promise.all([import("./motion/integracoes"), import("./motion/ceu"), import("./motion/rasgo")]).then(
        ([{ integracoes }, { ceu }, { rasgo }]) => {
        if (!vivo) return;
        raiz.querySelectorAll<HTMLElement>("[data-rasgo]").forEach((el) => paradas.push(rasgo(el, { parado: true })));
        raiz.querySelectorAll<HTMLElement>("[data-integracoes]").forEach((el) => paradas.push(integracoes(el, { parado: true })));
        raiz.querySelectorAll<HTMLElement>("[data-ceu]").forEach((el) => paradas.push(ceu(el, { parado: true })));
        },
      );
      return para;
    }

    void (async () => {
      const [
        { ajustarTudo },
        { ceu },
        { campo },
        { enxame },
        { amanhecer },
        { integracoes },
        { revela },
        { fecho },
        { acende },
        { rasgo },
        { abas },
        { inclina },
      ] = await Promise.all([
        import("./motion/ajuste"),
        import("./motion/ceu"),
        import("./motion/campo"),
        import("./motion/enxame"),
        import("./motion/amanhecer"),
        import("./motion/integracoes"),
        import("./motion/revela"),
        import("./motion/fecho"),
        import("./motion/acende"),
        import("./motion/rasgo"),
        import("./motion/abas"),
        import("./motion/inclina"),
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
      paradas.push(revela(raiz));
      paradas.push(acende(raiz));
      raiz.querySelectorAll<HTMLElement>("[data-rasgo]").forEach((el) => paradas.push(rasgo(el)));
      raiz.querySelectorAll<HTMLElement>("[data-abas]").forEach((el) => paradas.push(abas(el)));
      raiz.querySelectorAll<HTMLElement>("[data-fecho]").forEach((el) => paradas.push(fecho(el)));
      raiz.querySelectorAll<HTMLElement>("[data-inclina]").forEach((el) => paradas.push(inclina(el)));
    })();

    return para;
  }, []);

  return null;
}
