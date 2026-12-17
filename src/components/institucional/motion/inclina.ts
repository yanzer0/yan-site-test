// The lean of the example screens, from the ProfitizeBuild "Relevo" component (pointermove part): the corner under the
// mouse sinks up to 5 degrees and the screen comes back flat when the pointer leaves. Only mouse pointers; the CSS
// reads --rx / --ry on the stage and turns its inner wrapper. Not started under reduced motion (Pecas.tsx).
const GRAUS = 10; // 2 x 5 degrees from edge to edge

export function inclina(palco: HTMLElement): () => void {
  const move = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    const r = palco.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    palco.style.setProperty("--rx", `${((px - 0.5) * GRAUS).toFixed(2)}deg`);
    palco.style.setProperty("--ry", `${((0.5 - py) * GRAUS).toFixed(2)}deg`);
  };
  const sai = (): void => {
    palco.style.setProperty("--rx", "0deg");
    palco.style.setProperty("--ry", "0deg");
  };
  palco.addEventListener("pointermove", move);
  palco.addEventListener("pointerleave", sai);
  return () => {
    palco.removeEventListener("pointermove", move);
    palco.removeEventListener("pointerleave", sai);
    palco.style.removeProperty("--rx");
    palco.style.removeProperty("--ry");
  };
}
