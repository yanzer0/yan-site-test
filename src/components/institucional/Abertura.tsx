import type { ReactNode } from "react";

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

/** The decorative question box of the Ceru hero, without the form: it only types. */
export function Pergunta() {
  return (
    <div className="ceu__pergunta" aria-hidden="true">
      <p className="ceu__demo">
        <span className="ceu__demo-txt">Quanto fechamos hoje?</span>
        <i className="ceu__caret" />
      </p>
      <span className="ceu__enviar">
        <svg viewBox="0 0 20 20">
          <path d="M10 16V4M5 9l5-5 5 5" />
        </svg>
      </span>
    </div>
  );
}
