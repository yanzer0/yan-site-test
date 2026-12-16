// The gas, ported from the Hook template (motion/campo.js). The dot grid is drawn by a shader, and the cursor blows a
// fluid that runs on the GPU (wind, pressure and swirls, the classic "stable fluids" method). Where the gas passes,
// the dots grow and light up in the accent colour (lime here); it swirls, rises like smoke and cools down by itself
// in a few seconds. A slow haze makes the grid breathe underneath. Without WebGL2 or a mouse, the CSS dot grid stays.
// Shaders and constants are the template's, untouched; only the colours come from the page tokens.
import { gsap } from "gsap";

const PASSO = 7; // px between dots (same as the CSS grid)
const CELULA = 8; // px per wind cell
const TEXEL_GAS = 3.5; // px per gas texel
const ITERACOES = 18; // pressure steps
const VIDA_VENTO = 0.9; // s: wind settling constant
const VIDA_GAS = 1.05; // s: gas (gone in ~3 s)
const GIRO = 3.2; // swirl strength
const SOPRO = 0.26; // how much of the cursor speed becomes wind
const RAIO = 13; // px: gas stroke width (wind comes out wider)
const EMPUXO = 20; // px/s² per unit of gas: it rises slowly
const BRISA = 8; // px/s: slow current that stirs still gas

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const CAB = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 saida;
`;

const RUIDO = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}`;

// sopro: soma um traço gaussiano ao longo do segmento que o cursor andou no quadro
const FS_SOPRO = CAB + `
uniform sampler2D uAlvo;
uniform vec2 uTam;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRaio;
uniform vec4 uValor;
uniform float uTeto;
void main() {
  vec2 p = vUv * uTam;
  vec2 ab = uB - uA;
  float h = clamp(dot(p - uA, ab) / max(dot(ab, ab), 1e-3), 0.0, 1.0);
  float d = length(p - uA - ab * h);
  vec4 v = texture(uAlvo, vUv) + uValor * exp(-d * d / (uRaio * uRaio));
  saida = clamp(v, vec4(-uTeto), vec4(uTeto));
}`;

// arrasta um campo pelo vento (buscando de onde ele veio) e deixa ele sossegar
const FS_ARRASTA = CAB + `
uniform sampler2D uVento;
uniform sampler2D uFonte;
uniform vec2 uPorPx;
uniform float uDt;
uniform float uFica;
void main() {
  vec2 v = texture(uVento, vUv).xy;
  saida = texture(uFonte, vUv - uDt * v * uPorPx) * uFica;
}`;

const FS_GIRO = CAB + `
uniform sampler2D uVento;
uniform vec2 uTexel;
void main() {
  float L = texture(uVento, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVento, vUv + vec2(uTexel.x, 0.0)).y;
  float B = texture(uVento, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uVento, vUv + vec2(0.0, uTexel.y)).x;
  saida = vec4(0.5 * ((R - L) - (T - B)), 0.0, 0.0, 1.0);
}`;

// forças: confinamento de vórtice (os redemoinhos não morrem de cara), empuxo do gás e a brisa de fundo
const FS_FORCAS = CAB + RUIDO + `
uniform sampler2D uVento;
uniform sampler2D uGiro;
uniform sampler2D uGas;
uniform vec2 uTexel;
uniform vec2 uTam;
uniform float uForcaGiro;
uniform float uEmpuxo;
uniform float uBrisa;
uniform float uT;
uniform float uDt;
float corrente(vec2 p) { return ruido(p) + 0.5 * ruido(p * 2.1 + 3.7); }
void main() {
  float L = abs(texture(uGiro, vUv - vec2(uTexel.x, 0.0)).r);
  float R = abs(texture(uGiro, vUv + vec2(uTexel.x, 0.0)).r);
  float B = abs(texture(uGiro, vUv - vec2(0.0, uTexel.y)).r);
  float T = abs(texture(uGiro, vUv + vec2(0.0, uTexel.y)).r);
  float C = texture(uGiro, vUv).r;
  vec2 n = vec2(R - L, T - B);
  n /= length(n) + 1e-4;
  vec2 f = uForcaGiro * C * vec2(n.y, -n.x);
  f.y += uEmpuxo * texture(uGas, vUv).r;
  // brisa: o rotacional de um ruído lento (sem divergência); com o sossego do vento, vira uma corrente de ~uBrisa·τ
  vec2 p = vUv * uTam / 240.0 + vec2(uT * 0.05, -uT * 0.03);
  float e = 0.04;
  float dx = corrente(p + vec2(e, 0.0)) - corrente(p - vec2(e, 0.0));
  float dy = corrente(p + vec2(0.0, e)) - corrente(p - vec2(0.0, e));
  vec2 brisa = vec2(dy, -dx) / (2.0 * e);
  saida = vec4(texture(uVento, vUv).xy + (f + brisa * uBrisa) * uDt, 0.0, 1.0);
}`;

const FS_DIVERGENCIA = CAB + `
uniform sampler2D uVento;
uniform vec2 uTexel;
void main() {
  vec2 c = texture(uVento, vUv).xy;
  float L = texture(uVento, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVento, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uVento, vUv - vec2(0.0, uTexel.y)).y;
  float T = texture(uVento, vUv + vec2(0.0, uTexel.y)).y;
  if (vUv.x - uTexel.x < 0.0) L = -c.x;
  if (vUv.x + uTexel.x > 1.0) R = -c.x;
  if (vUv.y - uTexel.y < 0.0) B = -c.y;
  if (vUv.y + uTexel.y > 1.0) T = -c.y;
  saida = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const FS_PRESSAO = CAB + `
uniform sampler2D uP;
uniform sampler2D uDiv;
uniform vec2 uTexel;
void main() {
  float L = texture(uP, vUv - vec2(uTexel.x, 0.0)).r;
  float R = texture(uP, vUv + vec2(uTexel.x, 0.0)).r;
  float B = texture(uP, vUv - vec2(0.0, uTexel.y)).r;
  float T = texture(uP, vUv + vec2(0.0, uTexel.y)).r;
  saida = vec4((L + R + B + T - texture(uDiv, vUv).r) * 0.25, 0.0, 0.0, 1.0);
}`;

const FS_GRADIENTE = CAB + `
uniform sampler2D uP;
uniform sampler2D uVento;
uniform vec2 uTexel;
void main() {
  float L = texture(uP, vUv - vec2(uTexel.x, 0.0)).r;
  float R = texture(uP, vUv + vec2(uTexel.x, 0.0)).r;
  float B = texture(uP, vUv - vec2(0.0, uTexel.y)).r;
  float T = texture(uP, vUv + vec2(0.0, uTexel.y)).r;
  saida = vec4(texture(uVento, vUv).xy - 0.5 * vec2(R - L, T - B), 0.0, 1.0);
}`;

const FS_ESCALA = CAB + `
uniform sampler2D uFonte;
uniform float uK;
void main() { saida = texture(uFonte, vUv) * uK; }`;

// a tela: um ponto por célula da grade; o raio e a cor saem da névoa e do gás medidos no centro do ponto
const FS_TELA = CAB + RUIDO + `
uniform sampler2D uGas;
uniform vec2 uTam;
uniform float uDpr;
uniform float uPasso;
uniform float uT;
uniform vec3 uPonto;
uniform vec3 uCor;
void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 meio = uTam * 0.5;
  vec2 c = meio + floor((px - meio) / uPasso + 0.5) * uPasso;
  vec2 uv = c / uTam;
  float gas = texture(uGas, uv).r;
  float n = ruido(c / 230.0 + vec2(uT * 0.031, -uT * 0.019));
  n = 0.62 * n + 0.38 * ruido(c / 95.0 + vec2(-uT * 0.043, uT * 0.027) + n * 1.7);
  float nevoa = smoothstep(0.28, 0.82, n);
  float q = smoothstep(0.03, 0.8, gas);
  float r = mix(mix(0.78, 1.62, nevoa), 2.5, q);
  vec3 base = uPonto * mix(0.82, 1.32, nevoa);
  vec3 cor = mix(base, uCor, smoothstep(0.05, 0.38, gas));
  float aa = 0.7 / uDpr;
  float a = 1.0 - smoothstep(r - aa, r + aa, length(px - c));
  saida = vec4(cor * a, a);
}`;
function corCss(el: Element, nome: string, reserva: string): number[] {
  const v = getComputedStyle(el).getPropertyValue(nome).trim() || reserva;
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [0, 0, 0];
  c.fillStyle = v;
  const h = String(c.fillStyle);
  if (h.startsWith("#")) return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const m = h.match(/[\d.]+/g) || ["0", "0", "0"];
  return m.slice(0, 3).map((x) => Number(x) / 255);
}

interface Alvo {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
}
interface Duplo {
  ler: Alvo;
  escrever: Alvo;
  troca: () => void;
}
interface Programa {
  p: WebGLProgram;
  u: (nome: string) => WebGLUniformLocation | null;
}
type Uniforme = Alvo | number | number[];

/**
 * Starts the gas on one canvas; `arte` is the box it covers (it also carries the CSS dot grid the shader replaces).
 * Returns a stop function. Without WebGL2, without a fine pointer or under reduced motion it does nothing and the
 * CSS dots stay.
 */
export function campo(canvas: HTMLCanvasElement, arte: HTMLElement): () => void {
  const nada = (): void => {};
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return nada;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return nada;
  const ctx = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!ctx || !ctx.getExtension("EXT_color_buffer_float")) return nada;
  const gl: WebGL2RenderingContext = ctx;

  function shader(tipo: number, fonte: string): WebGLShader {
    const s = gl.createShader(tipo);
    if (!s) throw new Error("campo: shader");
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "campo: shader");
    return s;
  }
  let P: Record<"sopro" | "arrasta" | "giro" | "forcas" | "divergencia" | "pressao" | "gradiente" | "escala" | "tela", Programa>;
  try {
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const programa = (fonte: string): Programa => {
      const p = gl.createProgram();
      if (!p) throw new Error("campo: programa");
      gl.attachShader(p, vs);
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fonte));
      gl.bindAttribLocation(p, 0, "aPos");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "campo: link");
      const locs = new Map<string, WebGLUniformLocation | null>();
      const u = (nome: string): WebGLUniformLocation | null => {
        if (!locs.has(nome)) locs.set(nome, gl.getUniformLocation(p, nome));
        return locs.get(nome) ?? null;
      };
      return { p, u };
    };
    P = {
      sopro: programa(FS_SOPRO),
      arrasta: programa(FS_ARRASTA),
      giro: programa(FS_GIRO),
      forcas: programa(FS_FORCAS),
      divergencia: programa(FS_DIVERGENCIA),
      pressao: programa(FS_PRESSAO),
      gradiente: programa(FS_GRADIENTE),
      escala: programa(FS_ESCALA),
      tela: programa(FS_TELA),
    };
  } catch (erro) {
    console.warn("campo: sem gás", erro);
    return nada;
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  function alvo(w: number, h: number, formato: number, canais: number, filtro: number): Alvo {
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!tex || !fbo) throw new Error("campo: alvo");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, formato, w, h, 0, canais, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  }
  function duplo(w: number, h: number, formato: number, canais: number, filtro: number): Duplo {
    const d: Duplo = {
      ler: alvo(w, h, formato, canais, filtro),
      escrever: alvo(w, h, formato, canais, filtro),
      troca: () => {
        const t = d.ler;
        d.ler = d.escrever;
        d.escrever = t;
      },
    };
    return d;
  }
  const apaga = (a: Alvo): void => {
    gl.deleteTexture(a.tex);
    gl.deleteFramebuffer(a.fbo);
  };

  let W = 0;
  let H = 0;
  let dpr = 1;
  let A: { vento: Duplo; gas: Duplo; pressao: Duplo; div: Alvo; giro: Alvo } | null = null;
  const tintaPonto = corCss(arte, "--ponto", "#1f6f5f");
  const tintaCor = corCss(arte, "--destaque", "#c6ff34");

  const ehAlvo = (v: Uniforme): v is Alvo => typeof v === "object" && !Array.isArray(v);
  function desenha(prog: Programa, destino: Alvo | null, unis: Record<string, Uniforme>): void {
    gl.useProgram(prog.p);
    let unidade = 0;
    for (const [nome, v] of Object.entries(unis)) {
      const loc = prog.u(nome);
      if (loc === null) continue;
      if (ehAlvo(v)) {
        gl.activeTexture(gl.TEXTURE0 + unidade);
        gl.bindTexture(gl.TEXTURE_2D, v.tex);
        gl.uniform1i(loc, unidade++);
      } else if (typeof v === "number") gl.uniform1f(loc, v);
      else if (v.length === 2) gl.uniform2fv(loc, v);
      else if (v.length === 3) gl.uniform3fv(loc, v);
      else gl.uniform4fv(loc, v);
    }
    if (destino) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, destino.fbo);
      gl.viewport(0, 0, destino.w, destino.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let rodando = false;
  function parar(): void {
    if (rodando) gsap.ticker.remove(quadro);
    rodando = false;
    arte.classList.remove("is-gas");
  }

  function medir(): void {
    const w = arte.clientWidth;
    const h = arte.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = w;
    H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (A) {
      for (const a of [A.vento, A.gas, A.pressao]) {
        apaga(a.ler);
        apaga(a.escrever);
      }
      apaga(A.div);
      apaga(A.giro);
    }
    const vw = Math.max(8, Math.round(w / CELULA));
    const vh = Math.max(8, Math.round(h / CELULA));
    const gw = Math.max(8, Math.round(w / TEXEL_GAS));
    const gh = Math.max(8, Math.round(h / TEXEL_GAS));
    A = {
      vento: duplo(vw, vh, gl.RG16F, gl.RG, gl.LINEAR),
      gas: duplo(gw, gh, gl.R16F, gl.RED, gl.LINEAR),
      pressao: duplo(vw, vh, gl.R16F, gl.RED, gl.NEAREST),
      div: alvo(vw, vh, gl.R16F, gl.RED, gl.NEAREST),
      giro: alvo(vw, vh, gl.R16F, gl.RED, gl.NEAREST),
    };
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      parar();
      return;
    }
    arte.classList.add("is-gas");
  }

  // cursor, in px of the field, y up
  let ponto: number[] | null = null;
  let antes: number[] | null = null;
  let ultimoSopro = -10;
  const aoMover = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse" || !W) return;
    const r = arte.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    ponto = x >= -RAIO && y >= -RAIO && x <= W + RAIO && y <= H + RAIO ? [x, H - y] : null;
    if (!ponto) antes = null;
  };
  const aoSair = (): void => {
    ponto = null;
    antes = null;
  };
  addEventListener("pointermove", aoMover, { passive: true });
  document.documentElement.addEventListener("mouseleave", aoSair);

  let t = 0;
  function passo(dt: number): void {
    if (!A) return;
    const { vento, gas, pressao } = A;
    const texel = [1 / vento.ler.w, 1 / vento.ler.h];
    const porPx = [1 / W, 1 / H];

    if (ponto && antes) {
      const dx = ponto[0] - antes[0];
      const dy = ponto[1] - antes[1];
      const dist = Math.hypot(dx, dy);
      if (dist > 0.4) {
        const lim = Math.min(1, 2600 / (dist / dt));
        const vx = (dx / dt) * lim * SOPRO;
        const vy = (dy / dt) * lim * SOPRO;
        desenha(P.sopro, vento.escrever, { uAlvo: vento.ler, uTam: [W, H], uA: antes, uB: ponto, uRaio: RAIO * 2.2, uValor: [vx, vy, 0, 0], uTeto: 4000 });
        vento.troca();
        const quanto = Math.min(1, dist / RAIO) * 0.7;
        desenha(P.sopro, gas.escrever, { uAlvo: gas.ler, uTam: [W, H], uA: antes, uB: ponto, uRaio: RAIO, uValor: [quanto, 0, 0, 0], uTeto: 1.6 });
        gas.troca();
        ultimoSopro = t;
      }
    }
    if (ponto) antes = ponto.slice();

    desenha(P.giro, A.giro, { uVento: vento.ler, uTexel: texel });
    desenha(P.forcas, vento.escrever, {
      uVento: vento.ler, uGiro: A.giro, uGas: gas.ler, uTexel: texel, uTam: [W, H], uForcaGiro: GIRO,
      uEmpuxo: EMPUXO, uBrisa: BRISA / VIDA_VENTO, uT: t, uDt: dt,
    });
    vento.troca();
    desenha(P.divergencia, A.div, { uVento: vento.ler, uTexel: texel });
    desenha(P.escala, pressao.escrever, { uFonte: pressao.ler, uK: 0.75 });
    pressao.troca();
    for (let i = 0; i < ITERACOES; i++) {
      desenha(P.pressao, pressao.escrever, { uP: pressao.ler, uDiv: A.div, uTexel: texel });
      pressao.troca();
    }
    desenha(P.gradiente, vento.escrever, { uP: pressao.ler, uVento: vento.ler, uTexel: texel });
    vento.troca();
    desenha(P.arrasta, vento.escrever, { uVento: vento.ler, uFonte: vento.ler, uPorPx: porPx, uDt: dt, uFica: Math.exp(-dt / VIDA_VENTO) });
    vento.troca();
    desenha(P.arrasta, gas.escrever, { uVento: vento.ler, uFonte: gas.ler, uPorPx: porPx, uDt: dt, uFica: Math.exp(-dt / VIDA_GAS) });
    gas.troca();
  }

  let visivel = true;
  function quadro(_tempo: number, dtMs = 16): void {
    if (!A || !visivel) return;
    const dt = Math.min(1 / 30, Math.max(1 / 240, dtMs / 1000));
    t += dt;
    // no breath for 6 s: the gas is gone, only the haze moves
    if (t - ultimoSopro < 6 || ponto) passo(dt);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ZERO);
    desenha(P.tela, null, {
      uGas: A.gas.ler, uTam: [W, H], uDpr: dpr, uPasso: PASSO, uT: t,
      uPonto: tintaPonto, uCor: tintaCor,
    });
    gl.disable(gl.BLEND);
  }

  const aoPerder = (e: Event): void => {
    e.preventDefault();
    parar();
    A = null;
  };
  canvas.addEventListener("webglcontextlost", aoPerder);

  medir();
  const ro = new ResizeObserver(medir);
  ro.observe(arte);
  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
  });
  io.observe(arte);
  gsap.ticker.add(quadro);
  rodando = true;

  return () => {
    parar();
    ro.disconnect();
    io.disconnect();
    removeEventListener("pointermove", aoMover);
    document.documentElement.removeEventListener("mouseleave", aoSair);
    canvas.removeEventListener("webglcontextlost", aoPerder);
  };
}
