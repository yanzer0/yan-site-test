// Draws a case flow in front of the reader, with two of the swarm cursors (agentes.ts): one places the cards in order,
// the other pulls each connector from one card to the next, and the next card appears when the line reaches it.
// Only transform and opacity move: the cards pop in, and each line is revealed by a clip rectangle that scales along
// the line while the cursor rides its curve. The drawing waits until the flow is on screen (on a phone it sits below
// the list of deliveries). Never started under reduced motion (Fluxo.tsx); without JavaScript nothing is hidden.
import { gsap } from "gsap";

import { desenhaAgentes, modo, novoAgente, type Agente } from "./agentes";

export interface Ligacao {
  eixo: "x" | "y"; // side by side (desktop lanes) or stacked (phone column)
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  d: string;
}

const PAD = 8; // the clip rectangle margin, the same as in Fluxo.tsx

type Ponto = [number, number];

// point of the connector's cubic at t; the control points sit halfway along the main axis, as in Fluxo.tsx
function naCurva(l: Ligacao, t: number): Ponto {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  if (l.eixo === "x") {
    const k = (l.x2 - l.x1) / 2;
    return [a * l.x1 + b * (l.x1 + k) + c * (l.x2 - k) + d * l.x2, a * l.y1 + b * l.y1 + c * l.y2 + d * l.y2];
  }
  const k = (l.y2 - l.y1) / 2;
  return [a * l.x1 + b * l.x1 + c * l.x2 + d * l.x2, a * l.y1 + b * (l.y1 + k) + c * (l.y2 - k) + d * l.y2];
}

// reveals the line up to the cursor: the clip rectangle scales from the start of the line along its axis
function revela(rect: SVGRectElement, l: Ligacao, ate: Ponto, fim = false): void {
  if (l.eixo === "x") {
    const x0 = l.x1 - PAD;
    const s = fim ? 1 : Math.max(0, (ate[0] - x0) / (l.x2 - l.x1 + 2 * PAD));
    rect.setAttribute("transform", `translate(${x0} 0) scale(${s.toFixed(4)} 1) translate(${-x0} 0)`);
  } else {
    const y0 = l.y1 - PAD;
    const s = fim ? 1 : Math.max(0, (ate[1] - y0) / (l.y2 - l.y1 + 2 * PAD));
    rect.setAttribute("transform", `translate(0 ${y0}) scale(1 ${s.toFixed(4)}) translate(0 ${-y0})`);
  }
}

// a curved move of a cursor, as a tween to place on the timeline (same curve as agentes.ts `vai`)
function vaiPara(a: Agente, x: number, y: number, dur: number): gsap.core.Tween {
  const p = { t: 0 };
  let x0 = 0;
  let y0 = 0;
  let cx = 0;
  let cy = 0;
  return gsap.to(p, {
    t: 1,
    duration: dur,
    ease: "power2.inOut",
    onStart() {
      x0 = a.x;
      y0 = a.y;
      const dx = x - x0;
      const dy = y - y0;
      const d = Math.hypot(dx, dy) || 1;
      const k = 0.18 * d;
      cx = x0 + dx / 2 - (dy / d) * k;
      cy = y0 + dy / 2 + (dx / d) * k;
    },
    onUpdate() {
      const t = p.t;
      const u = 1 - t;
      a.x = u * u * x0 + 2 * u * t * cx + t * t * x;
      a.y = u * u * y0 + 2 * u * t * cy + t * t * y;
    },
  });
}

function clique(a: Agente, palco: HTMLElement): void {
  const el = document.createElement("i");
  el.className = "clique";
  el.style.setProperty("--c", "#1f6f5f");
  el.style.transform = `translate(${a.x}px, ${a.y}px)`;
  palco.append(el);
  gsap.fromTo(
    el,
    { scale: 0.2, opacity: 1 },
    { scale: 1, opacity: 0, duration: 0.42, ease: "power2.out", onComplete: () => el.remove() },
  );
}

export function desenhaFluxo(raiz: HTMLElement, ligacoes: Ligacao[]): () => void {
  const cards = Array.from(raiz.querySelectorAll<HTMLElement>(".fluxo__passo"));
  const mascaras = Array.from(raiz.querySelectorAll<SVGRectElement>(".fluxo__mascara"));
  if (cards.length === 0 || mascaras.length !== ligacoes.length) return () => {};
  const centro = (c: HTMLElement): Ponto => [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2];

  // the blank start: no card, no line
  gsap.set(cards, { opacity: 0, scale: 0.9 });
  mascaras.forEach((m, i) => revela(m, ligacoes[i], [ligacoes[i].x1 - PAD, ligacoes[i].y1 - PAD]));

  const palco = document.createElement("div");
  palco.className = "fluxo__agentes";
  palco.setAttribute("aria-hidden", "true");
  raiz.append(palco);
  const poe = novoAgente(0, palco);
  const liga = novoAgente(1, palco);
  poe.el.style.setProperty("--c", "#c6ff34");
  liga.el.style.setProperty("--c", "#3bd0a0");
  const [cx0, cy0] = centro(cards[0]);
  poe.x = cx0 - 140;
  poe.y = cy0 + 70;
  liga.x = cx0 - 170;
  liga.y = cy0 + 110;
  const paraDesenho = desenhaAgentes([poe, liga]);

  const tl = gsap.timeline({ paused: true });
  const aparece = (c: HTMLElement): gsap.core.Tween =>
    gsap.to(c, { opacity: 1, scale: 1, duration: 0.36, ease: "back.out(1.7)" });

  tl.add(vaiPara(poe, cx0, cy0, 0.55));
  tl.add(() => clique(poe, palco));
  tl.add(aparece(cards[0]));

  ligacoes.forEach((l, i) => {
    const rect = mascaras[i];
    const prox = cards[i + 1];
    const [nx, ny] = centro(prox);
    tl.add(vaiPara(liga, l.x1, l.y1, 0.3), "-=0.2");
    tl.add(() => modo(liga, "mira"));
    const p = { t: 0 };
    const linha = gsap.to(p, {
      t: 1,
      duration: 0.62,
      ease: "power1.inOut",
      onUpdate() {
        const pt = naCurva(l, p.t);
        liga.x = pt[0];
        liga.y = pt[1];
        revela(rect, l, pt);
      },
      onComplete: () => revela(rect, l, [l.x2, l.y2], true),
    });
    tl.add("linha" + i);
    tl.add(linha, "linha" + i);
    tl.add(vaiPara(poe, nx, ny, 0.62), "linha" + i);
    tl.add(() => {
      modo(liga, "seta");
      clique(poe, palco);
    });
    tl.add(aparece(prox));
  });

  tl.to([poe.el, liga.el], { opacity: 0, duration: 0.4, delay: 0.25 });
  // the first card nods, half a turn of the flip and back, to show the cards turn over
  tl.to(cards[0], { rotationY: 26, transformPerspective: 900, duration: 0.34, ease: "power2.inOut", yoyo: true, repeat: 1 }, "-=0.1");

  const limpa = (): void => {
    paraDesenho();
    palco.remove();
  };
  tl.eventCallback("onComplete", () => {
    gsap.set(cards, { clearProps: "opacity,transform" });
    limpa();
  });

  // start when the flow is on screen
  const io = new IntersectionObserver(
    (entradas) => {
      if (entradas.some((e) => e.isIntersecting)) {
        io.disconnect();
        tl.play();
      }
    },
    { threshold: 0.35 },
  );
  io.observe(raiz);

  return () => {
    io.disconnect();
    tl.kill();
    gsap.set(cards, { clearProps: "opacity,transform" });
    mascaras.forEach((m) => m.removeAttribute("transform"));
    limpa();
  };
}
