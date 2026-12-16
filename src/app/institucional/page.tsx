import type { Metadata } from "next";
import Image from "next/image";
import { Bot, FileText, PencilRuler, ScanSearch } from "lucide-react";

import { Abertura, Pergunta } from "@/components/institucional/Abertura";
import { Acende } from "@/components/institucional/Acende";
import { Conversa } from "@/components/institucional/Conversa";
import { Fecho } from "@/components/institucional/Fecho";
import { Integracoes } from "@/components/institucional/Integracoes";
import { Pecas } from "@/components/institucional/Pecas";
import { Quadro } from "@/components/institucional/Quadro";
import { Rolagem } from "@/components/institucional/Rolagem";
import { Topo } from "@/components/institucional/Topo";
import {
  CTA,
  CTA_HREF,
  MOVIMENTOS,
  SITUACOES,
  TEMA_DO_MARCO,
  type Movimento,
  type Passo,
} from "./conteudo";
import "./institucional.css";
import "./pecas.css";

/**
 * Institutional site, slice 1: navigation, opening, the 22h07 scene, the cause
 * and the Protocolo Catalisador. Concept "da noite pro dia" from the art
 * direction in the brain (_projetos/site-infuser/direcao-de-arte.md).
 *
 * noindex on purpose: this route is a preview of the new home and must not
 * compete with the live one until the SEO migration is decided.
 *
 * Server component: every word of the copy is in the HTML the server sends,
 * including the four example situations. The situation picker is a radio
 * group styled in CSS, so it works with JavaScript off.
 */

export const metadata: Metadata = {
  title: "IA nos processos da sua empresa, na ordem certa | Infuser",
  description:
    "A Infuser mapeia, redesenha e põe IA para trabalhar nos processos da sua empresa, numa tela só, conectada ao que você já usa. Comece pelo mapa da sua operação.",
  robots: { index: false, follow: false },
};

function Botao() {
  return (
    <a className="ins-btn" href={CTA_HREF}>
      {CTA}
    </a>
  );
}

/**
 * What the example screen shows at this step, one paragraph per situation.
 * `montada` marks it as layers for the swarm in movement 3 (the box is born out of place and an agent drags it in).
 */
function Tela({ passo, montada = false }: { passo: Passo; montada?: boolean }) {
  return (
    <div
      className="ins-tela"
      data-camada={montada ? "bloco" : undefined}
      data-ajusta={montada ? "70,34" : undefined}
    >
      {SITUACOES.map((s) => (
        <p key={s.id} data-sit={s.id} data-camada={montada ? "texto" : undefined}>
          {s.tela[passo]}
        </p>
      ))}
    </div>
  );
}

/**
 * Movement 3 as the Kairo swarm: agents build the section on screen (motion/enxame.ts). The track gives the scroll
 * runway: the section pins inside it and the agents work while the reader scrolls.
 */
function Enxame({ m }: { m: Movimento }) {
  return (
    <div className="enx-trilho" data-enxame-trilho="">
      <article className="ins-sec ins-mov enx" data-marco={m.passo} data-tema={TEMA_DO_MARCO[m.passo]} data-enxame="">
        <div className="enx__grade">
          <div className="enx__texto">
            <h3>
              <span className="ins-mov-n" data-camada="texto">
                {m.numero}. {m.nome}
              </span>
              <span className="ins-mov-t" data-camada="titulo">
                {m.titulo}
              </span>
            </h3>
            <p data-camada="texto">{m.texto}</p>
            <p className="ins-recebe" data-camada="texto">
              <strong>O que você recebe:</strong> {m.recebe}
            </p>
          </div>
          <Tela passo={m.passo} montada />
        </div>
        <div className="enx__palco" data-enxame-palco="" aria-hidden="true" />
      </article>
    </div>
  );
}

/**
 * Movement 4 as the Trami dawn: the panel rises from behind the canopy (motion/amanhecer.ts). The panel is a labelled
 * placeholder until there is a real capture of the Painel OS demo environment. Landscape: Trami library images,
 * provisional.
 */
function Amanhecer({ m }: { m: Movimento }) {
  return (
    <article className="ins-mov am" data-marco={m.passo} data-tema={TEMA_DO_MARCO[m.passo]} data-amanhecer="">
      <div className="am__camada am__fundo" data-am="fundo" aria-hidden="true">
        <div className="am__palco">
          <Image
            className="am__paisagem"
            src="/institucional/amanhecer/hero-fundo.webp"
            alt=""
            width={1672}
            height={941}
            sizes="(max-width: 760px) 1100px, 100vw"
          />
        </div>
      </div>

      <div className="am__texto" data-am="texto">
        <h3>
          <span className="ins-mov-n">
            {m.numero}. {m.nome}
          </span>
          <span className="ins-mov-t">{m.titulo}</span>
        </h3>
        <p>{m.texto}</p>
        <p className="ins-recebe">
          <strong>O que você recebe:</strong> {m.recebe}
        </p>
      </div>

      <div className="am__camada am__painel" data-am="painel">
        <div className="am__painel-sobe">
          <div className="am__janela">
            <p className="am__janela-barra">Painel OS</p>
            <div className="am__corpo">
              <Tela passo={m.passo} />
              <p className="am__marcador">
                Captura real do Painel OS, no ambiente de demonstração: a fila do processo de exemplo.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="am__camada am__copa" data-am="copa" aria-hidden="true">
        <div className="am__palco">
          <Image
            className="am__copa-img"
            src="/institucional/amanhecer/hero-copa.webp"
            alt=""
            width={1672}
            height={425}
            sizes="(max-width: 760px) 1100px, 100vw"
          />
        </div>
      </div>
    </article>
  );
}

export default function InstitucionalPage() {
  return (
    <div className="ins" data-fase="abertura" data-tema="noite" data-passo="0">
      <div className="ins-ceu" aria-hidden="true">
        <i className="ceu-noite" />
        <i className="ceu-aurora" />
        <i className="ceu-dia" />
      </div>
      <Topo cta={<Botao />} />

      <main>
        <Abertura
          prova={
            <p className="ins-prova">
              <span className="ins-definir">[DEFINIR: número]</span> empresas atendidas no Brasil e nos Estados
              Unidos · indústria, revenda de veículos, advocacia, clínica, terceiro setor e comércio online
            </p>
          }
        >
          <h1>IA trabalhando nos processos da sua empresa. Na ordem certa.</h1>
          <p className="ins-apoio">
            Primeiro a gente assiste o processo acontecer. Depois arruma. Só então a IA entra, numa tela só,
            conectada ao que a empresa já usa. Esse caminho tem nome: Protocolo Catalisador.
          </p>
          <Pergunta />
          <div className="ins-acoes">
            <Botao />
            <a className="ins-link" href="#protocolo">
              Ver como funciona ↓
            </a>
          </div>
        </Abertura>

        <section className="ins-sec ins-cena" data-marco="cena" data-tema="noite">
          <div className="fundo__arte cena__arte" data-arte="" aria-hidden="true">
            <canvas className="campo" data-campo="" />
          </div>
          <h2 className="cena__titulo">
            <span className="aj cena__hora" data-ajuste="" data-enche="0.92">
              <span className="aj__t">22h07</span>
            </span>{" "}
            <span className="cena__dia">de uma terça-feira.</span>
          </h2>
          <div className="cena__corpo">
            <Acende
              className="cena__manifesto"
              texto="Você pergunta no grupo quanto a empresa fechou hoje. Três pessoas abrem quatro sistemas e voltam com dois números diferentes. Os dois saíram da memória de alguém."
            />
            <Conversa />
          </div>
          <div className="cena__jornada">
            <p className="cena__durante">Durante o dia foi parecido.</p>
            <ul className="cena__fila">
              <li>
                <span>A dúvida da equipe</span>
                <b>veio para você.</b>
              </li>
              <li>
                <span>O pedido que chegou por WhatsApp, por e-mail e por ligação ao mesmo tempo</span>
                <b>veio para você.</b>
              </li>
              <li>
                <span>A planilha do fechamento,</span>
                <b className="is-uma">só uma pessoa sabe abrir.</b>
              </li>
            </ul>
          </div>
          <div className="cena__fim">
            <Acende className="ins-forte cena__lembra" texto="A sua empresa só sabe o que você lembra." forte />
            <p>Funciona, até alguém sair de férias. Ou sair de vez.</p>
          </div>
        </section>

        <section className="ins-sec ins-causa rasgo" data-marco="causa" data-tema="noite" data-rasgo="">
          <div className="rasgo__painel">
            <div className="rasgo__ceu" aria-hidden="true">
              <canvas className="rasgo__gl" />
            </div>
            <div className="rasgo__texto">
              <h2>Quantas ferramentas de IA a sua empresa já assinou que hoje ninguém abre?</h2>
              <p>Na primeira conversa a gente ouve muito a mesma história.</p>
              <p className="ins-forte">Existe uma ordem que funciona. A gente deu um nome a ela.</p>
            </div>
            <div className="rasgo__pilha">
              <article className="rasgo__card">
                <Bot size={20} strokeWidth={1.6} aria-hidden="true" />
                <h3>Um chatbot, um sistema novo, um assistente.</h3>
                <p>Funcionou no começo e caiu em desuso.</p>
                <p className="causa__golpe">Em cima de processo bagunçado, entrega bagunça mais rápido.</p>
              </article>
              <article className="rasgo__card">
                <FileText size={20} strokeWidth={1.6} aria-hidden="true" />
                <h3>O diagnóstico bonito.</h3>
                <p>Alguém mapeia a empresa, entrega um PDF e vai embora. Às vezes o diagnóstico até acerta.</p>
                <p className="causa__golpe">Mas ninguém ficou para construir, e muito menos para manter.</p>
              </article>
              <p className="rasgo__card rasgo__card--fim">
                Nos dois casos a culpa caiu na sua equipe, ou na IA. <strong>O problema estava na ordem.</strong>
              </p>
            </div>
            <ol className="rasgo__linha" aria-label="Os cinco movimentos">
              {MOVIMENTOS.map((m) => (
                <li key={m.passo}>
                  <span>
                    <b>{m.numero}</b> {m.nome}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="protocolo" className="ins-protocolo">
          <div className="ins-sec abas" data-marco="proto" data-tema="noite" data-abas="">
            <div className="abas__grade">
              <div className="abas__texto">
                <p className="ins-rotulo">PROTOCOLO CATALISADOR</p>
                <h2>A IA não é o primeiro passo.</h2>
                <p>
                  No Protocolo Catalisador, o nosso jeito de pôr IA num processo, ela é o terceiro movimento de cinco.
                  Os dois primeiros são olhar o processo e arrumar o processo.
                </p>
                <fieldset className="abas__escolha">
                  <legend>Veja acontecer. Escolha a situação mais parecida com a sua:</legend>
                  <div className="abas__barra">
                    {SITUACOES.map((s) => (
                      <label key={s.id} className="aba">
                        <input type="radio" name="situacao" id={`sit-${s.id}`} defaultChecked={s.id === 1} />
                        <span>{s.rotulo}</span>
                        <i className="aba__tempo" aria-hidden="true" />
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="por-sit abas__fala">
                  {SITUACOES.map((s) => (
                    <p key={s.id} data-sit={s.id}>
                      “{s.fala}”
                    </p>
                  ))}
                </div>
                <p className="ins-ficticio">Exemplo com empresa e dados fictícios.</p>
              </div>
              <div className="abas__visual">
                <div className="por-sit abas__fotos" aria-hidden="true">
                  {SITUACOES.map((s) => (
                    <Image
                      key={s.id}
                      data-sit={s.id}
                      src={`/institucional/situacoes/sit-${s.id}.webp`}
                      alt=""
                      width={540}
                      height={810}
                      sizes="(min-width: 1024px) 44vw, 92vw"
                    />
                  ))}
                </div>
                <div className="abas__cartao">
                  <p className="abas__cartao-topo">
                    <span>Hoje</span>
                    <span>É assim que o processo acontece agora.</span>
                  </p>
                  <Tela passo="hoje" />
                </div>
              </div>
            </div>
          </div>

          <div className="ins-movs">
            <div className="ins-ind-wrap">
              <ol className="ins-ind" aria-label="Os cinco movimentos">
                {MOVIMENTOS.map((m) => (
                  <li key={m.passo}>
                    <span>{m.numero}</span> {m.nome}
                  </li>
                ))}
              </ol>
            </div>

            <section className="ins-sec passos-sec" data-tema="noite" aria-label="Os dois primeiros movimentos">
              <ol className="passos">
                {MOVIMENTOS.filter((m) => m.passo === "m1" || m.passo === "m2").map((m) => (
                  <li key={m.passo} className="passo" data-marco={m.passo} data-revela="">
                    <figure className="passo__img" aria-hidden="true">
                      <Image
                        src={`/institucional/quadros/${m.passo}.webp`}
                        alt=""
                        width={960}
                        height={1200}
                        sizes="(min-width: 1024px) 42vw, 92vw"
                      />
                    </figure>
                    <div className="passo__cab">
                      <span className="passo__icone" aria-hidden="true">
                        {m.passo === "m1" ? (
                          <ScanSearch size={24} strokeWidth={1.7} />
                        ) : (
                          <PencilRuler size={24} strokeWidth={1.7} />
                        )}
                      </span>
                      <span className="passo__num">0{m.numero}</span>
                    </div>
                    <h3>
                      <span className="ins-mov-n">
                        {m.numero}. {m.nome}
                      </span>
                      <span className="ins-mov-t">{m.titulo}</span>
                    </h3>
                    <p>{m.texto}</p>
                    <p className="ins-recebe">
                      <strong>O que você recebe:</strong> {m.recebe}
                    </p>
                    <Tela passo={m.passo} />
                  </li>
                ))}
              </ol>
            </section>

            {MOVIMENTOS.filter((m) => m.passo !== "m1" && m.passo !== "m2").map((m) =>
              m.passo === "m3" ? (
                <Enxame key={m.passo} m={m} />
              ) : m.passo === "m4" ? (
                <Amanhecer key={m.passo} m={m} />
              ) : (
              <article
                key={m.passo}
                className="ins-sec ins-mov ins-mov--conecta"
                data-marco={m.passo}
                data-tema={TEMA_DO_MARCO[m.passo]}
              >
                <div className="ins-col conecta__texto">
                  <h3>
                    <span className="ins-mov-n">
                      {m.numero}. {m.nome}
                    </span>
                    <span className="ins-mov-t">{m.titulo}</span>
                  </h3>
                  <p>{m.texto}</p>
                  <p className="ins-recebe">
                    <strong>O que você recebe:</strong> {m.recebe}
                  </p>
                  <Tela passo={m.passo} />
                </div>
                <Integracoes />
              </article>
              ),
            )}

            <article className="ins-sec ins-mov ins-split" data-marco="val" data-tema="dia">
              <div className="ins-col">
                <h3>
                  <span className="ins-mov-n">Antes de valer: lado a lado</span>
                  <span className="ins-mov-t">A rotina antiga só sai quando a nova provar que funciona.</span>
                </h3>
                <p>
                  As duas rodam juntas, com os critérios combinados antes: tempo, erro e o que mais importar naquele
                  processo. A antiga continua valendo até a nova cumprir o combinado.
                </p>
                <p className="ins-recebe">
                  <strong>O que você recebe:</strong> o plano de validação, escrito antes de a rotina nova entrar. Nele
                  está o que vai ser comparado e o que precisa bater.
                </p>
                <Tela passo="val" />
              </div>
              <Quadro nome="val" />
            </article>
          </div>

        </section>

        <Fecho cta={<Botao />} />
      </main>

      <div className="ins-cta-fixo">
        <Botao />
      </div>
      <Rolagem />
      <Pecas />
    </div>
  );
}
