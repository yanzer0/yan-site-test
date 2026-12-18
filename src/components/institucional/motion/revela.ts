// Reveal: pieces marked [data-revela] get `.entrou` when they reach the screen; the CSS lifts them in with opacity and
// transform. Each one runs once. Not started under prefers-reduced-motion (Pecas.tsx), so they are already in place.
export function revela(raiz: HTMLElement): () => void {
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("entrou");
        io.unobserve(e.target);
      }
    },
    { threshold: 0.2 },
  );
  raiz.querySelectorAll("[data-revela]").forEach((el) => io.observe(el));
  return () => io.disconnect();
}
