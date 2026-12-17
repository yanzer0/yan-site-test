import { ArrowUpRight } from "lucide-react";

import { AREAS, CASOS } from "@/app/institucional/casos";

/**
 * "Casos" on the home, from the ProfitizeBuild "Margem" template (section "indice"): a typographic table of
 * delivered work, one row per client, and the row floods with the accent edge to edge under the pointer or the
 * keyboard focus. Only the highlighted cases appear here; the count and the link lead to the page with all of them.
 * Clients are named by segment only (see app/institucional/casos.ts).
 */
export function Casos() {
  const destaques = CASOS.filter((c) => c.destaque);
  return (
    <section id="casos" className="ins-sec indice" data-marco="val" data-tema="dia" aria-labelledby="casos-titulo">
      <div className="indice__miolo">
        <header className="indice__topo">
          <h2 className="indice__titulo" id="casos-titulo">
            O que já está rodando.
          </h2>
          <p className="indice__apoio">
            Cada linha é um cliente da Infuser. O nome fica de fora porque a operação é deles.
          </p>
        </header>

        <ul className="indice__lista">
          {destaques.map((c) => (
            <li key={c.id}>
              <a className="linha" href={`/institucional/casos#${c.id}`}>
                <span className="linha__area">{AREAS[c.area]}</span>
                <span className="linha__segmento">{c.segmento}</span>
                <span className="linha__resumo">{c.resumo}</span>
                <ArrowUpRight className="linha__seta" size={22} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <p className="indice__conta">
          <span>
            {destaques.length} de {CASOS.length} casos
          </span>
          <a className="ins-link indice__todos" href="/institucional/casos">
            Ver todos os casos
          </a>
        </p>
      </div>
    </section>
  );
}
