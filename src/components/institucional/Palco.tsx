import type { CSSProperties } from "react";

import { PALAVRAS, TEMA_DO_MARCO, type Marco } from "@/app/institucional/conteudo";

/**
 * The stage: the words of the operation, drawn as page text.
 *
 * Every state lives in CSS (`.ins-palco[data-estado=...]`); this component only
 * renders the words with their positions as custom properties. The desktop
 * stage is one fixed instance whose `data-estado` the scroll observer updates.
 * On small screens nothing is fixed: each section carries its own static
 * instance, already in the state of that moment.
 */

const pontos = (lista: readonly (readonly [number, number])[]): string =>
  lista.map(([x, y]) => `${x},${y}`).join(" ");

const FIO_COMPLETO = pontos(PALAVRAS.filter((p) => p.f).map((p) => p.f!));
const FIO_REDESENHADO = pontos(PALAVRAS.filter((p) => p.f && !p.corta).map((p) => p.f!));

function classes(p: (typeof PALAVRAS)[number]): string {
  return [
    "w",
    p.tipo === "p" ? "w-p" : "w-n",
    p.corta && "is-corta",
    p.ia && `is-${p.ia}`,
    p.quente && "is-quente",
    p.extra && "is-extra",
    p.l && "is-lista",
  ]
    .filter(Boolean)
    .join(" ");
}

function posicao(p: (typeof PALAVRAS)[number], i: number): CSSProperties {
  const [sx, sy] = p.s;
  const [fx, fy] = p.f ?? p.s;
  const [lx, ly] = p.l ?? p.s;
  return {
    "--sx": sx,
    "--sy": sy,
    "--fx": fx,
    "--fy": fy,
    "--lx": lx,
    "--ly": ly,
    "--atraso": `${-((i * 7) % 11)}s`,
  } as CSSProperties;
}

interface PalcoProps {
  estado: Marco;
  /** fixed = desktop stage driven by scroll; inline = static, small screens */
  variante: "fixo" | "inline";
}

export function Palco({ estado, variante }: PalcoProps) {
  return (
    <div
      className={`ins-palco ins-palco--${variante}`}
      data-estado={estado}
      data-tema={TEMA_DO_MARCO[estado]}
      aria-hidden="true"
    >
      <svg className="palco-fio" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline className="fio-a" points={FIO_COMPLETO} />
        <polyline className="fio-b" points={FIO_REDESENHADO} />
      </svg>

      {PALAVRAS.map((p, i) => (
        <span key={p.texto} className={classes(p)} style={posicao(p, i)}>
          <em>
            <i>{p.texto}</i>
          </em>
          {p.l && <b className="w-ok">bateu</b>}
        </span>
      ))}

      {/* Placeholder: the Painel OS screen only enters as a real capture of the
          demo environment. Until it exists, this frame says so. */}
      <div className="palco-painel">
        <strong>Marcador de lugar</strong>
        <span>Captura real do Painel OS, no ambiente de demonstração: a fila do processo de exemplo.</span>
      </div>

      <Integracoes />
    </div>
  );
}

/* Integrations, adapted from the Trami "integracoes" section (Profitize):
   a hub wired to the systems around it, with a light running along each wire,
   alternating in and out, and a check on the system that received data.
   Same mechanic, v2 colours, portrait layout, native SMIL instead of a rAF loop. */

const SISTEMAS = [
  { nome: "Sistema de gestão", x: 40, y: 60, fio: "M150 124 C150 200, 250 200, 250 275" },
  { nome: "Planilha", x: 340, y: 60, fio: "M450 124 C450 200, 350 200, 350 275" },
  { nome: "E-mail", x: 40, y: 576, fio: "M150 576 C150 500, 250 500, 250 425" },
  { nome: "WhatsApp", x: 340, y: 576, fio: "M450 576 C450 500, 350 500, 350 425" },
] as const;

/** Playback order and direction: in = system to hub, out = hub to system. */
const SEQUENCIA = [
  { sistema: 0, sentido: "in" },
  { sistema: 3, sentido: "out" },
  { sistema: 1, sentido: "in" },
  { sistema: 2, sentido: "out" },
] as const;

const CICLO = "8s";
const f = (n: number) => n.toFixed(2);

function Integracoes() {
  return (
    <svg className="palco-integra" viewBox="0 0 600 700" role="presentation">
      {SISTEMAS.map((s) => (
        <path key={s.nome} className="integra-fio" d={s.fio} />
      ))}

      <rect className="integra-hub" x="180" y="275" width="240" height="150" rx="18" />
      <text className="integra-hub-t" x="300" y="338" textAnchor="middle">
        Painel OS
      </text>
      <text className="integra-hub-s" x="300" y="370" textAnchor="middle">
        captura real entra aqui
      </text>

      {SISTEMAS.map((s) => (
        <g key={s.nome}>
          <rect className="integra-tile" x={s.x} y={s.y} width="220" height="64" rx="14" />
          <text className="integra-tile-t" x={s.x + 110} y={s.y + 40} textAnchor="middle">
            {s.nome}
          </text>
        </g>
      ))}

      {SEQUENCIA.map((passo, k) => {
        const s = SISTEMAS[passo.sistema];
        const a = k * 0.25 + 0.02;
        const b = a + 0.15;
        const ida = passo.sentido === "in" ? "0;0;1;1" : "1;1;0;0";
        return (
          <g key={k} className="integra-luz">
            <circle r="8">
              <animateMotion
                dur={CICLO}
                repeatCount="indefinite"
                calcMode="linear"
                path={s.fio}
                keyPoints={ida}
                keyTimes={`0;${f(a)};${f(b)};1`}
              />
              <animate
                attributeName="opacity"
                dur={CICLO}
                repeatCount="indefinite"
                values="0;0;1;1;0;0"
                keyTimes={`0;${f(a)};${f(a + 0.01)};${f(b)};${f(b + 0.01)};1`}
              />
            </circle>
            {passo.sentido === "out" && (
              <g transform={`translate(${s.x + 204} ${s.y + 16})`} opacity="0">
                <circle className="integra-ok" r="13" />
                <polyline className="integra-ok-v" points="-6,0 -2,5 6,-5" />
                <animate
                  attributeName="opacity"
                  dur={CICLO}
                  repeatCount="indefinite"
                  values="0;0;1;1;0"
                  keyTimes={`0;${f(b)};${f(b + 0.02)};${f(Math.min(b + 0.2, 0.99))};1`}
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
