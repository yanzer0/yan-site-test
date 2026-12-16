// Closing (Colina "rodape"): when the section reaches the screen the copy rises line by line and the Infuser mark climbs
// from behind the front hill. Only a class is toggled; the CSS owns timing and only animates transform and opacity.
// Runs once. Not started under prefers-reduced-motion (Pecas.tsx), so the section is already in its final state.
export function fecho(sec: HTMLElement): () => void {
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e?.isIntersecting) return;
      sec.classList.add("entrou");
      io.disconnect();
    },
    { threshold: 0.25 },
  );
  io.observe(sec);
  return () => io.disconnect();
}
