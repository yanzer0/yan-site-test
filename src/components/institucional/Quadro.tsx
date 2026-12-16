import Image from "next/image";

/**
 * The picture of a moment, a Codex illustration in the v2 teal grade. It lives inside its own section, next to the
 * copy on desktop and under it on phones, so it scrolls with that section and never shows behind another one.
 * motion/revela.ts lifts it into place when it reaches the screen (opacity and transform only).
 */
export type NomeQuadro = "causa" | "hoje" | "m1" | "m2" | "val";

export function Quadro({ nome }: { nome: NomeQuadro }) {
  return (
    <figure className="ins-figura" data-revela="" aria-hidden="true">
      <Image
        src={`/institucional/quadros/${nome}.webp`}
        alt=""
        width={960}
        height={1200}
        sizes="(min-width: 1024px) 40vw, 92vw"
      />
    </figure>
  );
}
