// The cause as the Ceru "deep research" panel (motion/pesquisa.js): the same pixel-sky shader as the opening, with two
// pictures. The night sky tears open from the top right corner while the section crosses the screen and shows the
// dawn behind it; each of the five movements on the right lights up when the tear reaches it. The tear follows the
// scroll (it is a picture, not text): a frame loop runs only while the panel is on screen and only draws when the
// progress changed. `parado` (reduced motion): the tear already open, every movement lit, no loop.
import { criarCeu } from "../gl/ceu";

const FRENTE = "/institucional/ceu/ceu-poster.webp";
const ATRAS = "/institucional/amanhecer/hero-fundo.webp";

const limita = (v: number): number => Math.min(1, Math.max(0, v));

export function rasgo(sec: HTMLElement, { parado = false }: { parado?: boolean } = {}): () => void {
  const caixa = sec.querySelector<HTMLElement>(".rasgo__ceu");
  const canvas = sec.querySelector<HTMLCanvasElement>(".rasgo__gl");
  const itens = Array.from(sec.querySelectorAll<HTMLElement>(".rasgo__linha li"));
  const acender = (p: number): void => itens.forEach((it, k) => it.classList.toggle("is-on", p > 0.16 + k * 0.14));
  if (!caixa || !canvas) {
    acender(1);
    return () => {};
  }

  const celula = (): number => parseFloat(getComputedStyle(caixa).getPropertyValue("--celula")) || 3;
  let ceu: ReturnType<typeof criarCeu> = null;
  try {
    ceu = criarCeu(canvas, { caixa, celula });
  } catch (e) {
    console.warn(e);
  }
  if (!ceu) {
    sec.classList.add("is-sem-gl");
    acender(1);
    return () => {};
  }
  const gl = ceu;
  sec.classList.add("is-gl");
  const { estado } = gl;
  estado.tom = [-0.12, 1.08, 0.95];
  const celular = (): boolean => innerWidth <= 960;
  function posicionar(): void {
    // centre and maximum radius of the tear (fraction of the height), and the veil behind the copy
    estado.rasgoC = celular() ? [0.7, 0.9, 0.6] : [0.82, 0.3, 0.78];
    estado.veu = celular() ? [0.4, 0.16, 0.9, 0.34] : [0.12, 0.5, 0.32, 1.4];
    estado.veuForca = 0.9;
  }
  posicionar();
  estado.focoImg[0] = [0.5, 0.6];
  estado.focoImg[1] = [0.5, 0.45];

  let prontas = 0;
  let progresso = -1;
  let pedido = 0;
  let visivel = false;
  let vivo = true;

  function desenhar(): void {
    if (prontas === 2) gl.desenhar();
  }
  const carregar = (i: 0 | 1, src: string): void => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (!vivo) return;
      gl.imagem(i, img);
      prontas++;
      desenhar();
    };
    img.src = src;
  };
  carregar(0, FRENTE);
  carregar(1, ATRAS);

  // progress: 0 when the panel top is at 85% of the screen, 1 when its bottom reaches 35%
  function medir(): number {
    const r = sec.getBoundingClientRect();
    const ini = innerHeight * 0.85;
    const fim = innerHeight * 0.35 - r.height;
    return limita((ini - r.top) / Math.max(1, ini - fim));
  }
  function aplicar(p: number): void {
    estado.rasgo = 0.22 + 0.78 * limita(p * 1.15);
    acender(p);
    desenhar();
  }
  function quadro(): void {
    pedido = 0;
    if (!visivel || !vivo) return;
    const p = medir();
    if (p !== progresso) {
      progresso = p;
      aplicar(p);
    }
    pedido = requestAnimationFrame(quadro);
  }

  if (parado) {
    aplicar(1);
  } else {
    estado.rasgo = 0.22;
  }

  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !parado && !pedido) pedido = requestAnimationFrame(quadro);
  });
  if (!parado) io.observe(sec);

  const ro = new ResizeObserver(() => {
    gl.medir();
    posicionar();
    desenhar();
  });
  ro.observe(caixa);

  return () => {
    vivo = false;
    cancelAnimationFrame(pedido);
    io.disconnect();
    ro.disconnect();
    gl.destruir();
  };
}
