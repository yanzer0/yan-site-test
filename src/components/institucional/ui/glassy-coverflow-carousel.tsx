"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight, Maximize2, Pause, Play, X } from "lucide-react";
const glassyCarouselStyles = ".gc-shell{color-scheme:light;--gc-default-bg:Canvas;--gc-default-fg:CanvasText;--gc-default-card:Canvas;--gc-default-muted:color-mix(in srgb,CanvasText 72%,Canvas);--gc-default-border:color-mix(in srgb,CanvasText 30%,Canvas);--gc-default-primary:CanvasText;--gc-default-primary-ink:Canvas;--gc-background:var(--carousel-background,var(--color-background,var(--gc-default-bg)));--gc-foreground:var(--color-foreground,var(--gc-default-fg));--gc-card:var(--color-card,var(--gc-default-card));--gc-muted:color-mix(in srgb,var(--color-muted-foreground,var(--gc-default-muted)) 70%,var(--gc-foreground));--gc-border:var(--color-border,var(--gc-default-border));--gc-primary:var(--color-primary,var(--gc-default-primary));--gc-primary-ink:var(--color-primary-foreground,var(--gc-default-primary-ink));--gc-hover:color-mix(in srgb,var(--gc-foreground) 8%,transparent);--gc-shadow:var(--carousel-shadow-color,var(--color-foreground,CanvasText))}:where(.dark,[data-theme=dark]) .gc-shell,.gc-shell.dark{color-scheme:dark}.gc-card{color:var(--color-card-foreground,var(--gc-foreground))}.gc-dialog *{box-sizing:border-box}.gc-dialog a:focus-visible,.gc-dialog button:focus-visible{outline:2px solid var(--gc-primary);outline-offset:4px}.gc-shell{box-sizing:border-box;position:relative;isolation:isolate;display:grid;grid-template-rows:88px minmax(0,1fr) auto;min-height:600px;height:100svh;max-height:1000px;width:100%;padding-bottom:28px;overflow:clip;background:var(--gc-background);color:var(--gc-foreground);font-family:var(--carousel-font-body,var(--font-sans,ui-sans-serif,system-ui,sans-serif));-webkit-font-smoothing:antialiased}.gc-shell *{box-sizing:border-box}.gc-shell ::selection{background:var(--gc-primary);color:var(--gc-primary-ink)}.gc-shell button,.gc-shell a{-webkit-tap-highlight-color:transparent}.gc-shell button{font:inherit;color:inherit;cursor:pointer}.gc-shell button:disabled{opacity:.35;cursor:default}.gc-shell button:focus-visible,.gc-shell a:focus-visible{outline:2px solid var(--gc-primary);outline-offset:5px}.gc-atmosphere{position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 50% 44%,color-mix(in srgb,var(--gc-primary) 14%,var(--gc-background)),transparent 68%)}.gc-header{grid-row:1;display:flex;align-items:center;padding:0 5%;z-index:20}.gc-brand{display:inline-flex;align-items:center;text-decoration:none}.gc-brand>img{width:172px;height:auto;display:block}.gc-stage{grid-row:2;position:relative;min-height:0;display:flex;align-items:center;justify-content:center;perspective:1100px;touch-action:pan-y;user-select:none;cursor:grab}.gc-stage[data-dragging]{cursor:grabbing}.gc-floor{position:absolute;bottom:0;left:50%;width:min(600px,80vw);height:35px;transform:translate(-50%);background:radial-gradient(ellipse,color-mix(in srgb,var(--gc-shadow) 40%,transparent),transparent 70%);filter:blur(12px);pointer-events:none}.gc-card{position:absolute;width:var(--gc-card-width);margin:0;padding:6px;display:block;border:1px solid var(--gc-border);border-radius:14px;background:var(--gc-card);box-shadow:inset 0 1px color-mix(in srgb,var(--gc-foreground) 8%,transparent),0 18px 32px color-mix(in srgb,var(--gc-shadow) 40%,transparent);backface-visibility:hidden;transition:transform .7s cubic-bezier(.22,1,.36,1),opacity .5s ease,border-color .25s;will-change:transform;cursor:pointer;outline-offset:7px!important;text-align:center}.gc-card[data-active]{border-color:var(--gc-border);box-shadow:inset 0 1px color-mix(in srgb,var(--gc-foreground) 12%,transparent),0 22px 40px color-mix(in srgb,var(--gc-shadow) 50%,transparent)}.gc-stage[data-dragging] .gc-card{transition:none}.gc-poster{display:block;position:relative;width:100%;aspect-ratio:16/10;overflow:hidden;border-radius:9px;background:var(--gc-card)}.gc-poster>img{width:100%;height:100%;object-fit:contain;object-position:center;display:block;pointer-events:none}.gc-poster-shade{position:absolute;inset:0;background:var(--gc-shadow);opacity:var(--gc-shade,0);transition:opacity .4s;pointer-events:none}.gc-browser-bar{height:28px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px 8px;font-size:10px;color:var(--gc-muted)}.gc-browser-dots{display:flex;gap:4px}.gc-browser-dots i{width:4px;height:4px;border-radius:50%;background:var(--gc-border)}.gc-card-info{min-height:76px;padding:14px 8px;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left}.gc-card-info>span{display:flex;flex-direction:column;gap:7px;min-width:0}.gc-card-info strong{font-size:15px;line-height:1.3;font-weight:600;letter-spacing:-.3px}.gc-card-info>span>span{font-size:11px;color:var(--gc-muted)}.gc-card-info>svg{flex-shrink:0;color:var(--gc-primary)}.gc-bottom{grid-row:3;position:relative;z-index:12;display:flex;align-items:center;flex-direction:column;gap:16px;padding:12px 20px 0}.gc-active-info{min-height:58px;text-align:center;max-width:100%}.gc-active-info h2{margin:0 0 8px;font-family:var(--carousel-font-display,var(--font-sans,ui-sans-serif,system-ui,sans-serif));font-size:26px;font-weight:500;line-height:1.2;letter-spacing:-.5px;text-wrap:balance}.gc-active-info p{margin:0;font-size:12px;line-height:1.5;color:var(--gc-muted)}.gc-dock{display:flex;align-items:center;gap:12px;padding:5px 7px 5px 19px;border:1px solid var(--gc-border);border-radius:40px;background:color-mix(in srgb,var(--gc-card) 88%,transparent);box-shadow:inset 0 1px 0 var(--gc-hover),0 8px 22px color-mix(in srgb,var(--gc-shadow) 18%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}.gc-position{display:flex;align-items:center;gap:7px;padding-right:15px;border-right:1px solid var(--gc-border);font-size:11px;font-variant-numeric:tabular-nums;color:var(--gc-muted)}.gc-position>span:first-child{color:var(--gc-foreground)}.gc-transport{display:flex;align-items:center;gap:3px}.gc-dock button{border:0;background:none;display:flex;align-items:center;justify-content:center;padding:0;width:44px;height:44px;border-radius:50%;color:var(--gc-foreground);transition:background .16s,color .16s}.gc-dock button:hover,.gc-transport .gc-play-toggle{background:var(--gc-hover);color:var(--gc-foreground)}.gc-play-toggle svg{stroke-width:0}.gc-hint{display:flex;align-items:center;gap:7px;margin:0;color:var(--gc-muted);font-size:11px;line-height:1.5}.gc-hint-separator{color:var(--gc-muted);margin:0 2px}.gc-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.gc-dialog{padding:0;border:1px solid var(--gc-border);border-radius:16px;width:min(860px,calc(100vw - 32px));max-height:calc(100svh - 32px);background:var(--gc-card);color:var(--gc-foreground);box-shadow:0 30px 100px color-mix(in srgb,var(--gc-shadow) 55%,transparent);overflow:auto;scrollbar-color:var(--gc-muted) var(--gc-card);font-family:var(--carousel-font-body,var(--font-sans,ui-sans-serif,system-ui,sans-serif))}.gc-dialog::backdrop{background:color-mix(in srgb,var(--gc-shadow) 74%,transparent);backdrop-filter:blur(12px)}.gc-dialog[open]{animation:gc-modal-in .3s cubic-bezier(.22,1,.36,1)}@keyframes gc-modal-in{0%{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.gc-dialog-panel{padding:13px}.gc-dialog-bar{display:flex;align-items:center;justify-content:space-between;padding:0 3px 12px;gap:20px}.gc-dialog-bar>span{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--gc-muted)}.gc-dialog-bar i{width:5px;height:5px;border-radius:50%;background:var(--gc-primary)}.gc-dialog-bar button{background:var(--gc-hover);border:1px solid var(--gc-border);border-radius:7px;display:flex;align-items:center;gap:5px;padding:6px 12px;font-size:12px;min-height:44px}.gc-project-preview{aspect-ratio:16/9;border-radius:9px;background:var(--gc-card);overflow:hidden}.gc-project-preview>iframe,.gc-project-preview>img{border:0;width:100%;height:100%;object-fit:contain}.gc-dialog-caption{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:20px 5px 6px}.gc-dialog-caption h2{font-family:var(--carousel-font-display,var(--font-sans,ui-sans-serif,system-ui,sans-serif));font-weight:500;font-size:24px;letter-spacing:-.5px;margin:0 0 7px}.gc-dialog-caption p{font-size:13px;line-height:1.6;margin:0;color:var(--gc-muted);max-width:540px}.gc-dialog-caption>span{white-space:nowrap;font-size:11px;color:var(--gc-muted);margin-top:5px}.gc-external{display:inline-flex;gap:9px;align-items:center;color:var(--gc-primary-ink)!important;background:var(--gc-primary);text-decoration:none;text-underline-offset:3px;font-size:12px;font-weight:500;margin:12px 5px 6px;padding:11px 15px;border:1px solid var(--gc-border);border-radius:7px;min-height:44px}.gc-external:hover{background:color-mix(in srgb,var(--gc-primary) 85%,var(--gc-background))}.gc-shell[data-layout=poster] .gc-poster{aspect-ratio:2/3}.gc-shell[data-layout=poster] .gc-poster>img{object-fit:cover;object-position:center}.gc-watch{position:absolute;bottom:16px;left:50%;transform:translate(-50%);display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;white-space:nowrap;border-radius:24px;padding:9px 16px;background:color-mix(in srgb,var(--gc-card) 94%,transparent);border:1px solid var(--gc-border);backdrop-filter:blur(8px);font-size:12px;font-weight:600;opacity:0;transition:opacity .2s}.gc-card[data-active] .gc-watch{opacity:1}.gc-card[data-active]:hover .gc-watch{background:var(--gc-primary);color:var(--gc-primary-ink)}@media(min-width:1600px){.gc-stage{perspective:1250px}}@media(max-width:600px){.gc-shell{grid-template-rows:76px minmax(0,1fr) auto;min-height:560px;max-height:800px;padding-bottom:22px}.gc-header{padding:0 6%}.gc-brand>img{width:154px}.gc-stage{perspective:900px}.gc-card{padding:5px;border-radius:12px}.gc-poster{border-radius:7px}.gc-browser-bar{font-size:8px;height:25px}.gc-card-info{padding:10px 4px;gap:8px}.gc-card-info strong{font-size:13px}.gc-card-info>span>span{font-size:10px}.gc-bottom{gap:14px;padding-top:12px}.gc-active-info{min-height:56px}.gc-active-info h2{font-size:23px}.gc-active-info p{font-size:11px}.gc-watch{bottom:12px;padding:8px 12px;gap:6px;font-size:11px}.gc-dialog-caption{flex-direction:column;gap:10px;padding-top:15px}.gc-dialog-caption h2{font-size:20px}.gc-dialog-caption>span{margin:0}}@media(max-height:650px){.gc-shell{padding-bottom:18px}.gc-bottom{gap:10px}.gc-active-info{min-height:48px}.gc-active-info h2{font-size:21px;margin-bottom:5px}}.gc-brand>.gc-logo-dark{display:none}.gc-brand>.gc-logo-light{display:block}:where(.dark,[data-theme=dark]) .gc-shell .gc-brand>.gc-logo-dark,.gc-shell.dark .gc-brand>.gc-logo-dark{display:block}:where(.dark,[data-theme=dark]) .gc-shell .gc-brand>.gc-logo-light,.gc-shell.dark .gc-brand>.gc-logo-light{display:none}@media(prefers-reduced-motion:reduce){.gc-card,.gc-poster-shade,.gc-watch{transition:none!important}.gc-dialog[open]{animation:none!important}}";

export interface GlassyCarouselItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  accent?: string;
  description?: string;
  /** O site ou app de verdade que a captura de tela mostra. */
  href?: string;
  linkLabel?: string;
  /** Um link de vídeo do YouTube (youtube.com/watch?v=… ou youtu.be/…). O player só carrega ao abrir. */
  trailerUrl?: string;
}

/**
 * Coverflow em React, portátil. Pede react e lucide-react; o CSS vem junto.
 * Os dados de exemplo, as imagens e as fontes ficam na demo que usa o componente.
 * Papéis do tema: --color-background/foreground/card/card-foreground/muted-foreground/border/primary/
 * primary-foreground. --carousel-background, --carousel-shadow-color e --carousel-font-body/display (opcionais)
 * mudam uma instância só. .dark ou [data-theme="dark"] liga o modo escuro. Com o movimento reduzido do sistema, a
 * perspectiva fica e saem as transições e o autoplay. Sem itens, nada aparece; com um só, a navegação desliga. Cada
 * item precisa de um id único e de um título que o descreva. Selecionar o cartão do meio abre a prévia. O Esc e o
 * Fechar devolvem o foco e tiram o iframe do vídeo. As setas, Home/End, o arraste e os botões mexem na mesma seleção.
 */
export interface GlassyCarouselProps {
  /** Os itens, com ids únicos e imagens que carregam de qualquer lugar. */
  items: GlassyCarouselItem[];
  /** O item selecionado no começo. Padrão 0; dá a volta pelo tamanho da lista. */
  initialIndex?: number;
  /** website usa capturas largas e links; poster usa artes em 2:3. Padrão website. */
  layout?: "website" | "poster";
  /** O tempo do autoplay em milissegundos. Padrão 6000; mínimo 2500. */
  interval?: number;
  /** Avança sozinho. Padrão false; acompanha a prop quando ela muda. Pausa com o mouse em cima, o foco num cartão, o arraste, a prévia aberta, a aba escondida e o movimento reduzido do sistema. */
  autoPlay?: boolean;
  /** O nome da região para o leitor de tela. Padrão "Coleção de mídia". */
  label?: string;
  /** Classe a mais na raiz do componente. */
  className?: string;
  /** CSS e propriedades personalizadas só desta instância. */
  style?: CSSProperties;
  /** Logo opcional, a versão para o tema claro, o texto alternativo e o destino. */
  brand?: { image: string; lightImage?: string; alt: string; href?: string };
  /** Recebe o item selecionado e o índice dele, a partir de zero. */
  onSelect?: (item: GlassyCarouselItem, index: number) => void;
  /** Infuser: false = clicking the centred card does nothing (no preview dialog). Default true. */
  preview?: boolean;
  /** Infuser: false = the pointer resting on the deck or a clicked card does not pause the autoplay. Default true. */
  pauseOnPointer?: boolean;
  /** Infuser: delay of the first turn after autoplay starts, in ms. Default: the interval. */
  firstDelay?: number;
}

const wrap = (value: number, length: number) => ((value % length) + length) % length;
function projectDomain(url?: string) {
  try { return url ? new URL(url).hostname.replace(/^www\./, "") : "Prévia do projeto"; }
  catch { return "Prévia do projeto"; }
}

function trailerEmbed(url?: string) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    const videoId = parsed.hostname === "youtu.be" ? parsed.pathname.slice(1)
      : /(^|\.)youtube\.com$/.test(parsed.hostname) ? parsed.searchParams.get("v") : null;
    return videoId && /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1` : undefined;
  } catch { return undefined; }
}

export default function GlassyCarousel({ items, initialIndex = 0, layout = "website", interval = 6000, autoPlay = false, label = "Coleção de mídia", className = "", style, brand, onSelect, preview: hasPreview = true, pauseOnPointer = true, firstDelay }: GlassyCarouselProps) {
  const [index, setIndex] = useState(Number.isFinite(initialIndex) ? Math.trunc(initialIndex) : 0);
  const [playing, setPlaying] = useState(autoPlay);
  const [reduced, setReduced] = useState(false);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 1100, height: 460 });
  const [preview, setPreview] = useState< GlassyCarouselItem | null>(null);
  const [pageVisible, setPageVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [cardFocused, setCardFocused] = useState(false);
  const stage = useRef< HTMLDivElement>(null);
  const dialog = useRef< HTMLDialogElement>(null);
  const gesture = useRef< { x: number; y: number; time: number; horizontal: boolean; scale: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const focusSelection = useRef(false);
  const id = useId();
  const activeIndex = items.length ? wrap(index, items.length) : 0;
  const active = items[activeIndex];
  const cardWidth = layout === "poster"
    ? Math.min(270, stageSize.width * .58, Math.max(100, (stageSize.height - 28) / 1.5))
    : Math.min(420, stageSize.width * .72);
  // A geometria do coverflow: as artes ficam opacas; a profundidade e a escala fazem a hierarquia. O palco só dá a
  // perspectiva, sem preserve-3d: com ele, o próprio palco vira um plano no z=0 e cobre os cartões de trás no clique.
  // A ordem dos cartões vem do z-index, que segue a distância do meio (inclusive no meio do arraste).
  const step = cardWidth * .78;
  const running = playing && !reduced && !preview && !dragging && pageVisible && (!pauseOnPointer || (!hovered && !cardFocused)) && items.length > 1;
  const turned = useRef(false);
  // Infuser: floor lowered from 2500 to 2000 ms (the situation picker turns one card every 2 s)
  const duration = Number.isFinite(interval) ? Math.max(2000, interval) : 6000;
  const before = Math.min(2, Math.floor((items.length - 1) / 2));
  const after = Math.min(2, Math.ceil((items.length - 1) / 2));
  // Vagas virtuais fora do palco se reciclam sem aparecer, em vez de atravessar o baralho na volta da lista.
  const slots = items.length > 1 ? Array.from({ length: before + after + 3 }, (_, position) => index + position - before - 1) : [index];

  useEffect(() => setPlaying(autoPlay), [autoPlay]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!stage.current) return;
    const measure = () => setStageSize({ width: stage.current!.clientWidth, height: stage.current!.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [items.length > 0]);
  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!running) return;
    const wait = !turned.current && firstDelay !== undefined ? Math.max(0, firstDelay) : duration;
    const timer = setTimeout(() => { turned.current = true; setIndex(current => current + 1); }, wait);
    return () => clearTimeout(timer);
  }, [running, index, duration, firstDelay]);
  useEffect(() => {
    if (active) onSelect?.(active, activeIndex);
  }, [active, activeIndex, onSelect]);
  useEffect(() => {
    if (focusSelection.current) {
      stage.current?.querySelector< HTMLButtonElement>(".gc-card[data-active]")?.focus({ preventScroll: true });
      focusSelection.current = false;
    }
  }, [index]);
  useEffect(() => {
    if (preview && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (!preview && dialog.current?.open) dialog.current.close();
  }, [preview]);

  const select = (next: number) => { setIndex(next); setDrag(0); };
  const open = (item: GlassyCarouselItem) => { if (performance.now() > suppressClickUntil.current) setPreview(item); };
  const pointerDown = (event: PointerEvent< HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    // dentro de um pai com transform: scale, o ponteiro anda em px da tela e o palco em px do layout
    const scale = event.currentTarget.getBoundingClientRect().width / event.currentTarget.offsetWidth || 1;
    gesture.current = { x: event.clientX, y: event.clientY, time: performance.now(), horizontal: false, scale };
  };
  const pointerMove = (event: PointerEvent< HTMLDivElement>) => {
    const start = gesture.current;
    if (!start) return;
    const dx = (event.clientX - start.x) / start.scale;
    const dy = (event.clientY - start.y) / start.scale;
    if (!start.horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return; }
    if (!start.horizontal && Math.abs(dx) > 8) {
      start.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    if (start.horizontal) setDrag(Math.max(-1.2, Math.min(1.2, dx / step)));
  };
  const pointerUp = (event: PointerEvent< HTMLDivElement>, cancel = false) => {
    const start = gesture.current;
    gesture.current = null;
    if (start?.horizontal) {
      const dx = (event.clientX - start.x) / start.scale;
      const velocity = Math.abs(dx) / Math.max(1, performance.now() - start.time);
      if (!cancel && (Math.abs(dx) > Math.min(55, cardWidth * .18) || (Math.abs(dx) > 14 && velocity > .35))) setIndex(current => current + (dx < 0 ? 1 : -1));
      suppressClickUntil.current = performance.now() + 300;
    }
    setDrag(0);
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  if (!active) return null;
  const video = trailerEmbed(preview?.trailerUrl);
  const brandImages = brand && <><img className={brand.lightImage ? "gc-logo-dark" : undefined} src={brand.image} alt={brand.alt} />{brand.lightImage && <img className="gc-logo-light" src={brand.lightImage} alt={brand.alt} />}</>;
  return <section data-layout={layout} className={`gc-shell ${className}`} aria-label={label} aria-roledescription="carrossel"
    style={{ "--gc-card-width": `${cardWidth}px`, "--gc-accent": active.accent, "--gc-duration": `${duration}ms`, ...style } as CSSProperties}
    onKeyDown={event => {
      if (preview || event.altKey || event.ctrlKey || event.metaKey) return;
      if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) focusSelection.current = (event.target as HTMLElement).closest(".gc-card") !== null;
      if (event.key === "ArrowRight") { event.preventDefault(); select(index + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); select(index - 1); }
      if (event.key === "Home") { event.preventDefault(); select(0); }
      if (event.key === "End") { event.preventDefault(); select(items.length - 1); }
    }}>
    <style>{glassyCarouselStyles}</style>
    <div className="gc-atmosphere" aria-hidden="true" />
    {brand && <header className="gc-header">{brand.href
      ? <a className="gc-brand" href={brand.href} target="_blank" rel="noreferrer">{brandImages}</a>
      : <span className="gc-brand">{brandImages}</span>}
    </header>}
    <div className="gc-stage" ref={stage} data-dragging={dragging || undefined}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={event => pointerUp(event)} onPointerCancel={event => pointerUp(event, true)}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setCardFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCardFocused(false); }}>
      <div className="gc-floor" aria-hidden="true" />
      {slots.map(slot => {
        const item = items[wrap(slot, items.length)];
        const d = slot - index;
        const offset = d + drag;
        const abs = Math.abs(offset);
        const x = offset * step;
        const selected = slot === index;
        return <button key={slot} type="button" className="gc-card" data-active={selected || undefined} tabIndex={selected ? 0 : -1}
          aria-label={selected ? (!hasPreview ? item.title : item.trailerUrl ? `Ver o trailer de ${item.title}` : `Ver a prévia de ${item.title}`) : `Selecionar ${item.title}`} aria-current={selected ? "true" : undefined}
          aria-hidden={(d < -before || d > after) || undefined}
          onClick={() => { if (performance.now() < suppressClickUntil.current) return; if (!selected) select(index + d); else if (hasPreview) open(item); }}
          style={{
            transform: `translate3d(${x}px, 0, ${-Math.min(abs, 3) * 130}px) rotateY(${-Math.max(-42, Math.min(42, offset * 30))}deg) scale(${1 - Math.min(abs, 3) * .08})`,
            opacity: (d < -before || d > after) ? 0 : 1,
            zIndex: 100 - Math.round(abs * 10),
            pointerEvents: (d < -before || d > after) ? "none" : undefined,
            "--gc-item-accent": item.accent,
            "--gc-shade": Math.min(abs, 2) * .19,
          } as CSSProperties}>
          {layout === "website" && <span className="gc-browser-bar" aria-hidden="true"><span className="gc-browser-dots"><i /><i /><i /></span><span>{projectDomain(item.href)}</span><Maximize2 size={10} /></span>}
          <span className="gc-poster"><img src={item.image} alt={layout === "poster" ? `Pôster de ${item.title}` : `Prévia do site ${item.title}`} draggable={false} loading={Math.abs(d) < 2 ? "eager" : "lazy"} />
            <span className="gc-poster-shade" aria-hidden="true" />
            {item.trailerUrl && <span className="gc-watch" aria-hidden="true"><Play size={13} fill="currentColor" strokeWidth={0} /> Ver trailer</span>}
          </span>
          {layout === "website" && <span className="gc-card-info"><span><strong>{item.title}</strong><span>{item.subtitle}</span></span><ArrowUpRight size={20} aria-hidden="true" /></span>}
        </button>;
      })}
    </div>
    <div className="gc-bottom">
      <div className="gc-active-info"><h2>{active.title}</h2><p>{active.subtitle}</p></div>
      <div className="gc-dock" role="group" aria-label="Controles do carrossel">
        <span className="gc-position" aria-hidden="true"><span>{String(activeIndex + 1).padStart(2, "0")}</span><span>/</span><span>{String(items.length).padStart(2, "0")}</span></span>
        <div className="gc-transport">
          <button type="button" onClick={() => select(index - 1)} aria-label="Anterior" disabled={items.length < 2}><ChevronLeft size={19} /></button>
          <button type="button" className="gc-play-toggle" onClick={() => setPlaying(value => !value)} aria-label={playing ? "Pausar o carrossel" : "Tocar o carrossel"} aria-pressed={playing} disabled={reduced || items.length < 2}>{playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}</button>
          <button type="button" onClick={() => select(index + 1)} aria-label="Próximo" disabled={items.length < 2}><ChevronRight size={19} /></button>
        </div>
      </div>

    </div>
    <p className="gc-sr-only" aria-live="polite" aria-atomic="true">{!playing && `${active.title}. ${activeIndex + 1} de ${items.length}.`}</p>
    <dialog ref={dialog} className="gc-dialog" aria-labelledby={`${id}-preview-title`} onCancel={() => setPreview(null)} onClose={() => setPreview(null)} onClick={event => { if (event.target === event.currentTarget) setPreview(null); }}>
      {preview && <div className="gc-dialog-panel">
        <div className="gc-dialog-bar"><span><i /> {video ? "Trailer oficial" : projectDomain(preview.href)}</span><button type="button" onClick={() => setPreview(null)}><X size={15} /> Fechar</button></div>
        <div className="gc-project-preview">{video
          ? <iframe src={video} title={`Trailer oficial de ${preview.title}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : <img src={preview.image} alt={`Prévia de ${preview.title}`} />}</div>
        <div className="gc-dialog-caption"><div><h2 id={`${id}-preview-title`}>{preview.title}</h2><p>{preview.description || preview.subtitle}</p></div><span>{preview.subtitle}</span></div>
        {(preview.trailerUrl || preview.href) && <a className="gc-external" href={preview.trailerUrl || preview.href} target="_blank" rel="noreferrer">{preview.trailerUrl ? "Ver no YouTube" : preview.linkLabel || "Visitar o site"} <ArrowUpRight size={15} /></a>}
      </div>}
    </dialog>
  </section>;
}
