// Dawn scene, ported from the Trami template (motion/hero.js): the entrance and the scroll layers. Sky and hills move
// at 0.5 of the page, the canopy at 0.86 and the panel and text at 1.22: relative to the canopy the panel rises 0.36 px
// per px scrolled and comes out from behind the trees. The template sits at the top of its page; here the scene is
// movement 4, so "scrolled" counts from the moment the scene's top reaches the top of the screen.
import { gsap } from "gsap";

const VEL = { fundo: 0.5, copa: 0.14, painel: -0.22, texto: -0.22 } as const; // translateY = k × scrolled
const VEL_CELULAR = { ...VEL, copa: 0.06 };
type Nome = keyof typeof VEL;

export function amanhecer(el: HTMLElement): () => void {
  const celular = matchMedia("(max-width: 760px)");
  const camadas = (Object.keys(VEL) as Nome[])
    .map((nome) => ({ nome, el: el.querySelector<HTMLElement>(`[data-am="${nome}"]`) }))
    .filter((c): c is { nome: Nome; el: HTMLElement } => !!c.el);
  const texto = el.querySelector<HTMLElement>('[data-am="texto"]');

  // the panel starts at its design spot (532; 574 on phones) or just under the text, if the text runs past it
  const sonda = document.createElement("i");
  sonda.style.cssText = "position:absolute;visibility:hidden;width:0;height:calc(var(--hu) * 1000)";
  el.append(sonda);
  const ajusta = (): void => {
    el.style.removeProperty("--painel-topo");
    if (!texto) return;
    const hu = sonda.offsetHeight / 1000;
    const base = celular.matches ? 574 : 532;
    const fimTexto = texto.offsetTop + texto.offsetHeight + 44 * hu;
    if (fimTexto > base * hu) el.style.setProperty("--painel-topo", `${fimTexto.toFixed(1)}px`);
  };
  ajusta();
  addEventListener("resize", ajusta, { passive: true });
  void document.fonts?.ready.then(ajusta);

  // enters when the scene comes into view and the two landscape images are ready (or after 1.2 s)
  const imgs = Array.from(el.querySelectorAll<HTMLImageElement>(".am__paisagem, .am__copa-img"));
  const prontas = Promise.all(imgs.map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => {}))));
  const entra = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      entra.disconnect();
      void Promise.race([prontas, new Promise((r) => setTimeout(r, 1200))]).then(() => {
        requestAnimationFrame(() => el.classList.add("entrou"));
      });
    },
    { rootMargin: "0px 0px -30% 0px" },
  );
  entra.observe(el);

  let visivel = false;
  const tela = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
  });
  tela.observe(el);
  let ultimo = NaN;
  const quadro = (): void => {
    if (!visivel) return;
    const y = Math.max(0, -el.getBoundingClientRect().top);
    if (y === ultimo) return;
    ultimo = y;
    const vel = celular.matches ? VEL_CELULAR : VEL;
    for (const c of camadas) c.el.style.transform = `translate3d(0, ${(vel[c.nome] * y).toFixed(2)}px, 0)`;
  };
  gsap.ticker.add(quadro);

  return () => {
    gsap.ticker.remove(quadro);
    removeEventListener("resize", ajusta);
    entra.disconnect();
    tela.disconnect();
    sonda.remove();
  };
}
