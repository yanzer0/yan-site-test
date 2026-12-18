"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { ENTRADA_VISTA } from "./EntradaDecide";

/**
 * Opening, copied from the client area (infuser-mcp client-area/ui/portal.js, intro()): the lens engine draws the
 * Infuser mark on a dark screen, then the full logo is revealed and the layer fades out. Same engine (lens.js is the
 * client area module, untouched), same parameters, same logos, same CSS (.introScreen4 in pecas.css).
 *
 * The layer is in the server HTML, so it covers the page from the first paint while everything underneath loads.
 * The inline script in EntradaDecide.tsx runs before that paint: a second visit in the same session never sees it,
 * and without JS the class `sem-js` makes it fade out by itself. State lives in `data-entrada` on <html>, not in its
 * class, because the root layout owns that class and React would flag the change on hydration.
 */
const LENS = "/institucional/abertura/lens.js";
const ICONE = "/institucional/abertura/icon.svg";

type Lens = (el: HTMLElement, opcoes: Record<string, unknown>) => { destroy(): void };
declare global {
  interface Window {
    infuserLens?: Lens;
  }
}

function carregaLens(): Promise<Lens> {
  if (window.infuserLens) return Promise.resolve(window.infuserLens);
  return new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = LENS;
    s.async = true;
    s.onload = () => (window.infuserLens ? ok(window.infuserLens) : falha(new Error("lens")));
    s.onerror = () => falha(new Error("lens"));
    document.head.append(s);
  });
}

export function Entrada() {
  const camada = useRef<HTMLDivElement>(null);
  const [fechada, setFechada] = useState(false);
  preload(LENS, { as: "script" });

  useEffect(() => {
    const layer = camada.current;
    const html = document.documentElement;
    if (!layer || html.dataset.entrada === "vista") return;
    try {
      sessionStorage.setItem(ENTRADA_VISTA, "1");
    } catch {
      /* private mode: the opening simply plays again next time */
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let engine: { destroy(): void } | undefined;
    let timer = 0;
    let vivo = true;
    function close(): void {
      clearTimeout(timer);
      window.removeEventListener("lens-settled", reveal);
      engine?.destroy();
      delete html.dataset.entrada;
      if (vivo) setFechada(true);
    }
    function reveal(): void {
      if (!layer || layer.classList.contains("revealed")) return;
      layer.classList.add("revealed");
      clearTimeout(timer);
      timer = window.setTimeout(close, reduced ? 180 : 1100);
    }
    window.addEventListener("lens-settled", reveal);
    if (reduced) reveal();
    else {
      timer = window.setTimeout(reveal, 5500);
      carregaLens()
        .then((lens) => {
          if (!vivo || layer.classList.contains("revealed")) return;
          const optical = layer.querySelector<HTMLElement>(".optical4");
          if (!optical) return reveal();
          engine = lens(optical, {
            logo: ICONE,
            label: "Infuser",
            look: "dark",
            background: "#171717",
            logoColor: "#c6ff34",
            plateColor: "#1f6f5f",
            loop: false,
            speed: 2.3,
            tileSize: 145,
            finalScale: 2,
          });
        })
        .catch(reveal);
    }
    return () => {
      vivo = false;
      close();
    };
  }, []);

  if (fechada) return null;
  return (
    <div
      id="entrada"
      ref={camada}
      className="introScreen4 sem-js"
      role="img"
      aria-label="Abertura da Infuser"
      suppressHydrationWarning
    >
      <div className="optical4" />
      {/* eslint-disable-next-line @next/next/no-img-element -- the client area reveal, an SVG shown as is */}
      <img className="reveal4" src="/institucional/abertura/brand.svg" alt="" />
    </div>
  );
}
