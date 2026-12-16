import Image from "next/image";

import type { Marco } from "@/app/institucional/conteudo";

/**
 * The picture of each moment, Codex illustrations in the v2 teal grade. It replaces the loose words of the old stage.
 *
 * Desktop: one fixed frame on the right half; Rolagem writes `data-estado` and the CSS cross-fades the matching
 * picture (opacity only). Moments without a picture of their own (the opening, the scene, the situation picker, the
 * swarm, the dawn, the integrations and the closing) leave the frame empty: their section already fills the screen.
 * Small screens: nothing is fixed; the sections that have a picture carry their own static copy (`QuadroSolto`).
 */
const QUADROS = {
  causa: "causa",
  hoje: "hoje",
  m1: "m1",
  m2: "m2",
  val: "val",
} as const satisfies Partial<Record<Marco, string>>;

type ComQuadro = keyof typeof QUADROS;
const IMAGENS = Array.from(new Set(Object.values(QUADROS)));

const src = (nome: string): string => `/institucional/quadros/${nome}.webp`;

export function Quadro() {
  return (
    <div className="ins-quadro" data-estado="abertura" aria-hidden="true">
      {IMAGENS.map((nome) => (
        <figure key={nome} className="ins-quadro__img" data-quadro={nome}>
          <Image src={src(nome)} alt="" width={960} height={1200} sizes="44vw" />
        </figure>
      ))}
    </div>
  );
}

export function QuadroSolto({ estado }: { estado: ComQuadro }) {
  return (
    <figure className="ins-quadro-solto" aria-hidden="true">
      <Image src={src(QUADROS[estado])} alt="" width={960} height={1200} sizes="92vw" />
    </figure>
  );
}
