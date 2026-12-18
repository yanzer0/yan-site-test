import Image from "next/image";

import { CONVERSA } from "@/app/institucional/conteudo";

/** The conversation as one sentence, so the text of the picture also lives in the server HTML. */
const DESCRICAO = `Print do grupo Equipe no WhatsApp, terça às 22h07. ${CONVERSA.map(
  (m) => `${m.de}, ${m.hora}: ${m.arquivo ? `arquivo ${m.texto}` : m.texto}`,
).join(". ")}.`;

/**
 * The 22h07 group chat as a phone screenshot (generated image, fictitious names): the owner asks how much the company
 * closed today and the group answers with two different numbers, a file and a "vou ver". The alt carries the whole
 * conversation. It enters when it reaches the screen (motion/revela.ts adds `.entrou`).
 */
export function Conversa() {
  return (
    <figure className="conversa" data-revela="">
      <Image
        src="/institucional/cena/whatsapp-grupo.webp"
        alt={DESCRICAO}
        width={720}
        height={1080}
        sizes="(min-width: 1024px) 340px, 78vw"
      />
    </figure>
  );
}
