// The swarm, ported from the Kairo template (motion/enxame.js) and scoped to one section: agents build movement 3 in
// front of the reader, like colleagues in a multiplayer editor. Here it is the argument itself: this is the movement
// where AI starts working, so the screen is assembled by agents while you watch.
//
// Each [data-camada] is a layer. Building a layer is two tasks:
//   1. skeleton: an agent goes to its corner and drags the selection box to the other corner (live size), and the
//      box keeps the grey draft fill;
//   2. content: an agent (another one, sometimes) comes back and applies the layer: types the text, lights the title
//      letters, shows the block.
// [data-ajusta="dx,dy"]: the element is born out of place and an agent drags it back; it snaps with a guide line.
// The section starts building when its top passes 62% of the screen. If it leaves the screen mid-build it closes at
// once, so nobody comes back to a piece no one is watching.
import { gsap } from "gsap";

import { CORES, desenhaAgentes, modo, novoAgente, vai, clique, type Agente } from "./agentes";
import { caixa, limpaEtiquetas, type Caixa, type Retangulo } from "./caixas";
import { divide, digita, junta, type Divisao } from "./digita";

type Tipo = "texto" | "titulo" | "bloco";
type Estado = "oculta" | "esqueleto" | "pronta";

interface Camada {
  el: HTMLElement;
  tipo: Tipo;
  casca: boolean;
  estado: Estado;
  pai: Camada | null;
  caixa: Caixa | null;
  div: Divisao | null;
  html: string | null;
  ajuste: [number, number] | null;
}

interface Tarefa {
  fase: "esqueleto" | "conteudo";
  c: Camada;
  em: number;
  x: number;
  y: number;
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const relogio = (): number => gsap.globalTimeline.time();
const espera = (s: number): Promise<boolean> =>
  new Promise((res) => {
    gsap.to({}, { duration: s, onComplete: () => res(true), onInterrupt: () => res(false) });
  });
const anima = (alvo: object, vars: gsap.TweenVars): Promise<boolean> =>
  new Promise((res) => {
    gsap.to(alvo, { ...vars, onComplete: () => res(true), onInterrupt: () => res(false) });
  });

export function enxame(sec: HTMLElement): () => void {
  const palco = sec.querySelector<HTMLElement>("[data-enxame-palco]");
  const barra = sec.querySelector<HTMLElement>("[data-barra]");
  if (!palco) return () => {};
  const celular = matchMedia("(max-width: 760px)").matches;

  const camadas: Camada[] = Array.from(sec.querySelectorAll<HTMLElement>("[data-camada]")).map((el) => ({
    el,
    tipo: (el.dataset.camada as Tipo) ?? "bloco",
    casca: !!el.querySelector("[data-camada]"),
    estado: "oculta",
    pai: null,
    caixa: null,
    div: null,
    html: null,
    ajuste: null,
  }));
  const porEl = new Map(camadas.map((c) => [c.el, c]));
  for (const c of camadas) {
    const p = c.el.parentElement?.closest<HTMLElement>("[data-camada]");
    c.pai = p ? porEl.get(p) ?? null : null;
  }

  // ---------- the bar ----------
  const nAg = barra?.querySelector<HTMLElement>("[data-n]");
  const nFeitas = barra?.querySelector<HTMLElement>("[data-c]");
  const nTotal = barra?.querySelector<HTMLElement>("[data-t]");
  const prog = barra?.querySelector<HTMLElement>("[data-prog]");
  const fala = barra?.querySelector<HTMLElement>("[data-estado]");
  const bolas = barra?.querySelector<HTMLElement>("[data-bolas]");
  const refazer = barra?.querySelector<HTMLButtonElement>("[data-refazer]");
  const mostraCamadas = (n: number): void => {
    if (nFeitas) nFeitas.textContent = String(n);
    if (prog) prog.style.transform = `scaleX(${camadas.length ? n / camadas.length : 1})`;
  };
  const mostraAgentes = (n: number): void => {
    if (nAg) nAg.textContent = String(n);
    if (bolas) bolas.innerHTML = Array.from({ length: Math.min(n, 6) }, (_, i) => `<i style="--c:${CORES[i % CORES.length]}"></i>`).join("");
  };
  if (nTotal) nTotal.textContent = String(camadas.length);

  // ---------- agents ----------
  const ags: Agente[] = [];
  const paraDesenho = desenhaAgentes(ags);
  let geracao = 0;
  let fila: Tarefa[] = [];
  let feitas = 0;
  let estadoSecao: "espera" | "montando" | "pronta" = "espera";
  let inicio = 0;
  let sinal: () => void = () => {};
  let novidade = new Promise<void>((r) => (sinal = r));
  const avisa = (): void => {
    const s = sinal;
    novidade = new Promise<void>((r) => (sinal = r));
    s();
  };

  const origem = (): { x: number; y: number } => {
    const r = palco.getBoundingClientRect();
    return { x: r.left, y: r.top };
  };
  const rect = (el: Element): Retangulo => {
    const r = el.getBoundingClientRect();
    const o = origem();
    return { x: r.left - o.x, y: r.top - o.y, w: r.width, h: r.height };
  };

  function chegam(n: number): void {
    const W = palco!.clientWidth;
    const H = palco!.clientHeight;
    for (let j = 0; j < n; j++) {
      const a = novoAgente(ags.length, palco!);
      const esq = Math.random() < 0.5;
      a.x = esq ? -24 : W + 24;
      a.y = H * rand(0.15, 0.85);
      ags.push(a);
      void vida(a, geracao);
    }
    mostraAgentes(ags.length);
  }

  function finaliza(c: Camada, rapido = false): void {
    if (c.estado === "pronta") return;
    c.estado = "pronta";
    const el = c.el;
    if (c.div) {
      junta(c.div);
      c.div = null;
    }
    if (c.html != null) {
      el.innerHTML = c.html;
      c.html = null;
    }
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "opacity,transform" });
    el.classList.remove("c-viva");
    el.classList.add("c-pronta");
    c.caixa?.some(rapido);
    c.caixa = null;
    feitas++;
    mostraCamadas(feitas);
    if (camadas.every((x) => x.estado === "pronta")) fim();
    else avisa();
  }

  function fim(): void {
    if (estadoSecao === "pronta") return;
    estadoSecao = "pronta";
    fila = [];
    const s = Math.round((performance.now() - inicio) / 100) / 10;
    if (fala) fala.textContent = `Montada por ${ags.length} agentes em ${String(s).replace(".", ",")} s`;
    barra?.classList.add("is-pronta");
    avisa();
  }

  function inicia(): void {
    if (estadoSecao !== "espera") return;
    estadoSecao = "montando";
    inicio = performance.now();
    if (fala) fala.textContent = "Montando a tela…";
    barra?.classList.remove("is-pronta");
    for (const c of camadas) {
      if (c.estado === "pronta") continue;
      const aj = c.el.dataset.ajusta;
      if (aj) {
        const k = celular ? 0.4 : 1;
        const [dx, dy] = aj.split(",").map((n) => Number(n) * k);
        c.ajuste = [dx, dy];
        gsap.set(c.el, { x: dx, y: dy });
      }
    }
    for (const c of camadas) {
      if (c.estado === "pronta") continue;
      const r = rect(c.el);
      if (r.w < 1 || r.h < 1) {
        finaliza(c, true); // hidden at this size (the other situations)
        continue;
      }
      fila.push({ fase: "esqueleto", c, em: 0, x: r.x, y: r.y });
    }
    if (!ags.length) chegam(celular ? 5 : 9);
    avisa();
  }

  // closes the build at once (left the screen)
  function conclui(): void {
    if (estadoSecao !== "montando") return;
    for (const c of camadas) finaliza(c, true);
  }

  // ---------- queue ----------
  // the title jumps the queue; then every skeleton; then the contents
  function disponiveis(): Tarefa[] {
    const t0 = relogio();
    const urgente: Tarefa[] = [];
    const esq: Tarefa[] = [];
    const con: Tarefa[] = [];
    for (const t of fila) {
      if (t.em > t0) continue;
      if (t.fase === "esqueleto") {
        esq.push(t);
        continue;
      }
      if (t.c.pai && t.c.pai.estado !== "pronta") continue;
      (t.c.tipo === "titulo" ? urgente : con).push(t);
    }
    return urgente.length ? urgente : esq.length ? esq : con;
  }

  function pega(a: Agente): Tarefa | null {
    const pool = disponiveis().slice(0, 5);
    if (!pool.length) return null;
    let melhor = pool[0];
    let md = Infinity;
    for (const t of pool) {
      const d = Math.hypot(t.x - a.x, t.y - a.y);
      if (d < md) {
        md = d;
        melhor = t;
      }
    }
    fila.splice(fila.indexOf(melhor), 1);
    return melhor;
  }

  // ---------- tasks ----------
  async function esqueleto(a: Agente, c: Camada, gen: number): Promise<void> {
    const vivo = (): boolean => gen === geracao && estadoSecao === "montando" && c.estado !== "pronta";
    const r = rect(c.el);
    if (!(await vai(a, r.x, r.y)) || !vivo()) return;
    modo(a, "mira");
    const cx = caixa(palco!, r, {
      icone: c.tipo === "titulo" || (c.tipo === "bloco" && r.w * r.h > 9000),
      grande: r.w * r.h > 60000,
    });
    c.caixa = cx;
    const p = { k: 0 };
    const dur = Math.min(0.7, Math.max(0.2, 0.16 + Math.sqrt(r.w * r.h) / 1600));
    const ok = await anima(p, {
      k: 1,
      duration: dur,
      ease: "power2.inOut",
      onUpdate() {
        const w = r.w * p.k;
        const h = r.h * p.k;
        a.x = r.x + w;
        a.y = r.y + h;
        cx.tamanho(w, h);
      },
    });
    modo(a, "seta");
    if (!ok || !vivo()) return;
    cx.fixa();
    c.estado = "esqueleto";
    const atraso = rand(0.3, 0.9);
    fila.push({ fase: "conteudo", c, em: relogio() + atraso, x: r.x + Math.min(r.w, 40), y: r.y + Math.min(r.h, 30) });
    gsap.delayedCall(atraso, avisa);
  }

  async function conteudo(a: Agente, c: Camada, gen: number): Promise<void> {
    const vivo = (): boolean => gen === geracao && estadoSecao === "montando" && c.estado !== "pronta";
    if (c.tipo === "texto") {
      c.div = divide(c.el);
      const u0 = c.div.unidades.find((u) => (u.textContent ?? "").trim()) ?? c.div.unidades[0];
      if (!u0) return finaliza(c);
      const r0 = rect(u0);
      if (!(await vai(a, r0.x + 4, r0.y + r0.h * 0.75)) || !vivo()) return;
      modo(a, "texto");
      c.caixa?.digitando();
      c.el.classList.add("c-viva");
      const fonte = parseFloat(getComputedStyle(c.el).fontSize) || 16;
      const ok = await digita(c.div, a, palco!, fonte, origem);
      modo(a, "seta");
      if (ok && vivo() && c.ajuste) await ajusta(a, c, vivo);
      if (ok && vivo()) finaliza(c);
      return;
    }
    const r = rect(c.el);
    const px = r.x + r.w * rand(0.3, 0.7);
    const py = r.y + Math.min(r.h, innerHeight * 0.8) * rand(0.3, 0.7);
    if (!(await vai(a, px, py)) || !vivo()) return;
    clique(a, palco!);
    if (c.tipo === "titulo") await acendeTitulo(c);
    else await revelaBloco(c);
    if (vivo() && c.ajuste) await ajusta(a, c, vivo);
    if (vivo()) finaliza(c);
  }

  // title: the letters light up in loose order, flickering like neon switching on
  function acendeTitulo(c: Camada): Promise<boolean> {
    const el = c.el;
    c.html = el.innerHTML;
    el.innerHTML = Array.from(el.textContent ?? "")
      .map((l) => `<span class="letra">${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`)
      .join("");
    el.classList.add("c-viva");
    c.caixa?.some(false, 0.5);
    c.caixa = null;
    const letras = gsap.utils.shuffle(Array.from(el.querySelectorAll(".letra")));
    const tl = gsap.timeline();
    letras.forEach((l, i) => {
      tl.to(
        l,
        {
          keyframes: [
            { opacity: 1, duration: 0.04 },
            { opacity: 0.15, duration: 0.05 },
            { opacity: 1, duration: 0.04 },
            { opacity: 0.5, duration: 0.07 },
            { opacity: 1, duration: 0.12 },
          ],
          ease: "none",
        },
        i * 0.045 + Math.random() * 0.03,
      );
    });
    return new Promise((res) => {
      tl.eventCallback("onComplete", () => res(true));
      tl.eventCallback("onInterrupt", () => res(false));
    });
  }

  async function revelaBloco(c: Camada): Promise<void> {
    c.caixa?.some(false, 0.3);
    c.caixa = null;
    if (c.casca) {
      c.el.classList.add("c-pronta"); // background and border come back through the CSS transition
      await espera(0.3);
      return;
    }
    c.el.classList.add("c-viva");
    await anima(c.el, { startAt: { opacity: 0, scale: 0.94 }, opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" });
  }

  // guide line flashing on the aligned edge when an element snaps
  function guia(r: Retangulo, vertical: boolean): void {
    const el = document.createElement("i");
    el.className = "guia";
    if (vertical) Object.assign(el.style, { left: `${r.x}px`, top: `${r.y - 70}px`, width: "1px", height: `${r.h + 140}px` });
    else Object.assign(el.style, { left: `${r.x - 90}px`, top: `${r.y}px`, width: `${r.w + 180}px`, height: "1px" });
    palco!.append(el);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.08 });
    gsap.to(el, { opacity: 0, duration: 0.35, delay: 0.55, onComplete: () => el.remove(), onInterrupt: () => el.remove() });
  }

  async function ajusta(a: Agente, c: Camada, vivo: () => boolean): Promise<void> {
    if (!c.ajuste) return;
    c.caixa?.some(false, 0.2);
    c.caixa = null;
    const el = c.el;
    const [dx, dy] = c.ajuste;
    const r = rect(el); // still out of place
    const ox = r.w * rand(0.35, 0.6);
    const oy = Math.min(r.h * 0.5, 60);
    if (!(await espera(rand(0.15, 0.35))) || !vivo()) return;
    if (!(await vai(a, r.x + ox, r.y + oy)) || !vivo()) return;
    const cx = caixa(palco!, r);
    cx.tamanho(r.w, r.h);
    cx.el.classList.add("fixa");
    if (!(await espera(0.14)) || !vivo()) return cx.some(true);
    clique(a, palco!);
    const p = { k: 0 };
    const segue = (): void => {
      gsap.set(el, { x: dx * (1 - p.k), y: dy * (1 - p.k) });
      cx.el.style.transform = `translate(${r.x - dx * p.k}px, ${r.y - dy * p.k}px)`;
      a.x = r.x - dx * p.k + ox;
      a.y = r.y - dy * p.k + oy;
    };
    // drags it almost to its place...
    let ok = await anima(p, { k: 0.86, duration: Math.min(0.9, 0.45 + Math.hypot(dx, dy) / 400), ease: "power2.inOut", onUpdate: segue });
    if (!ok || !vivo()) return cx.some(true);
    // ...and snaps, with the guide on the edge that aligned
    const alvoFinal = { x: r.x - dx, y: r.y - dy, w: r.w, h: r.h };
    if (dx) guia(alvoFinal, true);
    if (dy) guia(alvoFinal, false);
    ok = await anima(p, { k: 1, duration: 0.1, ease: "power1.out", onUpdate: segue });
    cx.some(false, 0.35);
    if (ok && vivo()) await espera(0.2);
  }

  // idle: wander loosely around the section while it is on screen
  let naTela = false;
  async function vaga(a: Agente, gen: number): Promise<void> {
    if (estadoSecao !== "pronta" || !naTela) {
      await Promise.race([novidade, espera(1.2)]);
      return;
    }
    const W = palco!.clientWidth;
    const H = palco!.clientHeight;
    await vai(a, W * rand(0.06, 0.94), H * rand(0.1, 0.9), { dur: rand(1.6, 2.8), curva: 0.4, ease: "sine.inOut" });
    if (gen === geracao) await Promise.race([novidade, espera(rand(0.4, 1.6))]);
  }

  async function vida(a: Agente, gen: number): Promise<void> {
    while (gen === geracao) {
      const t = estadoSecao === "montando" ? pega(a) : null;
      if (t) {
        try {
          await (t.fase === "esqueleto" ? esqueleto(a, t.c, gen) : conteudo(a, t.c, gen));
        } catch (e) {
          console.error(e);
        }
        modo(a, "seta");
      } else {
        await vaga(a, gen);
      }
    }
  }

  // ---------- start, stop, rebuild ----------
  sec.classList.add("monta");
  mostraCamadas(0);
  const entra = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) inicia();
    },
    { rootMargin: "0px 0px -38% 0px" },
  );
  entra.observe(sec);
  const tela = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (!naTela) conclui();
    avisa();
  });
  tela.observe(sec);

  const aoRefazer = (): void => {
    for (const c of camadas) {
      c.caixa?.some(true);
      Object.assign(c, { estado: "oculta", caixa: null, div: null, ajuste: null });
      if (c.html != null) {
        c.el.innerHTML = c.html;
        c.html = null;
      }
      c.el.classList.remove("c-pronta", "c-viva");
    }
    limpaEtiquetas();
    feitas = 0;
    fila = [];
    estadoSecao = "espera";
    mostraCamadas(0);
    inicia();
  };
  refazer?.addEventListener("click", aoRefazer);

  return () => {
    geracao++;
    entra.disconnect();
    tela.disconnect();
    refazer?.removeEventListener("click", aoRefazer);
    paraDesenho();
    for (const a of ags) {
      a.mov?.kill();
      a.el.remove();
    }
    for (const c of camadas) finaliza(c, true);
    sec.classList.remove("monta");
  };
}
