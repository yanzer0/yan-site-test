"use client";

import { useEffect } from "react";

/**
 * Starts the three library pieces of the page. Renders nothing.
 *
 * - Room (Hook): the opening is a perspective box whose walls carry the words of the operation; scrolling moves the
 *   camera into the back wall, where the headline lives. The gas (WebGL2) lights the dot grid in lime under the cursor,
 *   on the back wall and again in the 22h07 scene.
 * - Swarm (Kairo): agents build movement 3 on screen.
 * - Dawn (Trami): in movement 4 the panel rises from behind the canopy.
 *
 * Everything is in the server HTML already; this only adds motion. Under prefers-reduced-motion nothing starts and
 * the CSS shows every piece in its final state. Modules load on demand so GSAP stays out of the first paint.
 */
export function Pecas() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".ins");
    if (!raiz) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let vivo = true;
    const paradas: (() => void)[] = [];

    void (async () => {
      const [{ ajustarTudo }, { sala }, { campo }, { enxame }, { amanhecer }] = await Promise.all([
        import("./motion/ajuste"),
        import("./motion/sala"),
        import("./motion/campo"),
        import("./motion/enxame"),
        import("./motion/amanhecer"),
      ]);
      if (!vivo) return;
      raiz.classList.add("tem-pecas");
      await document.fonts?.ready;
      if (!vivo) return;
      paradas.push(ajustarTudo(raiz));

      const elSala = raiz.querySelector<HTMLElement>("[data-sala]");
      if (elSala) {
        const s = sala(elSala);
        paradas.push(s.destruir);
        if (scrollY < 40) void s.abrir();
      }
      raiz.querySelectorAll<HTMLElement>("[data-arte]").forEach((arte) => {
        const canvas = arte.querySelector<HTMLCanvasElement>("canvas[data-campo]");
        if (canvas) paradas.push(campo(canvas, arte));
      });
      const elEnxame = raiz.querySelector<HTMLElement>("[data-enxame]");
      if (elEnxame) paradas.push(enxame(elEnxame));
      const elAmanhecer = raiz.querySelector<HTMLElement>("[data-amanhecer]");
      if (elAmanhecer) paradas.push(amanhecer(elAmanhecer));
    })();

    return () => {
      vivo = false;
      paradas.forEach((p) => p());
      raiz.classList.remove("tem-pecas");
    };
  }, []);

  return null;
}
