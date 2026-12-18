// Opening sky, ported from the Ceru template (motion/hero.js + motion/abertura.js): the video is drawn by the shader in
// square cells with Bayer dithering, in the Infuser teal ramp. The opening starts in blocks of 64 cells and gains
// resolution in steps from the question box outwards while the copy rises; scrolling away dissolves the bottom edge
// into the colour of the next section. The canvas only draws while the section is on screen and only when something
// changed: a new video frame, the opening, the scroll position or the size.
// `parado` (reduced motion): no opening, no typing, the still first frame, already sharp.
import gsap from "gsap";

import { criarCeu } from "../gl/ceu";
import { PERGUNTAS } from "@/app/institucional/conteudo";


export function ceu(raiz: HTMLElement, { parado = false }: { parado?: boolean } = {}): () => void {
  const caixa = raiz.querySelector<HTMLElement>(".ceu__fundo");
  const canvas = raiz.querySelector<HTMLCanvasElement>(".ceu__gl");
  const video = raiz.querySelector<HTMLVideoElement>(".ceu__video");
  const titulo = raiz.querySelector<HTMLElement>("h1");
  const pergunta = raiz.querySelector<HTMLElement>(".ceu__pergunta");
  const demo = raiz.querySelector<HTMLElement>(".ceu__demo-txt");
  const libera = (): void => document.getElementById("ceu-abre")?.remove();
  if (!caixa || !canvas || !titulo || !pergunta) {
    libera();
    return () => {};
  }

  const celula = (): number => parseFloat(getComputedStyle(raiz).getPropertyValue("--celula")) || 3;
  let sky: ReturnType<typeof criarCeu> = null;
  try {
    sky = criarCeu(canvas, { caixa, celula, foco: [0.5, 0.62] });
  } catch (e) {
    console.warn(e);
  }
  if (!sky) {
    raiz.classList.add("is-sem-gl");
    libera();
    return () => {};
  }
  const ceuGl = sky;
  raiz.classList.add("is-gl");
  const { estado } = ceuGl;
  const abrindo = !parado && !!document.getElementById("ceu-abre");
  if (abrindo) estado.abre = 0;
  estado.tom = [-0.16, 1.1, 0.9]; // darker than the demo: the page starts at night and the copy is light
  const celular = (): boolean => innerWidth <= 760;
  const enquadrar = (): void => {
    estado.focoImg[0] = celular() ? [0.24, 0.5] : [0.5, 0.5];
  };
  enquadrar();

  let visivel = true;
  let pedido = 0;
  let sujo = true;
  let vivo = true;

  // the poster first (it is the exact first frame of the video), then the video once it has a frame
  let temVideo = false;
  const poster = new Image();
  poster.decoding = "async";
  poster.src = "/institucional/ceu/ceu-poster.webp";
  const comPoster = (): void => {
    if (!temVideo) {
      ceuGl.imagem(0, poster);
      pedir();
    }
  };
  if (poster.complete && poster.naturalWidth) comPoster();
  else poster.addEventListener("load", comPoster, { once: true });

  // a plain boolean, so TypeScript does not narrow `video` through it
  const porQuadro: boolean = typeof video?.requestVideoFrameCallback === "function";
  let quadroNovo = false;
  function ligarVideo(): void {
    if (temVideo || !video || !vivo) return;
    temVideo = true;
    ceuGl.imagem(0, video);
    pedir();
    if (parado) return; // reduced motion: the still first frame
    video.play().catch(() => {}); // iOS low-power mode: the first frame stays
    if (porQuadro) {
      const cb = (): void => {
        if (!vivo) return;
        quadroNovo = true;
        pedir();
        video.requestVideoFrameCallback(cb);
      };
      video.requestVideoFrameCallback(cb);
    }
  }
  if (video) {
    video.addEventListener("loadeddata", ligarVideo, { once: true });
    // the markup ships preload="none" so the video stays out of the first seconds; the download starts here
    video.preload = "auto";
    video.load();
    if (video.readyState >= 2) ligarVideo();
  }

  // the veil behind the title and the question, measured on the DOM (as a fraction of the box); the opening starts
  // from the question box
  function medirVeu(): void {
    const rc = caixa!.getBoundingClientRect();
    const t = titulo!.getBoundingClientRect();
    const c = pergunta!.getBoundingClientRect();
    const topo = t.top - rc.top;
    const base = c.bottom - rc.top;
    const cx = (t.left + t.right) / 2 - rc.left;
    const larg = Math.max(t.width, c.width);
    estado.veu = [cx / rc.width, (topo + base) / 2 / rc.height, (larg * 0.62) / rc.width, ((base - topo) * 0.62) / rc.height];
    estado.foco = [cx / rc.width, (c.top + c.height / 2 - rc.top) / rc.height];
    pedir();
  }
  medirVeu();
  estado.veuForca = celular() ? 0.86 : 0.8;

  // exit: the sky dissolves into the next section while the opening goes up
  function medirSaida(): void {
    const r = raiz.getBoundingClientRect();
    const sai = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    if (sai !== estado.sai) {
      estado.sai = sai;
      sujo = true;
    }
  }

  function quadro(): void {
    pedido = 0;
    if (!visivel || document.hidden || !vivo) return;
    medirSaida();
    if (temVideo && video && (quadroNovo || (!porQuadro && !video.paused))) {
      ceuGl.subir(0);
      quadroNovo = false;
      sujo = true;
    }
    if (sujo) {
      ceuGl.desenhar();
      sujo = false;
    }
    // follow the scroll (and, without frame callbacks, the video) while on screen
    if (!parado) pedido = requestAnimationFrame(quadro);
  }
  function pedir(): void {
    sujo = true;
    if (!pedido) pedido = requestAnimationFrame(quadro);
  }

  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel) pedir();
    if (video && !parado) {
      if (visivel && temVideo) video.play().catch(() => {});
      else video.pause();
    }
  });
  io.observe(raiz);
  const aoVoltar = (): void => {
    if (!document.hidden) pedir();
  };
  document.addEventListener("visibilitychange", aoVoltar);

  let largura = innerWidth;
  const ro = new ResizeObserver(() => {
    ceuGl.medir();
    medirVeu();
    // on phones the browser bar changes the height all the time: only the width changes the framing
    if (innerWidth !== largura) {
      largura = innerWidth;
      enquadrar();
    }
    pedir();
  });
  ro.observe(caixa);
  pedir();

  // typing in the question box (decorative): types a question, holds it, erases, next one
  let digita: gsap.core.Timeline | null = null;
  function ligarDemo(): void {
    if (!demo) return;
    if (parado) {
      demo.textContent = PERGUNTAS[0];
      return;
    }
    const estadoTxt = { n: 0 };
    digita = gsap.timeline({ repeat: -1 });
    for (const p of PERGUNTAS) {
      digita
        .to(estadoTxt, {
          n: p.length,
          duration: p.length * 0.055,
          ease: "none",
          onUpdate: () => {
            demo.textContent = p.slice(0, Math.round(estadoTxt.n));
          },
        })
        .to(estadoTxt, {
          n: 0,
          duration: p.length * 0.022,
          ease: "none",
          delay: 1.8,
          onUpdate: () => {
            demo.textContent = p.slice(0, Math.round(estadoTxt.n));
          },
        })
        .to({}, { duration: 0.4 });
    }
  }

  // opening: the blocks gain resolution from the question box while the copy rises; any gesture skips to the end
  let tl: gsap.core.Timeline | null = null;
  const pecas = Array.from(raiz.querySelectorAll<HTMLElement>(".ceu__miolo > *"));
  const pular = (): void => {
    if (tl && tl.progress() < 1) tl.progress(1);
  };
  const gestos = ["wheel", "touchstart", "keydown"] as const;
  // the Infuser opening (Entrada.tsx) covers the page first: the sky waits, blocky and without copy, until that layer
  // closes (it drops `data-entrada` from <html>), so the two openings play one after the other
  const html = document.documentElement;
  let espera: MutationObserver | null = null;
  function abrir(): void {
    const proxy = { p: 0 };
    tl = gsap.timeline({
      onComplete: () => {
        libera();
        gsap.set(pecas, { clearProps: "opacity,visibility,transform" });
        gestos.forEach((t) => removeEventListener(t, pular));
      },
    });
    tl.to(
      proxy,
      {
        p: 1,
        duration: 1.5,
        ease: "power1.inOut",
        onUpdate: () => {
          estado.abre = proxy.p;
          pedir();
        },
      },
      0,
    )
      .fromTo(
        pecas,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 },
        0.42,
      )
      .add(ligarDemo, 1.5);
    gestos.forEach((t) => addEventListener(t, pular, { passive: true }));
  }
  if (abrindo && html.dataset.entrada === "aberta") {
    espera = new MutationObserver(() => {
      if (html.dataset.entrada === "aberta") return;
      espera?.disconnect();
      espera = null;
      abrir();
    });
    espera.observe(html, { attributes: true, attributeFilter: ["data-entrada"] });
  } else if (abrindo) abrir();
  else {
    libera();
    ligarDemo();
  }

  return () => {
    vivo = false;
    espera?.disconnect();
    tl?.kill();
    digita?.kill();
    gestos.forEach((t) => removeEventListener(t, pular));
    cancelAnimationFrame(pedido);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", aoVoltar);
    video?.pause();
    ceuGl.destruir();
    libera();
  };
}
