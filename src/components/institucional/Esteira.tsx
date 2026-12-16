import { PALAVRAS } from "@/app/institucional/conteudo";

/**
 * The words of the operation on a conveyor, from the ProfitizeBuild "Esteira" component: two rows of cards running in
 * opposite directions as the page scrolls (motion/esteira.ts). Top row, the steps of the process as it is today; bottom
 * row, the noise around them. Every row repeats its set three times so the loop never shows a seam; only the first
 * copy is read by screen readers. Decorative repetition of the stage words, so the section itself is hidden from them.
 */
const LINHAS = [PALAVRAS.filter((p) => p.tipo === "p"), PALAVRAS.filter((p) => p.tipo === "n").slice(0, 8)];

export function Esteira() {
  return (
    <section className="esteira" aria-hidden="true" data-esteira="">
      {LINHAS.map((linha, i) => (
        <div key={i} className="esteira__row">
          {[0, 1, 2].map((k) =>
            linha.map((p) => (
              <article
                key={`${k}-${p.texto}`}
                className={`esteira-card${p.tipo === "n" ? " esteira-card--ruido" : ""}${p.quente ? " is-quente" : ""}`}
              >
                <span className="esteira-avatar" />
                <p className="esteira-post">{p.texto}</p>
              </article>
            )),
          )}
        </div>
      ))}
    </section>
  );
}
