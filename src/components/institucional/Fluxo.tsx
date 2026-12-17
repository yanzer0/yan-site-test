"use client";

import { Database, Inbox, RotateCw, Sparkles, UserCheck, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import type { Passo } from "@/app/institucional/casos";
import { inclina } from "@/components/institucional/motion/inclina";
import { desenhaFluxo, type Ligacao } from "@/components/institucional/motion/desenhaFluxo";

const ROTULO: Record<Passo["tipo"], { nome: string; Icone: LucideIcon }> = {
  entrada: { nome: "Entrada", Icone: Inbox },
  ia: { nome: "IA", Icone: Sparkles },
  equipe: { nome: "Equipe", Icone: UserCheck },
  sistema: { nome: "Sistema", Icone: Database },
};

const numero = (i: number): string => String(i + 1).padStart(2, "0");

/**
 * A case as a flowchart, in the style of the flows we hand to clients: one short numbered card per step, the AI lane
 * on top and the team and systems lane below on a wide screen, a single column on a phone. Each card leans under the
 * mouse like the movement windows and turns over on click to show the detail of the step. Every text is in the server
 * HTML; the curved connectors are measured from the real card boxes, and opening the case draws the flow with
 * cursors, card by card (motion/desenhaFluxo.ts).
 */
export function Fluxo({ passos, titulo }: { passos: readonly Passo[]; titulo: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const ponta = `fluxo-ponta-${useId().replace(/:/g, "")}`;
  const [ligacoes, setLigacoes] = useState<Ligacao[]>([]);
  const [tam, setTam] = useState({ w: 0, h: 0 });
  const [virado, setVirado] = useState<boolean[]>(() => passos.map(() => false));
  const [pedeDesenho, setPedeDesenho] = useState(0);

  // connectors follow the real card boxes, at any width
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = (): void => {
      if (el.offsetWidth === 0) return;
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".fluxo__passo")).map((c) => ({
        l: c.offsetLeft,
        r: c.offsetLeft + c.offsetWidth,
        t: c.offsetTop,
        b: c.offsetTop + c.offsetHeight,
      }));
      const lista: Ligacao[] = [];
      for (let i = 0; i < cards.length - 1; i += 1) {
        const a = cards[i];
        const b = cards[i + 1];
        if (b.l >= a.r - 1) {
          const y1 = (a.t + a.b) / 2;
          const y2 = (b.t + b.b) / 2;
          const k = (b.l - a.r) / 2;
          lista.push({ eixo: "x", x1: a.r, y1, x2: b.l, y2, d: `M${a.r} ${y1} C${a.r + k} ${y1} ${b.l - k} ${y2} ${b.l} ${y2}` });
        } else {
          const x1 = (a.l + a.r) / 2;
          const x2 = (b.l + b.r) / 2;
          const k = (b.t - a.b) / 2;
          lista.push({ eixo: "y", x1, y1: a.b, x2, y2: b.t, d: `M${x1} ${a.b} C${x1} ${a.b + k} ${x2} ${b.t - k} ${x2} ${b.t}` });
        }
      }
      setTam({ w: el.offsetWidth, h: el.offsetHeight });
      setLigacoes(lista);
    };
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the lean under the mouse, the same as the movement windows
  useEffect(() => {
    const el = caixa.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fins = Array.from(el.querySelectorAll<HTMLElement>(".fluxo__palco")).map(inclina);
    return () => fins.forEach((f) => f());
  }, []);

  // opening the case asks for the drawing; it runs once the connectors are measured. The request and the running
  // drawing live in refs, so a later measurement (a resize) neither restarts nor kills it.
  const pedido = useRef(false);
  const paraDesenho = useRef<(() => void) | null>(null);
  useEffect(() => {
    const caso = caixa.current?.closest("details");
    if (!caso) return;
    const alterna = (): void => {
      paraDesenho.current?.();
      paraDesenho.current = null;
      if (!caso.open) return;
      setVirado(passos.map(() => false));
      pedido.current = true;
      setPedeDesenho((n) => n + 1);
    };
    caso.addEventListener("toggle", alterna);
    if (caso.open) alterna();
    return () => {
      caso.removeEventListener("toggle", alterna);
      paraDesenho.current?.();
    };
  }, [passos]);

  useEffect(() => {
    const el = caixa.current;
    if (!pedido.current || !el || ligacoes.length !== passos.length - 1 || tam.w === 0) return;
    pedido.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    paraDesenho.current = desenhaFluxo(el, ligacoes);
  }, [pedeDesenho, ligacoes, passos.length, tam.w]);

  return (
    <div ref={caixa} className="fluxo" style={{ "--n": passos.length } as CSSProperties}>
      <ol className="fluxo__trilho" aria-label={`Fluxo: ${titulo}`}>
        <li className="fluxo__raia fluxo__raia--ia" aria-hidden="true">
          <span>A IA faz</span>
        </li>
        <li className="fluxo__raia fluxo__raia--equipe" aria-hidden="true">
          <span>Equipe e sistemas</span>
        </li>
        {passos.map((p, i) => {
          const { nome, Icone } = ROTULO[p.tipo];
          return (
            <li
              key={p.titulo}
              className={`fluxo__passo fluxo__passo--${p.tipo}${virado[i] ? " is-virado" : ""}`}
              style={{ "--col": i + 2 } as CSSProperties}
            >
              <button
                type="button"
                className="fluxo__palco"
                aria-pressed={virado[i]}
                onClick={() => setVirado((v) => v.map((x, k) => (k === i ? !x : x)))}
              >
                <span className="fluxo__inclina">
                  <span className="fluxo__vira">
                    <span className="fluxo__face fluxo__face--frente">
                      <span className="fluxo__topo">
                        <span className="fluxo__tag">
                          <Icone size={14} strokeWidth={2} aria-hidden="true" />
                          {nome}
                        </span>
                        <span className="fluxo__num">{numero(i)}</span>
                      </span>
                      <span className="fluxo__titulo">{p.titulo}</span>
                      <RotateCw className="fluxo__gira" size={13} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="fluxo__face fluxo__face--verso">
                      <span className="fluxo__topo">
                        <span className="fluxo__tag">O que acontece</span>
                        <span className="fluxo__num">{numero(i)}</span>
                      </span>
                      <span className="fluxo__detalhe">{p.detalhe}</span>
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {ligacoes.length > 0 && (
        <svg className="fluxo__linhas" width={tam.w} height={tam.h} viewBox={`0 0 ${tam.w} ${tam.h}`} aria-hidden="true">
          <defs>
            <marker id={ponta} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5">
              <circle cx="4" cy="4" r="3.2" />
            </marker>
            {ligacoes.map((l, i) => {
              const pad = 8;
              return (
                <clipPath key={l.d} id={`${ponta}-c${i}`}>
                  <rect
                    className="fluxo__mascara"
                    x={Math.min(l.x1, l.x2) - pad}
                    y={Math.min(l.y1, l.y2) - pad}
                    width={Math.abs(l.x2 - l.x1) + pad * 2}
                    height={Math.abs(l.y2 - l.y1) + pad * 2}
                  />
                </clipPath>
              );
            })}
          </defs>
          {ligacoes.map((l, i) => (
            <g key={l.d} clipPath={`url(#${ponta}-c${i})`}>
              <path d={l.d} markerStart={`url(#${ponta})`} markerEnd={`url(#${ponta})`} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
