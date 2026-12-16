// Integrations, ported from the Trami template (motion/integracoes.js + motion/escala.js) for movement 5: the systems
// the company already uses around the Painel OS, tied by curved wires drawn from the design positions. One wire at a
// time lights up and a light runs along it: data coming in (system to panel) or an action going out (panel to system,
// the system gets a check). Hover lights the wire and shows the name. Same mechanic, v2 colours.

// Desktop stage 1200 x 480; on phones it stands up (600 x 700) with the positions in data-xm / data-ym.
const PALCO = { w: 1200, h: 480, hub: { x: 600, y: 218 } };
const PALCO_CELULAR = { w: 600, h: 700, hub: { x: 300, y: 300 } };
const NS = "http://www.w3.org/2000/svg";

const espera = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** `parado` (prefers-reduced-motion): lay the stage out and draw the wires, with no running light. */
export function integracoes(raiz: HTMLElement, { parado = false }: { parado?: boolean } = {}): () => void {
  const palco = raiz.querySelector<HTMLElement>("[data-integra]");
  const svg = palco?.querySelector<SVGSVGElement>("[data-fios]");
  const hub = palco?.querySelector<HTMLElement>(".itg__hub");
  if (!palco || !svg || !hub) return () => {};
  const tiles = Array.from(palco.querySelectorAll<HTMLElement>(".itg__app"));
  const celular = matchMedia("(max-width: 760px)");
  let vivo = true;

  // scale the whole stage like a print: --escala = container width / design width
  const card = palco.parentElement!;
  const ro = new ResizeObserver(() => {
    const de = celular.matches ? PALCO_CELULAR.w : PALCO.w;
    palco.style.setProperty("--escala", (card.clientWidth / de).toFixed(4));
  });
  ro.observe(card);

  const fios = tiles.map((t) => {
    const p = document.createElementNS(NS, "path");
    svg.append(p);
    t.addEventListener("pointerenter", () => p.classList.add("aceso"));
    t.addEventListener("pointerleave", () => {
      if (!p.dataset.vivo) p.classList.remove("aceso");
    });
    return p;
  });
  const desenha = (): void => {
    const cel = celular.matches;
    const { w, h, hub: c } = cel ? PALCO_CELULAR : PALCO;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    tiles.forEach((t, i) => {
      const x = Number(cel ? t.dataset.xm : t.dataset.x);
      const y = Number(cel ? t.dataset.ym : t.dataset.y);
      t.style.left = `${x}px`;
      t.style.top = `${y}px`;
      const meio = (x + c.x) / 2;
      fios[i].setAttribute("d", `M${x} ${y} C${meio} ${y} ${meio} ${c.y} ${c.x} ${c.y}`);
    });
  };
  desenha();
  celular.addEventListener("change", desenha);
  if (parado) {
    return () => {
      ro.disconnect();
      celular.removeEventListener("change", desenha);
    };
  }
  const luz = document.createElementNS(NS, "circle");
  luz.setAttribute("r", "5");
  luz.style.opacity = "0";
  svg.append(luz);

  let visivel = false;
  const io = new IntersectionObserver(([e]) => (visivel = e.isIntersecting), { threshold: 0.25 });
  io.observe(palco);
  const quando = async (): Promise<void> => {
    while (vivo && (!visivel || document.hidden)) await espera(350);
  };

  const corre = (path: SVGPathElement, dur: number, volta: boolean): Promise<void> =>
    new Promise((res) => {
      const L = path.getTotalLength();
      const t0 = performance.now();
      luz.style.opacity = "1";
      const q = (t: number): void => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const pt = path.getPointAtLength((volta ? 1 - e : e) * L);
        luz.setAttribute("cx", pt.x.toFixed(1));
        luz.setAttribute("cy", pt.y.toFixed(1));
        if (k < 1 && vivo) requestAnimationFrame(q);
        else {
          luz.style.opacity = "0";
          res();
        }
      };
      requestAnimationFrame(q);
    });

  void (async () => {
    const ordem = [4, 10, 0, 7, 2, 11, 5, 1, 9, 3, 8, 6];
    for (let k = 0; vivo; k++) {
      await quando();
      if (!vivo) return;
      const i = ordem[k % ordem.length];
      const saida = k % 2 === 1; // alternates: data comes in, an action goes out
      const p = fios[i];
      p.dataset.vivo = "1";
      p.classList.add("aceso");
      await corre(p, 1100, saida);
      if (saida) {
        tiles[i].classList.add("feito");
        setTimeout(() => tiles[i].classList.remove("feito"), 2200);
      } else {
        hub.classList.remove("recebe");
        void hub.offsetWidth;
        hub.classList.add("recebe");
      }
      setTimeout(() => {
        delete p.dataset.vivo;
        p.classList.remove("aceso");
      }, 1400);
      await espera(500);
    }
  })();

  return () => {
    vivo = false;
    ro.disconnect();
    io.disconnect();
    celular.removeEventListener("change", desenha);
  };
}
