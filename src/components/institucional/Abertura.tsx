import { ArrowUp, AudioLines, Layers, Mic, Paperclip } from "lucide-react";
import type { ReactNode } from "react";

import { PERGUNTAS } from "@/app/institucional/conteudo";

/**
 * Opening, ported from the Ceru template (sections/hero.html): a night landscape drawn in pixel cells by a shader
 * (motion/ceu.ts) behind the approved opening copy, passed as `children`. The question box is decorative
 * (aria-hidden): it types questions the owner hears at night. The inline script hides the copy for the opening
 * before the first paint, so the copy does not flash before it rises; a CSS failsafe shows it if the script never runs.
 */
// a <style> in <head>, not an attribute on <html>: React 19 skips unexpected tags in head but flags extra attributes
// The failsafe waits longer when the Infuser opening plays first (EntradaDecide.tsx runs before this script and marks
// <html>): the sky only starts once that layer closes, at about 6.6 s at most, and its own CSS failsafe ends at 9.35 s.
const MARCA_ABERTURA = `(function(){try{if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&scrollY<40){var s=document.createElement("style");s.id="ceu-abre";s.textContent=".ceu__miolo>*{opacity:0;animation:ceu-mostra 0s "+(document.documentElement.dataset.entrada==="aberta"?12:3)+"s forwards}";document.head.appendChild(s)}}catch(e){}})();`;

export function Abertura({ children }: { children: ReactNode }) {
  return (
    <section id="topo" className="ceu" data-ceu="" data-marco="abertura" data-tema="noite">
      <script dangerouslySetInnerHTML={{ __html: MARCA_ABERTURA }} />
      <div className="ceu__fundo" aria-hidden="true">
        <canvas className="ceu__gl" />
        {/* preload="none": the poster (the video's exact first frame) covers until motion/ceu.ts starts the download,
            so the 586 KB video no longer competes with the opening for the first seconds of a 4G connection */}
        <video className="ceu__video" muted playsInline loop preload="none" tabIndex={-1}>
          <source src="/institucional/ceu/ceu.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="ceu__miolo">
        {children}
      </div>
    </section>
  );
}

/**
 * The question box of the hero, ported from the composer of the Painel OS V2 chat (infuser-mcp, origin/master:
 * web-client/src/pages/Chat/sections/ChatComposer.tsx and chat.css): label of the brain on top, the question, attach,
 * dictate and voice tools below and the round send button with Enter. Decorative: it only types the questions of
 * PERGUNTAS (motion/ceu.ts). The full list stays in the server HTML, visually hidden, outside the decorative box.
 */
export function Pergunta() {
  return (
    <>
      <div className="ceu__pergunta" aria-hidden="true">
        <div className="ceu__topo">
          <span>
            <Layers size={14} strokeWidth={1.8} />
            Seu cérebro
          </span>
        </div>
        <p className="ceu__demo">
          <span className="ceu__demo-txt">{PERGUNTAS[0]}</span>
          <i className="ceu__caret" />
        </p>
        <div className="ceu__base">
          <div className="ceu__ferramentas">
            <span className="ceu__botao">
              <Paperclip size={20} strokeWidth={1.8} />
            </span>
            <span className="ceu__botao">
              <Mic size={20} strokeWidth={1.8} />
            </span>
            <span className="ceu__botao">
              <AudioLines size={20} strokeWidth={1.8} />
            </span>
          </div>
          <div className="ceu__envio">
            <kbd>Enter ↵</kbd>
            <span className="ceu__enviar">
              <ArrowUp size={21} strokeWidth={2} />
            </span>
          </div>
        </div>
      </div>
      <ul className="ins-sr" aria-label="Perguntas de exemplo">
        {PERGUNTAS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </>
  );
}
