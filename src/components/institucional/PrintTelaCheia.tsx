"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useRef } from "react";

interface PrintTelaCheiaProps {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface OrientacaoComTrava extends ScreenOrientation {
  lock?: (orientacao: "landscape") => Promise<void>;
}

const TOQUE = "(pointer: coarse)";

/**
 * Panel screenshot that opens full screen on tap. On a phone held upright the
 * image is shown lying down (CSS), so turning the phone sideways reads it at
 * full size; where the browser allows it, real full screen plus a landscape
 * lock is requested too. Native <dialog>: Esc, focus trap and top layer for free.
 */
export function PrintTelaCheia({ src, alt, width, height }: PrintTelaCheiaProps) {
  const dialogo = useRef<HTMLDialogElement>(null);

  const abrir = () => {
    const d = dialogo.current;
    if (!d) return;
    d.showModal();
    // freezes the page behind (pecas.css, html[data-tela-cheia]); was html:has(.tela-cheia[open]), round 39
    document.documentElement.dataset.telaCheia = "";
    if (!window.matchMedia(TOQUE).matches || !d.requestFullscreen) return;
    d.requestFullscreen()
      .then(() => (screen.orientation as OrientacaoComTrava | undefined)?.lock?.("landscape"))
      .catch(() => {
        // Full screen or the lock is not available (iPhone): the CSS rotation covers it.
      });
  };

  const aoFechar = () => {
    delete document.documentElement.dataset.telaCheia;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    screen.orientation?.unlock?.();
  };

  return (
    <>
      <button type="button" className="am__abrir" onClick={abrir} aria-haspopup="dialog" aria-label="Ampliar a tela do Painel OS">
        <Image className="am__captura" src={src} alt={alt} width={width} height={height} unoptimized />
        <span className="am__ampliar" aria-hidden="true">
          <Maximize2 size={18} strokeWidth={2} />
        </span>
      </button>

      <dialog
        ref={dialogo}
        className="tela-cheia"
        aria-label={alt}
        onClose={aoFechar}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <Image className="tela-cheia__img" src={src} alt={alt} width={width} height={height} unoptimized />
        <button type="button" className="tela-cheia__fechar" aria-label="Fechar" onClick={() => dialogo.current?.close()}>
          <X size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
