// Stretched type, ported from the Hook template (motion/ajuste.js). Each [data-ajuste] box holds a span set at 100px
// that is stretched (different X and Y scale) to fill the box. Width comes from the DOM; height comes from the ink
// measured on a canvas (accents included), so the letters touch the band edges without clipping an accent.
// data-enche = how much of the box height the ink fills (0.8 by default); data-folga = side margin, as a fraction.

const tintas = new Map<string, { sobe: number; desce: number }>();
let tela: CanvasRenderingContext2D | null = null;

function texto(span: HTMLElement): string {
  const t = (span.textContent ?? "").replace(/\s+/g, " ").trim();
  return getComputedStyle(span).textTransform === "uppercase" ? t.toLocaleUpperCase("pt-BR") : t;
}

function tinta(span: HTMLElement): { sobe: number; desce: number } {
  const cs = getComputedStyle(span);
  const t = texto(span);
  const chave = `${cs.fontWeight}|${cs.fontFamily}|${t}`;
  const salva = tintas.get(chave);
  if (salva) return salva;
  tela ??= document.createElement("canvas").getContext("2d");
  if (!tela) return { sobe: 72, desce: 0 };
  tela.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  const m = tela.measureText(t);
  const medida = { sobe: m.actualBoundingBoxAscent, desce: m.actualBoundingBoxDescent };
  tintas.set(chave, medida);
  return medida;
}

function linhaDeBase(span: HTMLElement): number {
  let marca = span.querySelector<HTMLElement>(":scope > .aj__base");
  if (!marca) {
    marca = document.createElement("i");
    marca.className = "aj__base";
    marca.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    span.append(marca);
  }
  return marca.offsetTop;
}

export function ajustar(caixa: HTMLElement): void {
  const span = caixa.querySelector<HTMLElement>(":scope > .aj__t");
  if (!span) return;
  const bw = caixa.clientWidth;
  const bh = caixa.clientHeight;
  if (!bw || !bh) return;
  const enche = parseFloat(caixa.dataset.enche || "0.8");
  const folga = parseFloat(caixa.dataset.folga || "0");
  const largura = span.offsetWidth;
  if (!largura) return;
  const base = linhaDeBase(span);
  const { sobe, desce } = tinta(span);
  const sx = (bw * (1 - 2 * folga)) / largura;
  const sy = (bh * enche) / (sobe + desce);
  const tx = bw * folga;
  const ty = (bh - (sobe + desce) * sy) / 2 - (base - sobe) * sy;
  span.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  caixa.classList.add("is-ajustado");
}

/** Fits every stretched box under `raiz` and keeps fitting it when its box changes size. */
export function ajustarTudo(raiz: ParentNode): () => void {
  const caixas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-ajuste]"));
  caixas.forEach(ajustar);
  const ro = new ResizeObserver((itens) => itens.forEach((i) => ajustar(i.target as HTMLElement)));
  caixas.forEach((c) => ro.observe(c));
  return () => ro.disconnect();
}
