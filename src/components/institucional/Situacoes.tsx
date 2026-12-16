"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import GlassyCarousel, { type GlassyCarouselItem } from "./ui/glassy-coverflow-carousel";

interface Situacao {
  id: number;
  fala: string;
}

/**
 * The situation picker. The radios stay the source of truth (the page CSS reads `#sit-N:checked`) and keep working
 * without JavaScript; with it, the ProfitizeBuild Glassy Coverflow shows one Codex illustration per situation and
 * checks the matching radio. A change made on the radios themselves (keyboard, screen reader) re-centres the deck.
 * On screen it plays by itself: the first turn comes 0.6 s after the deck shows up, then one card every 2 s; the pointer
 * does not pause it, reduced motion turns it off. Clicking a side card brings it to the front; the front card has no
 * preview.
 */
export function Situacoes({ legenda, itens }: { legenda: string; itens: readonly Situacao[] }) {
  const [centro, setCentro] = useState(0);
  const [naTela, setNaTela] = useState(false);
  const deCarrossel = useRef(false);
  const raiz = useRef<HTMLDivElement>(null);

  // the deck starts turning by itself when the picker reaches the screen, and stops when it leaves
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cartoes: GlassyCarouselItem[] = itens.map((s) => ({
    id: String(s.id),
    title: s.fala,
    subtitle: "",
    image: `/institucional/situacoes/sit-${s.id}.webp`,
  }));

  const escolhe = useCallback((_item: GlassyCarouselItem, indice: number) => {
    const radio = document.getElementById(`sit-${indice + 1}`) as HTMLInputElement | null;
    if (!radio || radio.checked) return;
    deCarrossel.current = true;
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
  }, []);

  useEffect(() => {
    const radios = itens.map((s) => document.getElementById(`sit-${s.id}`) as HTMLInputElement | null);
    const muda = (e: Event): void => {
      if (deCarrossel.current) {
        deCarrossel.current = false;
        return;
      }
      const i = radios.indexOf(e.target as HTMLInputElement);
      if (i >= 0) setCentro(i);
    };
    radios.forEach((r) => r?.addEventListener("change", muda));
    return () => radios.forEach((r) => r?.removeEventListener("change", muda));
  }, [itens]);

  return (
    <div className="ins-sits-car" ref={raiz}>
      <GlassyCarousel
        key={centro}
        items={cartoes}
        initialIndex={centro}
        layout="poster"
        autoPlay={naTela}
        interval={2000}
        firstDelay={600}
        preview={false}
        pauseOnPointer={false}
        label={legenda}
        className="dark"
        onSelect={escolhe}
        style={
          {
            "--carousel-background": "transparent",
            "--color-foreground": "var(--warm)",
            "--color-card": "var(--ink)",
            "--color-card-foreground": "var(--warm)",
            "--color-muted-foreground": "rgba(240, 240, 228, 0.6)",
            "--color-border": "rgba(240, 240, 228, 0.16)",
            "--color-primary": "var(--lime)",
            "--color-primary-foreground": "var(--ink)",
            "--carousel-shadow-color": "#000d08",
            "--carousel-font-display": "var(--f-display)",
            "--carousel-font-body": "var(--f-corpo)",
          } as CSSProperties
        }
      />
    </div>
  );
}
