"use client";

import { ArrowDownRight, Database, Inbox, Sparkles, UserCheck, type LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";

import { AREAS, CASOS, type Caso, type Passo } from "@/app/institucional/casos";
import { mountEsteira } from "@/components/institucional/motion/esteira";

/** Same icons as the flowchart of each case (Fluxo.tsx), so the miniature reads as the same flow. */
const ICONE: Record<Passo["tipo"], LucideIcon> = {
  entrada: Inbox,
  ia: Sparkles,
  equipe: UserCheck,
  sistema: Database,
};

/**
 * The header of the cases page, from the ProfitizeBuild "Esteira" component: the eleven cases on two rows of cards
 * that slide in opposite directions with the scroll. Each card is the whole link to its case below (area, segment,
 * summary, and the case flow in miniature, lime where the AI acts). The set repeats three times for the seamless
 * wrap; a click opens the case and jumps to it (CasosFiltro listens to "caso:abrir"); only the first copy is read
 * by screen readers and reached by the keyboard. Every text is in the server HTML.
 */
function Cartao({ caso, copia }: { caso: Caso; copia: boolean }) {
  return (
    <a
      className="esteira-card"
      href={`#${caso.id}`}
      aria-hidden={copia || undefined}
      tabIndex={copia ? -1 : undefined}
      onClick={(ev) => {
        if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        history.replaceState(null, "", `#${caso.id}`);
        window.dispatchEvent(new CustomEvent("caso:abrir", { detail: caso.id }));
      }}
    >
      <span className="esteira-kicker">{AREAS[caso.area]}</span>
      <span className="esteira-title">{caso.segmento}</span>
      <span className="esteira-body">{caso.resumo}</span>
      <span className="esteira-foot">
        <span className="esteira-mini" aria-hidden="true">
          {caso.fluxo.map((p, i) => {
            const Icone = ICONE[p.tipo];
            return (
              <i
                key={p.titulo}
                className={`esteira-etapa esteira-etapa--${p.tipo}`}
                style={{ "--i": i } as React.CSSProperties}
              >
                <Icone size={12} strokeWidth={2.2} />
              </i>
            );
          })}
        </span>
        <span className="esteira-copy">
          Ver o caso
          <ArrowDownRight size={14} strokeWidth={2} aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}

const FILEIRAS = [CASOS.slice(0, 6), CASOS.slice(6)] as const;

export function EsteiraCasos() {
  const secao = useRef<HTMLElement>(null);
  useEffect(() => (secao.current ? mountEsteira(secao.current) : undefined), []);

  return (
    <nav ref={secao} className="esteira" aria-label="Atalhos para os casos">
      {FILEIRAS.map((fileira, f) => (
        <div key={f} className="esteira__row">
          {[0, 1, 2].map((k) => fileira.map((c) => <Cartao key={`${k}-${c.id}`} caso={c} copia={k > 0} />))}
        </div>
      ))}
    </nav>
  );
}
