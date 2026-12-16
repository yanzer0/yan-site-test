import { FileSpreadsheet } from "lucide-react";
import type { CSSProperties } from "react";

import { CONVERSA } from "@/app/institucional/conteudo";

/**
 * The 22h07 group chat, over the corner of the scene picture: the owner asks how much the company closed today and the
 * group answers with two different numbers, a file and a "vou ver". It replaces the conveyor of loose words with the
 * moment those words belong to. Messages arrive one by one when the card reaches the screen (motion/revela.ts adds
 * `.entrou`; CSS staggers opacity and transform). Decorative: the paragraph next to it already tells the same story.
 */
export function Conversa() {
  return (
    <div className="conversa" data-revela="" aria-hidden="true">
      <p className="conversa__topo">
        <span className="conversa__grupo">Grupo da equipe</span>
        <span className="conversa__hora">terça, 22h07</span>
      </p>
      <ol className="conversa__lista">
        {CONVERSA.map((m, i) => (
          <li
            key={m.hora + m.de}
            className={["conversa__msg", m.voce && "is-voce", m.numero && "is-numero", m.arquivo && "is-arquivo"]
              .filter(Boolean)
              .join(" ")}
            style={{ "--i": i } as CSSProperties}
          >
            {!m.voce && <span className="conversa__de">{m.de}</span>}
            <span className="conversa__texto">
              {m.arquivo && <FileSpreadsheet size={16} strokeWidth={1.6} />}
              {m.texto}
            </span>
            <span className="conversa__h">{m.hora}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
