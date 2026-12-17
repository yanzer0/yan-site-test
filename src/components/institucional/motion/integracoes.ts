// Integrations, ported from the Trami template (motion/integracoes.js + motion/escala.js) for movement 5: the systems
// the company already uses around the Painel OS, tied by curved wires drawn from the design positions. One wire at a
// time lights up and a light runs along it: data coming in (system to panel) or an action going out (panel to system,
// the system gets a check). Hover lights the wire and shows the name. Same mechanic, v2 colours.
// Over the card, the steps of the Colina "como funciona" section (Profitize): the four example situations turn by
// themselves (about 5 s each, the bar in the pill is the clock), the line under them changes and only the systems of
// that situation stay lit and get the running light. A click on a step stops the turning; off screen it pauses.

// Desktop stage 1200 x 480; on phones it stands up (600 x 700) with the positions in data-xm / data-ym.
const PALCO = { w: 1200, h: 480, hub: { x: 600, y: 218 } };
const PALCO_CELULAR = { w: 600, h: 700, hub: { x: 300, y: 300 } };
const NS = "http://www.w3.org/2000/svg";
const DURA = 5400; // ms on each step before the next one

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
    p.dataset.sit = t.dataset.sit ?? "";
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

  // the steps: which situation is on, kept on the article as data-passo and --i (the pill's place)
  const artigo = raiz.closest<HTMLElement>("[data-passos-integra]");
  const botoes = Array.from(artigo?.querySelectorAll<HTMLButtonElement>(".giro__botao") ?? []);
  const frases = Array.from(artigo?.querySelectorAll<HTMLElement>(".giro__frase") ?? []);
  const relogio = artigo?.querySelector<HTMLElement>(".giro__pilula i") ?? null;
  let sit = "";
  const marca = (s: string): void => {
    sit = s;
    if (!artigo) return;
    artigo.dataset.passo = s;
    artigo.style.setProperty("--i", String(botoes.findIndex((b) => b.dataset.passo === s)));
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.passo === s)));
    frases.forEach((f) => f.setAttribute("aria-hidden", String(f.dataset.frase !== s)));
    tiles.forEach((t, i) => {
      const dentro = (t.dataset.sit ?? "").split(" ").includes(s);
      t.classList.toggle("fora", !dentro);
      fios[i].classList.toggle("fora", !dentro);
    });
  };
  // start from the situation chosen in the tabs above
  const escolhida = (): string =>
    document.querySelector<HTMLInputElement>('input[name="situacao"]:checked')?.id.replace("sit-", "") ?? "1";
  let manual = false;
  let relogioVivo: Animation | null = null;
  let naTela = false;
  const conta = (): void => {
    relogioVivo?.cancel();
    if (manual || parado || !relogio || !botoes.length) return;
    relogioVivo = relogio.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: DURA,
      easing: "linear",
      fill: "forwards",
    });
    relogioVivo.onfinish = () => {
      const k = botoes.findIndex((b) => b.dataset.passo === sit);
      marca(botoes[(k + 1) % botoes.length].dataset.passo ?? "1");
      conta();
    };
    if (!naTela) relogioVivo.pause();
  };
  const escolhe = (e: Event): void => {
    const b = (e.currentTarget as HTMLElement).dataset.passo;
    if (!b) return;
    manual = true;
    relogioVivo?.cancel();
    artigo?.classList.add("giro-parado");
    marca(b);
  };
  botoes.forEach((b) => b.addEventListener("click", escolhe));
  let comecou = false;
  const ioPassos = new IntersectionObserver(
    ([e]) => {
      naTela = e.isIntersecting;
      if (!naTela) return void relogioVivo?.pause();
      if (!comecou) {
        comecou = true;
        if (!manual) marca(escolhida());
        conta();
      } else relogioVivo?.play();
    },
    { threshold: 0.3 },
  );
  if (artigo) {
    marca(escolhida());
    ioPassos.observe(artigo);
  }
  const paraPassos = (): void => {
    ioPassos.disconnect();
    relogioVivo?.cancel();
    botoes.forEach((b) => b.removeEventListener("click", escolhe));
  };

  if (parado) {
    return () => {
      ro.disconnect();
      celular.removeEventListener("change", desenha);
      paraPassos();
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
      const daqui = ordem.filter((j) => !sit || fios[j].dataset.sit?.split(" ").includes(sit));
      const roda = daqui.length ? daqui : ordem;
      const i = roda[k % roda.length];
      const saida = k % 2 === 1; // alternates: data comes in, an action goes out
      const p = fios[i];
      p.dataset.vivo = "1";
      p.classList.add("aceso");
      await corre(p, 1100, saida);
      if (saida) {
        tiles[i].classList.add("feito");
        setTimeout(() => tiles[i].classList.remove("feito"), 2200);
      } else {
        hub.classList.remove("itg__hub--chega");
        void hub.offsetWidth;
        hub.classList.add("itg__hub--chega");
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
    paraPassos();
  };
}
