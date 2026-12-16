import type { ElementType, ReactNode } from "react";

/**
 * The Ceru "manifesto": a large paragraph whose words light up one by one as its line passes the middle of the screen
 * (motion/acende.ts). The words are split here, on the server, so the full sentence is in the HTML and reads the same
 * without JavaScript or under reduced motion; the CSS only dims them when the motion is running (`.tem-pecas`).
 */
export function Acende({
  texto,
  como: Tag = "p",
  className,
  forte = false,
}: {
  texto: string;
  como?: ElementType;
  className?: string;
  forte?: boolean;
}) {
  const palavras = texto.split(" ");
  const corpo: ReactNode = palavras.map((p, i) => (
    <span key={i}>
      <span className="ac__p">{p}</span>
      {i < palavras.length - 1 ? " " : null}
    </span>
  ));
  return (
    <Tag className={["acende", className].filter(Boolean).join(" ")} data-acende="">
      {forte ? <strong>{corpo}</strong> : corpo}
    </Tag>
  );
}
