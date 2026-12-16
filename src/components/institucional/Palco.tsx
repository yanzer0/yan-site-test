import type { CSSProperties } from "react";

import { PALAVRAS, TEMA_DO_MARCO, type Marco } from "@/app/institucional/conteudo";

/**
 * The stage: the words of the operation, drawn as page text.
 *
 * Every state lives in CSS (`.ins-palco[data-estado=...]`); this component only
 * renders the words with their positions as custom properties. The desktop
 * stage is one fixed instance whose `data-estado` the scroll observer updates.
 * On small screens nothing is fixed: each section carries its own static
 * instance, already in the state of that moment.
 */

function classes(p: (typeof PALAVRAS)[number]): string {
  return [
    "w",
    p.tipo === "p" ? "w-p" : "w-n",
    p.corta && "is-corta",
    p.ia && `is-${p.ia}`,
    p.quente && "is-quente",
    p.extra && "is-extra",
    p.l && "is-lista",
  ]
    .filter(Boolean)
    .join(" ");
}

function posicao(p: (typeof PALAVRAS)[number], i: number): CSSProperties {
  const [sx, sy] = p.s;
  const [fx, fy] = p.f ?? p.s;
  const [lx, ly] = p.l ?? p.s;
  return {
    "--sx": sx,
    "--sy": sy,
    "--fx": fx,
    "--fy": fy,
    "--lx": lx,
    "--ly": ly,
    "--atraso": `${-((i * 7) % 11)}s`,
  } as CSSProperties;
}

interface PalcoProps {
  estado: Marco;
  /** fixed = desktop stage driven by scroll; inline = static, small screens */
  variante: "fixo" | "inline";
}

export function Palco({ estado, variante }: PalcoProps) {
  return (
    <div
      className={`ins-palco ins-palco--${variante}`}
      data-estado={estado}
      data-tema={TEMA_DO_MARCO[estado]}
      aria-hidden="true"
    >
      {PALAVRAS.map((p, i) => (
        <span key={p.texto} className={classes(p)} style={posicao(p, i)}>
          <em>
            <i>{p.texto}</i>
          </em>
          {p.l && <b className="w-ok">bateu</b>}
        </span>
      ))}

      {/* Placeholder: the Painel OS screen only enters as a real capture of the
          demo environment. Until it exists, this frame says so. */}
      <div className="palco-painel">
        <strong>Marcador de lugar</strong>
        <span>Captura real do Painel OS, no ambiente de demonstração: a fila do processo de exemplo.</span>
      </div>
    </div>
  );
}
