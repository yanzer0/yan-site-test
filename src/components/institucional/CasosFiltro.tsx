"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { AREAS, CASOS, type Area } from "@/app/institucional/casos";
import { Fluxo } from "@/components/institucional/Fluxo";

type Filtro = Area | "todos";

/**
 * Every delivered case, from the ProfitizeBuild "Margem" index: working filter pills with the count beside them, and
 * one typographic row per client that floods with the accent under the pointer. Each row opens (native <details>)
 * to show what was built, then the same work as a flowchart. Server-rendered with every case in the HTML; the filter only hides rows.
 */
export function CasosFiltro() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const visiveis = CASOS.filter((c) => filtro === "todos" || c.area === filtro).length;
  const opcoes: [Filtro, string][] = [["todos", "Todos"], ...(Object.entries(AREAS) as [Area, string][])];

  // arriving from a row of the home (/institucional/casos#<id>) opens that case; a card of the header asks for the
  // same through the "caso:abrir" event (the site-wide anchor scroll rewrites the hash without a hashchange)
  useEffect(() => {
    const abre = (id: string, rola: boolean): void => {
      const alvo = document.getElementById(id);
      const caso = alvo?.querySelector("details");
      if (!alvo || !caso) return;
      setFiltro("todos");
      caso.open = true;
      if (rola) requestAnimationFrame(() => alvo.scrollIntoView({ block: "start" }));
    };
    if (window.location.hash) abre(decodeURIComponent(window.location.hash.slice(1)), false);
    const pedido = (ev: Event): void => abre((ev as CustomEvent<string>).detail, true);
    window.addEventListener("caso:abrir", pedido);
    return () => window.removeEventListener("caso:abrir", pedido);
  }, []);

  return (
    <>
      <div className="indice__filtros" role="group" aria-label="Filtrar por área">
        {opcoes.map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            className="indice__pilula"
            aria-pressed={filtro === valor}
            onClick={() => setFiltro(valor)}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <ul className="indice__lista indice__lista--toda">
        {CASOS.map((c) => (
          <li key={c.id} id={c.id} hidden={filtro !== "todos" && c.area !== filtro}>
            <details className="caso" name="casos">
              <summary className="linha">
                <span className="linha__area">{AREAS[c.area]}</span>
                <span className="linha__segmento">{c.segmento}</span>
                <span className="linha__resumo">{c.resumo}</span>
                <span className="linha__abre" aria-hidden="true">
                  <Plus size={18} strokeWidth={2} />
                </span>
              </summary>
              <div className="caso__corpo">
                <ol className="caso__entregas">
                  {c.entregas.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ol>
                <Fluxo passos={c.fluxo} titulo={c.segmento} />
              </div>
            </details>
          </li>
        ))}
      </ul>

      <p className="indice__conta" aria-live="polite">
        <span>
          {visiveis} de {CASOS.length} casos
        </span>
      </p>
    </>
  );
}
