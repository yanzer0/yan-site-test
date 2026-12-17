"use client";

import { Database, Inbox, Sparkles, UserCheck, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import type { Passo } from "@/app/institucional/casos";

const ROTULO: Record<Passo["tipo"], { nome: string; Icone: LucideIcon }> = {
  entrada: { nome: "Entrada", Icone: Inbox },
  ia: { nome: "IA", Icone: Sparkles },
  equipe: { nome: "Equipe", Icone: UserCheck },
  sistema: { nome: "Sistema", Icone: Database },
};

/**
 * A case as a flowchart, in the style of the flows we hand to clients: one short card per step, the AI lane on top
 * and the team and systems lane below on a wide screen, a single column on a phone. The cards are in the server
 * HTML; only the curved connectors are drawn here, measured from the real card boxes, so they follow any layout.
 */
export function Fluxo({ passos, titulo }: { passos: readonly Passo[]; titulo: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const ponta = `fluxo-ponta-${useId().replace(/:/g, "")}`;
  const [linhas, setLinhas] = useState<{ w: number; h: number; d: string[] }>({ w: 0, h: 0, d: [] });

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = (): void => {
      const base = el.getBoundingClientRect();
      if (base.width === 0) return;
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".fluxo__passo")).map((c) => {
        const r = c.getBoundingClientRect();
        return { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top };
      });
      const d: string[] = [];
      for (let i = 0; i < cards.length - 1; i += 1) {
        const a = cards[i];
        const b = cards[i + 1];
        if (b.l >= a.r - 1) {
          // side by side: leave from the right edge, arrive at the left edge
          const y1 = (a.t + a.b) / 2;
          const y2 = (b.t + b.b) / 2;
          const k = (b.l - a.r) / 2;
          d.push(`M${a.r} ${y1} C${a.r + k} ${y1} ${b.l - k} ${y2} ${b.l} ${y2}`);
        } else {
          // stacked: leave from the bottom, arrive at the top
          const x1 = (a.l + a.r) / 2;
          const x2 = (b.l + b.r) / 2;
          const k = (b.t - a.b) / 2;
          d.push(`M${x1} ${a.b} C${x1} ${a.b + k} ${x2} ${b.t - k} ${x2} ${b.t}`);
        }
      }
      setLinhas({ w: base.width, h: base.height, d });
    };
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={caixa} className="fluxo" style={{ "--n": passos.length } as CSSProperties}>
      <ol
        className="fluxo__trilho"
        aria-label={`Fluxo: ${titulo}`}
      >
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
              className={`fluxo__passo fluxo__passo--${p.tipo}`}
              style={{ "--col": i + 2, "--i": i } as CSSProperties}
            >
              <span className="fluxo__tag">
                <Icone size={14} strokeWidth={2} aria-hidden="true" />
                {nome}
              </span>
              <span className="fluxo__titulo">{p.titulo}</span>
            </li>
          );
        })}
      </ol>
      {linhas.d.length > 0 && (
        <svg
          className="fluxo__linhas"
          width={linhas.w}
          height={linhas.h}
          viewBox={`0 0 ${linhas.w} ${linhas.h}`}
          aria-hidden="true"
        >
          <defs>
            <marker id={ponta} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5">
              <circle cx="4" cy="4" r="3.2" />
            </marker>
          </defs>
          {linhas.d.map((d) => (
            <path key={d} d={d} markerStart={`url(#${ponta})`} markerEnd={`url(#${ponta})`} />
          ))}
        </svg>
      )}
    </div>
  );
}
