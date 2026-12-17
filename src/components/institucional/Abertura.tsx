import { Mic, Paperclip, Send } from "lucide-react";
import type { ReactNode } from "react";

import { PERGUNTAS } from "@/app/institucional/conteudo";

/**
 * Opening, ported from the Ceru template (sections/hero.html): a night landscape drawn in pixel cells by a shader
 * (motion/ceu.ts) behind the approved opening copy, passed as `children`. The question box is decorative
 * (aria-hidden): it types questions the owner hears at night. The inline script hides the copy for the opening
 * before the first paint, so the copy does not flash before it rises; a CSS failsafe shows it if the script never runs.
 */
// a <style> in <head>, not an attribute on <html>: React 19 skips unexpected tags in head but flags extra attributes
const MARCA_ABERTURA = `(function(){try{if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&scrollY<40){var s=document.createElement("style");s.id="ceu-abre";s.textContent=".ceu__miolo>*,.ceu .ins-prova{opacity:0;animation:ceu-mostra 0s 3s forwards}";document.head.appendChild(s)}}catch(e){}})();`;

export function Abertura({ children, prova }: { children: ReactNode; prova: ReactNode }) {
  return (
    <section id="topo" className="ceu" data-ceu="" data-marco="abertura" data-tema="noite">
      <script dangerouslySetInnerHTML={{ __html: MARCA_ABERTURA }} />
      <div className="ceu__fundo" aria-hidden="true">
        <canvas className="ceu__gl" />
        <video className="ceu__video" muted playsInline loop preload="auto" tabIndex={-1}>
          <source src="/institucional/ceu/ceu.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="ceu__miolo">
        {children}
      </div>
      {prova}
    </section>
  );
}

/**
 * The question box of the hero, modelled on the composer of the Infuser panel chat (GlassCard, attach and voice
 * buttons, send in teal). Decorative: it only types the questions of PERGUNTAS (motion/ceu.ts); the full list is in the
 * server HTML, visually hidden, for whoever reads the page without the animation.
 */
export function Pergunta() {
  return (
    <div className="ceu__pergunta" aria-hidden="true">
      <span className="ceu__botao">
        <Paperclip size={16} strokeWidth={1.8} />
      </span>
      <span className="ceu__botao">
        <Mic size={16} strokeWidth={1.8} />
      </span>
      <p className="ceu__demo">
        <span className="ceu__demo-txt">{PERGUNTAS[0]}</span>
        <i className="ceu__caret" />
      </p>
      <span className="ceu__enviar">
        <Send size={16} strokeWidth={1.8} />
      </span>
      <ul className="ins-sr">
        {PERGUNTAS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
