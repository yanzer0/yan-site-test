// The pixel-sky canvas of the Ceru template (ProfitizeBuild, src/gl/ceu.js), ported to TypeScript. The canvas has the
// size of the cell grid and the CSS enlarges it without smoothing: each canvas pixel becomes a hard square cell on
// screen. A cell is a whole number of device pixels, and the canvas is a little larger than its box, cropped at the
// edges, so no cell comes out crooked. The rip texture (unit 1) of the original stays wired but unused here.
import { CEU_FRAG } from "./ceuFrag";

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

type Fonte = HTMLImageElement | HTMLVideoElement;

export interface EstadoCeu {
  abre: number;
  foco: [number, number];
  sai: number;
  veu: [number, number, number, number];
  veuForca: number;
  rasgo: number;
  rasgoC: [number, number, number];
  tom: [number, number, number];
  focoImg: [[number, number], [number, number]];
  zoomImg: [number, number];
}

export interface Ceu {
  estado: EstadoCeu;
  medir(): void;
  imagem(i: 0 | 1, fonte: Fonte): void;
  subir(i: 0 | 1): void;
  desenhar(): void;
  destruir(): void;
}

export function hexParaRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const v = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number];
}

function compilar(gl: WebGL2RenderingContext, tipo: number, fonte: string): WebGLShader {
  const s = gl.createShader(tipo);
  if (!s) throw new Error("createShader failed");
  gl.shaderSource(s, fonte);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader compile failed");
  return s;
}

/** The palette comes from the CSS of the section (--px-0 … --px-7 and --px-fundo). */
function lerPaleta(el: HTMLElement): { tons: string[]; fundo: string } {
  const cs = getComputedStyle(el);
  const tons = Array.from({ length: 8 }, (_, i) => cs.getPropertyValue(`--px-${i}`).trim() || "#ffffff");
  return { tons, fundo: cs.getPropertyValue("--px-fundo").trim() || "#ffffff" };
}

export function criarCeu(
  canvas: HTMLCanvasElement,
  op: { caixa: HTMLElement; celula?: () => number; foco?: [number, number] },
): Ceu | null {
  const ctx = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!ctx) return null;
  const gl: WebGL2RenderingContext = ctx;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, compilar(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compilar(gl, gl.FRAGMENT_SHADER, CEU_FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link failed");
  gl.useProgram(prog);

  // one triangle that covers the screen
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (!info) continue;
    const nome = info.name.replace(/\[0\]$/, ""); // arrays: the location of the first item
    U[nome] = gl.getUniformLocation(prog, nome);
  }

  // textures: a (main) on unit 0, b (rip) on unit 1
  const tex = [gl.createTexture(), gl.createTexture()];
  const fonteTex: [Fonte | null, Fonte | null] = [null, null];
  const tamTex: [number, number][] = [
    [1, 1],
    [1, 1],
  ];
  for (let i = 0; i < 2; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 58, 49, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  gl.uniform1i(U.u_a, 0);
  gl.uniform1i(U.u_b, 1);

  const estado: EstadoCeu = {
    abre: 1,
    foco: op.foco ?? [0.5, 0.5],
    sai: 0,
    veu: [0.5, 0.45, 0.3, 0.2],
    veuForca: 0,
    rasgo: -1,
    rasgoC: [0.5, 0.5, 0.5],
    tom: [0, 1, 1],
    focoImg: [
      [0.5, 0.5],
      [0.5, 0.5],
    ],
    zoomImg: [1, 1],
  };
  let W = 1;
  let H = 1;
  function medir(): void {
    const dpr = Math.min(devicePixelRatio || 1, 3);
    const celDev = Math.max(1, Math.round((op.celula ? op.celula() : 3) * dpr));
    const r = op.caixa.getBoundingClientRect();
    W = Math.max(1, Math.ceil((r.width * dpr) / celDev));
    H = Math.max(1, Math.ceil((r.height * dpr) / celDev));
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${(W * celDev) / dpr}px`;
    canvas.style.height = `${(H * celDev) / dpr}px`;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.u_grade, W, H);
  }

  // object-fit: cover in cells (the cells are square)
  function capa(i: 0 | 1): { v: [number, number, number, number]; lod: number } {
    const [tw, th] = tamTex[i];
    const ag = W / H;
    const at = tw / th;
    let sx = 1;
    let sy = 1;
    if (ag > at) sy = at / ag;
    else sx = ag / at;
    sx /= estado.zoomImg[i];
    sy /= estado.zoomImg[i];
    const [fx, fy] = estado.focoImg[i];
    return { v: [sx, sy, (1 - sx) * fx, (1 - sy) * fy], lod: Math.max(0, Math.log2((tw * sx) / W)) };
  }

  function subir(i: 0 | 1): void {
    const f = fonteTex[i];
    if (!f) return;
    const w = f instanceof HTMLVideoElement ? f.videoWidth : f.naturalWidth;
    const h = f instanceof HTMLVideoElement ? f.videoHeight : f.naturalHeight;
    if (!w || !h) return;
    tamTex[i] = [w, h];
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function imagem(i: 0 | 1, fonte: Fonte): void {
    fonteTex[i] = fonte;
    subir(i);
  }

  function paleta(): void {
    const { tons, fundo } = lerPaleta(op.caixa);
    const arr = new Float32Array(24);
    tons.forEach((hex, k) => {
      const [r, g, b] = hexParaRgb(hex);
      arr.set([r ** 2.2, g ** 2.2, b ** 2.2], k * 3);
    });
    gl.uniform3fv(U.u_pal, arr);
    gl.uniform3fv(U.u_fundo, hexParaRgb(fundo));
  }

  function desenhar(): void {
    const a = capa(0);
    const b = capa(1);
    gl.uniform4fv(U.u_capa, a.v);
    gl.uniform4fv(U.u_capaB, b.v);
    gl.uniform2f(U.u_lod, a.lod, b.lod);
    gl.uniform1f(U.u_abre, estado.abre);
    gl.uniform2f(U.u_foco, estado.foco[0] * W, estado.foco[1] * H);
    gl.uniform1f(U.u_sai, estado.sai);
    gl.uniform4f(
      U.u_veu,
      estado.veu[0] * W,
      estado.veu[1] * H,
      Math.max(1, estado.veu[2] * W),
      Math.max(1, estado.veu[3] * H),
    );
    gl.uniform1f(U.u_veuForca, estado.veuForca);
    gl.uniform1f(U.u_rasgo, estado.rasgo);
    gl.uniform3f(U.u_rasgoC, estado.rasgoC[0] * W, estado.rasgoC[1] * H, Math.max(1, estado.rasgoC[2] * H));
    gl.uniform3fv(U.u_tom, estado.tom);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  medir();
  paleta();

  return {
    estado,
    medir,
    imagem,
    subir,
    desenhar,
    destruir: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
