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
// The build runs by itself once the section is in view, faster than real time so the screen is assembled in a few
// seconds (round 34: it no longer waits for the scroll). If the section leaves the screen first, everything still open
// closes at once, so it never stays half-built. After that the clock runs on real time and the agents wander.
import { gsap } from "gsap";

import { desenhaAgentes, modo, novoAgente, vai, clique, type Agente } from "./agentes";
import { caixa, type Caixa, type Retangulo } from "./caixas";
import { divide, digita, junta, mede, type Divisao, type Medida } from "./digita";
import { relogio } from "./relogio";

type Tipo = "texto" | "titulo" | "bloco";
type Estado = "oculta" | "esqueleto" | "pronta";

interface Camada {
  el: HTMLElement;
  tipo: Tipo;
  casca: boolean;
  cartao: boolean; // inside the three use cards: on a phone these wait for the text column
  estado: Estado;
  pai: Camada | null;
  caixa: Caixa | null;
  div: Divisao | null;
  html: string | null;
  ajuste: [number, number] | null;
  r: Retangulo | null; // measured once at the start (round 38): a rect read per task forced a page layout each time
  medida: Medida | null; // text: the caret stops, measured in the same batch
}

interface Tarefa {
  fase: "esqueleto" | "conteudo";
  c: Camada;
  em: number;
  x: number;
  y: number;
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const espera = (s: number): Promise<boolean> =>
  new Promise((res) => {
    relogio.to({}, { duration: s, onComplete: () => res(true), onInterrupt: () => res(false) });
  });
const anima = (alvo: object, vars: gsap.TweenVars): Promise<boolean> =>
  new Promise((res) => {
    relogio.to(alvo, { ...vars, onComplete: () => res(true), onInterrupt: () => res(false) });
  });

/** The build runs at this multiple of real time (about four seconds on a desktop, five on a phone). */
const RITMO = 4;
const RITMO_CELULAR = 3;

export function enxame(sec: HTMLElement): () => void {
  const palco = sec.querySelector<HTMLElement>("[data-enxame-palco]");
  const trilho = sec.closest<HTMLElement>("[data-enxame-trilho]");
  if (!palco || !trilho) return () => {};
  const celular = matchMedia("(max-width: 760px)").matches;

  const camadas: Camada[] = Array.from(sec.querySelectorAll<HTMLElement>("[data-camada]")).map((el) => ({
    el,
    tipo: (el.dataset.camada as Tipo) ?? "bloco",
    casca: !!el.querySelector("[data-camada]"),
    cartao: !!el.closest(".usos"),
    estado: "oculta",
    pai: null,
    caixa: null,
    div: null,
    html: null,
    ajuste: null,
    r: null,
    medida: null,
  }));
  for (const c of camadas) if (c.casca) c.el.classList.add("c-casca");
  const porEl = new Map(camadas.map((c) => [c.el, c]));
  for (const c of camadas) {
    const p = c.el.parentElement?.closest<HTMLElement>("[data-camada]");
    c.pai = p ? porEl.get(p) ?? null : null;
  }

  // ---------- agents ----------
  const ags: Agente[] = [];
  const paraDesenho = desenhaAgentes(ags);
  let geracao = 0;
  let fila: Tarefa[] = [];
  let estadoSecao: "espera" | "montando" | "pronta" = "espera";
  let livre = false; // build done: the clock runs on real time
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
    if (camadas.every((x) => x.estado === "pronta")) fim();
    else avisa();
  }

  function fim(): void {
    if (estadoSecao === "pronta") return;
    estadoSecao = "pronta";
    fila = [];
    livre = true;
    sec.classList.add("pronta");
    avisa();
  }

  function inicia(): void {
    if (estadoSecao !== "espera") return;
    estadoSecao = "montando";
    // reads first: GSAP caches each layer's transform here, in one layout, instead of parsing it (a forced layout)
    // the first time a layer is tweened or set (round 38)
    for (const c of camadas) if (c.estado !== "pronta") gsap.getProperty(c.el, "scale");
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
    // Writes first (split every text into letters), then every read in one batch, so the page lays out once here
    // instead of once per task (round 38). A layer inside a block that an agent drags back into place is measured
    // later, at its task, because the drag moves it.
    const deslocada = (c: Camada): boolean => {
      for (let p = c.pai; p; p = p.pai) if (p.ajuste) return true;
      return false;
    };
    for (const c of camadas) if (c.estado !== "pronta" && c.tipo === "texto") c.div = divide(c.el);
    const o = origem();
    const medidas = camadas.map((c) => {
      if (c.estado === "pronta") return null;
      const r = rect(c.el);
      const fixa = !deslocada(c);
      if (fixa) c.r = r;
      if (fixa && c.div) c.medida = mede(c.div, parseFloat(getComputedStyle(c.el).fontSize) || 16, o);
      return r;
    });
    camadas.forEach((c, i) => {
      const r = medidas[i];
      if (!r) return;
      if (r.w < 1 || r.h < 1) {
        finaliza(c, true); // hidden at this size (the other situations)
        return;
      }
      fila.push({ fase: "esqueleto", c, em: 0, x: r.x, y: r.y });
    });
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
    const t0 = relogio.agora();
    // on a phone the text column is built first, then the cards
    const textoAntes = celular && camadas.some((c) => !c.cartao && c.estado !== "pronta");
    const urgente: Tarefa[] = [];
    const esq: Tarefa[] = [];
    const con: Tarefa[] = [];
    for (const t of fila) {
      if (t.em > t0) continue;
      if (textoAntes && t.c.cartao) continue;
      // a layer inside a block that is still out of place waits for the block, or its box would be left behind
      if (t.c.pai?.ajuste && t.c.pai.estado !== "pronta") continue;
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
    const r = c.r ?? rect(c.el);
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
    fila.push({ fase: "conteudo", c, em: relogio.agora() + atraso, x: r.x + Math.min(r.w, 40), y: r.y + Math.min(r.h, 30) });
    relogio.depois(atraso, avisa);
  }

  async function conteudo(a: Agente, c: Camada, gen: number): Promise<void> {
    const vivo = (): boolean => gen === geracao && estadoSecao === "montando" && c.estado !== "pronta";
    if (c.tipo === "texto") {
      c.div ??= divide(c.el);
      c.medida ??= mede(c.div, parseFloat(getComputedStyle(c.el).fontSize) || 16, origem());
      const { inicio, altura } = c.medida;
      if (!inicio) return finaliza(c);
      if (!(await vai(a, inicio.x + 4, inicio.y + altura * 0.75)) || !vivo()) return;
      modo(a, "texto");
      c.caixa?.digitando();
      c.el.classList.add("c-viva");
      const ok = await digita(c.div, a, palco!, c.medida);
      modo(a, "seta");
      if (ok && vivo() && c.ajuste) await ajusta(a, c, vivo);
      if (ok && vivo()) finaliza(c);
      return;
    }
    const r = c.r ?? rect(c.el);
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
    const tl = relogio.timeline();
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
    relogio.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.08 });
    relogio.fromTo(el, { opacity: 1 }, { opacity: 0, duration: 0.35, delay: 0.55, immediateRender: false, onComplete: () => el.remove(), onInterrupt: () => el.remove() });
  }

  async function ajusta(a: Agente, c: Camada, vivo: () => boolean): Promise<void> {
    if (!c.ajuste) return;
    c.caixa?.some(false, 0.2);
    c.caixa = null;
    const el = c.el;
    const [dx, dy] = c.ajuste;
    const r = c.r ?? rect(el); // still out of place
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

  // ---------- the clock ----------
  // starts once the section top passes 70% of the screen and runs on its own; no scroll runway
  const mestre = gsap.timeline({ paused: true });
  relogio.usa(mestre);
  const ritmo = celular ? RITMO_CELULAR : RITMO;
  // the start is watched by an observer, not by a rect read on every frame (round 38: that read forced a layout)
  const passo = (_t: number, dt: number): void => {
    if (estadoSecao !== "espera") mestre.time(mestre.time() + (dt / 1000) * (livre ? 1 : ritmo));
  };
  gsap.ticker.add(passo);
  const largada = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        largada.disconnect();
        inicia();
      }
    },
    { rootMargin: "0px 0px -30% 0px" },
  );
  largada.observe(trilho);

  // ---------- start, stop ----------
  sec.classList.add("monta");
  const tela = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (!naTela) conclui();
    avisa();
  });
  tela.observe(sec);

  return () => {
    geracao++;
    gsap.ticker.remove(passo);
    largada.disconnect();
    tela.disconnect();
    paraDesenho();
    for (const a of ags) {
      a.mov?.kill();
      a.el.remove();
    }
    for (const c of camadas) finaliza(c, true);
    mestre.kill();
    relogio.usa(null);
    sec.classList.remove("monta", "pronta");
  };
}
