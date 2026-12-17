import { Plus } from "lucide-react";

import { DUVIDAS } from "@/app/institucional/casos";

/**
 * "Dúvidas", from the ProfitizeBuild "Tona" template (section "duvidas"): the title stays pinned on the
 * left while the accordion passes on the right, one answer open at a time, the first one open, and the "+" turning
 * into "×". Native <details name> gives the one-at-a-time behaviour without JavaScript; the answer fades in with
 * opacity and transform only (the template's height animation is left out by the motion rule of this route).
 */
export function Duvidas() {
  return (
    <section id="duvidas" className="ins-sec duvidas" data-marco="val" data-tema="dia" aria-labelledby="duvidas-titulo">
      <div className="duvidas__miolo">
        <header className="duvidas__cab">
          <h2 id="duvidas-titulo">As perguntas que mais aparecem na primeira conversa.</h2>
          <p>Respostas de quem implementa. Se a sua não estiver aqui, ela cabe no mapa da operação.</p>
        </header>

        <div className="duvidas__lista">
          {DUVIDAS.map((d, i) => (
            <details key={d.p} className="duvida" name="duvidas" open={i === 0}>
              <summary className="duvida__p">
                <span>{d.p}</span>
                <span className="duvida__mais" aria-hidden="true">
                  <Plus size={16} strokeWidth={2} />
                </span>
              </summary>
              <p className="duvida__r">{d.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
