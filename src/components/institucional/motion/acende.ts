// Manifesto, ported from the Ceru template (motion/secoes.js, the `data-acende` part): each word lights up when its
// line passes the middle of the screen. The trigger follows the scroll, the light itself runs on time (a short
// stagger inside the line), and a word never dims again. Opacity only. Not started under reduced motion.
export function acende(raiz: HTMLElement): () => void {
  const palavras = Array.from(raiz.querySelectorAll<HTMLElement>("[data-acende] .ac__p"));
  if (!palavras.length) return () => {};

  const io = new IntersectionObserver(
    (entradas) => {
      const novas = entradas.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      novas
        .sort((a, b) => palavras.indexOf(a) - palavras.indexOf(b))
        .forEach((el, k) => {
          el.style.transitionDelay = `${k * 45}ms`;
          el.classList.add("is-on");
          io.unobserve(el);
        });
    },
    // the band above the middle of the screen: a word lights once its line has crossed the middle
    { rootMargin: "0px 0px -50% 0px" },
  );
  palavras.forEach((p) => io.observe(p));
  return () => io.disconnect();
}
