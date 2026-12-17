import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeftRight } from "lucide-react";

/**
 * "Antes de valer: lado a lado" as a before/after comparator, ported from the Kenji "processo" section (Profitize):
 * the same desk in the old routine (left) and in the new one (right), split by a handle that drags with the mouse or
 * a finger (horizontally; vertical swipes scroll the page) and moves with the arrow keys. Both pictures are Codex
 * edits of one frame, so they line up. motion/compara.ts drives it; the split is transform only (no clip-path):
 * the old picture's frame slides left while the picture inside slides right by the same amount.
 */
export function Comparador() {
  return (
    <figure className="ins-figura cmp" data-revela="">
      <div className="cmp__quadro" data-compara="" style={{ "--p": 50 } as CSSProperties}>
        <Image
          className="cmp__depois"
          src="/institucional/quadros/val.webp"
          alt="A mesa na rotina nova: a planilha conferida, um painel simples e a lista toda marcada"
          width={960}
          height={1200}
          sizes="(min-width: 1024px) 40vw, 92vw"
        />
        <div className="cmp__antes">
          <Image
            src="/institucional/quadros/val-antes.webp"
            alt="A mesma mesa na rotina antiga: planilha conferida à mão, janelas abertas, papel e lembretes espalhados"
            width={960}
            height={1200}
            sizes="(min-width: 1024px) 40vw, 92vw"
          />
        </div>
        <div className="cmp__trilho">
          <div
            className="cmp__alca"
            role="slider"
            tabIndex={0}
            aria-label="Comparar a rotina antiga com a nova"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            aria-valuetext="metade de cada rotina"
          >
            <span className="cmp__bola" aria-hidden="true">
              <ArrowLeftRight size={22} strokeWidth={2} />
            </span>
          </div>
        </div>
      </div>
      <figcaption className="cmp__legenda">
        <span>Rotina antiga</span>
        <span>Rotina nova</span>
      </figcaption>
    </figure>
  );
}
