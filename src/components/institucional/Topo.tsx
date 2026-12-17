"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Top bar, from the ProfitizeBuild "Taveira & Sodré" template (section "topo", motion/topo.js). Over the opening it is
 * transparent with the links in a glass capsule; past the opening it turns into a bar that leaves while the page goes
 * down and comes back when it goes up. A highlight slides to the link of the section in view, or to the link under the
 * pointer. Colours follow the moment of the page (night, dawn, day) through `.ins[data-tema]` in the CSS.
 *
 * The template's side menu is left out: the three anchors fit next to the logo on every width.
 */
const LINKS = [
  { href: "#protocolo", rotulo: "O Protocolo" },
  { href: "#casos", rotulo: "Casos" },
  { href: "#duvidas", rotulo: "Dúvidas" },
] as const;

/** `base` is the page the anchors live on: empty on the home, "/institucional" on the cases page */
export function Topo({ cta, base = "" }: { cta: ReactNode; base?: string }) {
  const raiz = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = raiz.current;
    const capsula = nav.current;
    if (!el || !capsula) return;
    const elos = Array.from(capsula.querySelectorAll<HTMLAnchorElement>("a[href^='#']"));
    const abertura = document.getElementById("topo");

    let limite = 0; // scroll at which the opening is over
    let pontos: [number, HTMLAnchorElement][] = []; // [top of the section, its link]
    let yAntes = window.scrollY;
    let acumulado = 0;
    let aqui: HTMLAnchorElement | null = null;
    let sobCursor: HTMLAnchorElement | null = null;
    let quadro = 0;

    const realca = (): void => {
      const a = sobCursor ?? aqui;
      if (!a) {
        capsula.style.setProperty("--ro", "0");
        return;
      }
      capsula.style.setProperty("--rx", `${a.offsetLeft}px`);
      capsula.style.setProperty("--rl", `${a.offsetWidth}px`);
      capsula.style.setProperty("--ro", "1");
    };

    const mede = (): void => {
      limite = (abertura ? abertura.offsetHeight : window.innerHeight) - 96;
      pontos = elos.flatMap((a): [number, HTMLAnchorElement][] => {
        const alvo = document.getElementById(a.hash.slice(1));
        return alvo ? [[alvo.getBoundingClientRect().top + window.scrollY, a]] : [];
      });
      realca();
    };

    const desenha = (): void => {
      quadro = 0;
      const y = window.scrollY;
      const solto = y > limite;
      el.classList.toggle("topo--solto", solto);
      // leaves after going down a stretch, comes back after going up a little (slack so it never blinks)
      const dy = y - yAntes;
      yAntes = y;
      if (!solto) {
        acumulado = 0;
        el.classList.remove("topo--some");
      } else {
        acumulado = Math.sign(dy) === Math.sign(acumulado) ? acumulado + dy : dy;
        if (acumulado > 44) el.classList.add("topo--some");
        else if (acumulado < -28) el.classList.remove("topo--some");
      }
      // the section at 40% of the screen owns the highlight
      const olho = y + window.innerHeight * 0.4;
      let novo: HTMLAnchorElement | null = null;
      for (const [t, a] of pontos) if (t <= olho) novo = a;
      if (novo !== aqui) {
        aqui?.removeAttribute("aria-current");
        aqui = novo;
        aqui?.setAttribute("aria-current", "true");
        realca();
      }
    };

    const aoRolar = (): void => {
      if (!quadro) quadro = requestAnimationFrame(desenha);
    };
    const sobre = (ev: PointerEvent): void => {
      if (ev.pointerType !== "mouse") return;
      const a = (ev.target as HTMLElement).closest("a");
      if (a && a !== sobCursor) {
        sobCursor = a;
        realca();
      }
    };
    const sai = (): void => {
      sobCursor = null;
      realca();
    };
    const foca = (ev: FocusEvent): void => {
      const a = (ev.target as HTMLElement).closest("a");
      if (a) {
        sobCursor = a;
        realca();
      }
    };

    const ro = new ResizeObserver(mede);
    ro.observe(document.body);
    window.addEventListener("scroll", aoRolar, { passive: true });
    capsula.addEventListener("pointerover", sobre);
    capsula.addEventListener("pointerleave", sai);
    capsula.addEventListener("focusin", foca);
    capsula.addEventListener("focusout", sai);
    mede();
    desenha();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", aoRolar);
      capsula.removeEventListener("pointerover", sobre);
      capsula.removeEventListener("pointerleave", sai);
      capsula.removeEventListener("focusin", foca);
      capsula.removeEventListener("focusout", sai);
    };
  }, []);

  return (
    <header className="topo" ref={raiz}>
      <div className="topo__barra">
        <a className="ins-logo topo__marca" href={base || "#topo"} aria-label="Infuser">
          {/* v2 lockup: lime mark + warm wordmark at night, teal ink on the daylight bar */}
          <Image className="ins-logo__noite" src="/institucional/logo-onyx.svg" alt="" width={124} height={26} priority />
          <Image className="ins-logo__dia" src="/institucional/logo-claro.svg" alt="" width={124} height={26} />
        </a>
        <nav className="topo__nav" aria-label="Seções" ref={nav}>
          <span className="topo__realce" aria-hidden="true" />
          {LINKS.map((l) => (
            <a key={l.href} href={base + l.href}>
              {l.rotulo}
            </a>
          ))}
        </nav>
        <div className="topo__fim">{cta}</div>
      </div>
    </header>
  );
}
