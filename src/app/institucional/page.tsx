import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDownRight, FolderTree, Inbox, ListChecks, PencilRuler, ScanSearch, Stamp } from "lucide-react";

import { Abertura, Pergunta } from "@/components/institucional/Abertura";
import { Botao } from "@/components/institucional/Botao";
import { Casos } from "@/components/institucional/Casos";
import { Duvidas } from "@/components/institucional/Duvidas";
import { Acende } from "@/components/institucional/Acende";
import { Conversa } from "@/components/institucional/Conversa";
import { Fecho } from "@/components/institucional/Fecho";
import { HoloCard } from "@/components/institucional/HoloCard";
import { Recebe } from "@/components/institucional/Recebe";
import { SemOrfas } from "@/components/institucional/SemOrfas";
import { Integracoes } from "@/components/institucional/Integracoes";
import { Pecas } from "@/components/institucional/Pecas";
import { PrintTelaCheia } from "@/components/institucional/PrintTelaCheia";
import { Comparador } from "@/components/institucional/Comparador";
import { Rolagem } from "@/components/institucional/Rolagem";
import { Entrada } from "@/components/institucional/Entrada";
import { EntradaDecide } from "@/components/institucional/EntradaDecide";
import { MarcaHtml } from "@/components/institucional/MarcaHtml";
import { Topo } from "@/components/institucional/Topo";
import {
  MOVIMENTOS,
  SITUACOES,
  TEMA_DO_MARCO,
  type Movimento,
  type Passo,
  USOS_DA_IA,
} from "./conteudo";
import "./institucional.css";
import "./pecas.css";

/**
 * Institutional site, slice 1: navigation, opening, the 22h07 scene, the cause
 * and the Protocolo Catalisador. Concept "da noite pro dia" from the art
 * direction in the brain (_projetos/site-infuser/direcao-de-arte.md).
 *
 * Open to search since 17/12/2026, when Yan published it at useinfuser.com/institucional. The home stays as it is
 * until the SEO migration (_projetos/site-infuser/seo.md).
 *
 * Server component: every word of the copy is in the HTML the server sends,
 * including the four example situations. The situation picker is a radio
 * group styled in CSS, so it works with JavaScript off.
 */

const TITULO = "IA nos processos da sua empresa, na ordem certa | Infuser";
const DESCRICAO =
  "A Infuser mapeia, redesenha e põe IA para trabalhar nos processos da sua empresa, numa tela só, conectada ao que você já usa. Comece pelo mapa da sua operação.";

// og.jpg is a capture of this page's own opening (sky, logo and headline) at 1200x630, under 300 KB for WhatsApp
export const metadata: Metadata = {
  metadataBase: new URL("https://useinfuser.com"),
  title: TITULO,
  description: DESCRICAO,
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    url: "/institucional",
    siteName: "Infuser",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/institucional/og.jpg",
        width: 1200,
        height: 630,
        alt: "IA trabalhando nos processos da sua empresa. Na ordem certa.",
      },
    ],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRICAO, images: ["/institucional/og.jpg"] },
};

/** the day of the 22h07 scene, as three cards (approved copy, split where the card breaks it) */
const DIA = [
  { img: "dia-duvida", o: "A dúvida da equipe", fim: "veio para você.", uma: false },
  {
    img: "dia-canais",
    o: "O pedido que chegou por WhatsApp, por e-mail e por ligação ao mesmo tempo",
    fim: "veio para você.",
    uma: false,
  },
  { img: "dia-planilha", o: "A planilha do fechamento,", fim: "só uma pessoa sabe abrir.", uma: true },
] as const;

const ICONE_DA_SITUACAO = { 1: Inbox, 2: ListChecks, 3: Stamp, 4: FolderTree } as const;

/**
 * What the example screen shows at this step, one paragraph per situation.
 * `montada` marks it as layers for the swarm in movement 3 (the box is born out of place and an agent drags it in).
 */
function Tela({ passo, montada = false, janela }: { passo: Passo; montada?: boolean; janela?: string }) {
  const linhas = SITUACOES.map((s) => (
    <p key={s.id} data-sit={s.id} data-camada={montada ? "texto" : undefined}>
      {s.tela[passo]}
    </p>
  ));
  if (!janela) {
    return (
      <div className="ins-tela" data-camada={montada ? "bloco" : undefined} data-ajusta={montada ? "70,34" : undefined}>
        {linhas}
      </div>
    );
  }
  // Framed as an app window, from the ProfitizeBuild "Relevo" component: a stage in perspective that leans under the
  // mouse (motion/inclina.ts). The bar names the movement and the situation chosen above.
  return (
    <div className="tela-palco" data-inclina="">
      <div className="tela-inclina">
        <div
          className="ins-tela ins-tela--janela"
          data-camada={montada ? "bloco" : undefined}
          data-ajusta={montada ? "70,34" : undefined}
        >
          <div className="tela__barra" data-camada={montada ? "texto" : undefined} aria-hidden="true">
            <Image className="tela__marca tela__marca--lime" src="/institucional/marca-lime.svg" alt="" width={22} height={16} />
            <Image className="tela__marca tela__marca--teal" src="/institucional/marca-teal.svg" alt="" width={22} height={16} />
            <span className="tela__nome">{janela}</span>
            <span className="tela__sit">
              {SITUACOES.map((s) => (
                <span key={s.id} data-sit={s.id}>
                  {s.rotulo}
                </span>
              ))}
            </span>
          </div>
          <div className="tela__corpo">{linhas}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Movement 5 steps, from the Colina "como funciona" section (Profitize): a glass step control whose pill slides, and
 * the line under it changes with the step. The steps are the four example situations; each line says how that process
 * plugs into the systems, and the card below lights only the systems it uses. They turn by themselves
 * (motion/integracoes.ts) until someone picks one. Every line is in the server HTML; without script the first shows.
 */
function PassosIntegra() {
  return (
    <div className="giro">
      <div className="giro__controle" role="group" aria-label="Situação do exemplo">
        <span className="giro__pilula" aria-hidden="true">
          <i />
        </span>
        {SITUACOES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="giro__botao"
            data-passo={s.id}
            aria-pressed={i === 0}
            aria-controls={`passo-integra-${s.id}`}
          >
            {s.rotulo}
          </button>
        ))}
      </div>
      <div className="giro__frases">
        {SITUACOES.map((s, i) => (
          <p key={s.id} id={`passo-integra-${s.id}`} className="giro__frase" data-frase={s.id} aria-hidden={i !== 0}>
            {s.tela.m5}
          </p>
        ))}
      </div>
    </div>
  );
}

// where each card is born before an agent drags it into place (motion/enxame.ts)
const AJUSTE_DO_USO = { automacao: "64,-28", agente: "-72,30", assistente: "56,40" } as const;

/**
 * Movement 3: the three ways the AI enters a process, one card each, with an illustration generated in Codex. The
 * swarm builds them (each card is a block an agent drags into place, then its sentence is written); once built, the
 * card tilts under the pointer (HoloCard, from the Profitize library).
 */
function UsosDaIA() {
  return (
    <ul className="usos" aria-label="Três jeitos de a IA entrar no processo">
      {USOS_DA_IA.map((u) => (
        <li key={u.id} className={`uso uso--${u.id}`} data-camada="bloco" data-ajusta={AJUSTE_DO_USO[u.id]}>
          <HoloCard className="uso__holo" cardClassName="uso__cartao" label={u.nome}>
            <span className="uso__foto" aria-hidden="true">
              <Image src={`/institucional/usos/uso-${u.id}.webp`} alt="" width={1200} height={675} sizes="(min-width: 1024px) 300px, 92vw" />
            </span>
            <div className="uso__corpo">
              <p className="uso__topo" data-camada="texto">
                <strong>{u.nome}</strong>
                <span className="uso__verbo">{u.verbo}</span>
              </p>
              <p className="uso__texto" data-camada="texto">
                {u.texto}
              </p>
            </div>
          </HoloCard>
        </li>
      ))}
    </ul>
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
            <Recebe tom="escuro" data-camada="texto">{m.recebe}</Recebe>
          </div>
          <UsosDaIA />
        </div>
        <div className="enx__agentes" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Image
              key={n}
              className={`enx__ag enx__ag--${n}`}
              src={`/institucional/agentes/agente-${n}.webp`}
              alt=""
              width={360}
              height={360}
              sizes="(min-width: 1024px) 140px, 64px"
            />
          ))}
        </div>
        <div className="enx__palco" data-enxame-palco="" aria-hidden="true" />
      </article>
    </div>
  );
}

/**
 * Movement 4 as the Trami dawn: the panel rises from behind the canopy (motion/amanhecer.ts). The panel shows a real
 * capture of the Painel OS home, taken in the local demo environment with the fictitious company (no client data).
 * Landscape: Trami library images, provisional.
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
        <Recebe tom="escuro">{m.recebe}</Recebe>
      </div>

      <div className="am__camada am__painel" data-am="painel">
        <div className="am__painel-sobe">
          <PrintTelaCheia
            src="/institucional/painel-os-inicio.webp"
            alt="Página inicial do Painel OS de uma empresa fictícia: o que espera aprovação, os indicadores da operação, as execuções dos últimos sete dias e a atividade recente"
            width={2554}
            height={1225}
          />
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

// Without JavaScript the radios pick the situation through :has(), as the page did before round 39. With it, Pecas.tsx
// mirrors the checked radio into data-situacao and the stylesheets read that instead: a :has() on .ins, an ancestor of
// the swarm in movement 3, made every DOM change of its build re-check the whole page. Inside <noscript> this style is
// plain text when scripts run, so it costs nothing then.
const SITUACAO_SEM_JS = ((): string => {
  const regra = (alvo: string, sai: string, entra: string): string =>
    [2, 3, 4].map((n) => `.ins:has(#sit-${n}:checked) ${alvo} [data-sit="1"]`).join(",") +
    `{${sai}}` +
    [2, 3, 4].map((n) => `.ins:has(#sit-${n}:checked) ${alvo} [data-sit="${n}"]`).join(",") +
    `{${entra}}`;
  return (
    regra(".ins-tela", "display:none", "display:block") +
    regra(".abas__fotos", "opacity:0;transform:scale(1.04)", "opacity:1;transform:none") +
    regra(".ins-tela--janela .tela__sit", "display:none", "display:inline-block")
  );
})();

export default function InstitucionalPage() {
  return (
    <div className="ins" data-fase="abertura" data-tema="noite" data-passo="0" data-situacao="1">
      <MarcaHtml />
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: SITUACAO_SEM_JS }} />
      </noscript>
      <SemOrfas />
      <div className="ins-ceu" aria-hidden="true">
        <i className="ceu-noite" />
        <i className="ceu-aurora" />
        <i className="ceu-dia" />
      </div>
      <Entrada />
      <EntradaDecide />
      <Topo cta={<Botao />} />

      <main>
        <Abertura>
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
            <h3 className="cena__durante">Durante o dia foi parecido.</h3>
            <ul className="cena__fila">
              {DIA.map((d) => (
                <li key={d.img} className={d.uma ? "is-uma" : undefined}>
                  <span className="fila__img" aria-hidden="true">
                    <Image src={`/institucional/cartoes/${d.img}.webp`} alt="" width={720} height={480} sizes="(min-width: 1024px) 30vw, 92vw" />
                  </span>
                  <span className="fila__o">{d.o}</span>
                  <b className="fila__fim">
                    <ArrowDownRight size={20} strokeWidth={2} aria-hidden="true" />
                    {d.fim}
                  </b>
                </li>
              ))}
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
                <span className="rasgo__img" aria-hidden="true">
                  <Image src="/institucional/cartoes/causa-chatbot.webp" alt="" width={720} height={480} sizes="160px" />
                </span>
                <div>
                  <h3>Um chatbot, um sistema novo, um assistente.</h3>
                  <p>Funcionou no começo e caiu em desuso.</p>
                  <p className="causa__golpe">Em cima de processo bagunçado, entrega bagunça mais rápido.</p>
                </div>
              </article>
              <article className="rasgo__card">
                <span className="rasgo__img" aria-hidden="true">
                  <Image src="/institucional/cartoes/causa-diagnostico.webp" alt="" width={720} height={480} sizes="160px" />
                </span>
                <div>
                  <h3>O diagnóstico bonito.</h3>
                  <p>Alguém mapeia a empresa, entrega um PDF e vai embora. Às vezes o diagnóstico até acerta.</p>
                  <p className="causa__golpe">Mas ninguém ficou para construir, e muito menos para manter.</p>
                </div>
              </article>
              <div className="rasgo__card rasgo__card--fim">
                <span className="rasgo__img" aria-hidden="true">
                  <Image src="/institucional/cartoes/causa-ordem.webp" alt="" width={720} height={480} sizes="160px" />
                </span>
                <p>
                  Nos dois casos a culpa caiu na sua equipe, ou na IA. <strong>O problema estava na ordem.</strong>
                </p>
              </div>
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
          <div className="ins-sec proto" data-marco="proto" data-tema="noite">
            <header className="proto__cab">
              <p className="proto__nome">
                Protocolo <span>Catalisador</span>
              </p>
              <h2>A IA não é o primeiro passo.</h2>
              <p className="proto__intro">
                No Protocolo Catalisador, o nosso jeito de pôr IA num processo, ela é o terceiro movimento de cinco. Os
                dois primeiros são olhar o processo e arrumar o processo.
              </p>
              <ol className="proto__trilha" aria-label="Os cinco movimentos">
                {MOVIMENTOS.map((m) => (
                  <li key={m.passo} className={m.passo === "m3" ? "is-ia" : undefined}>
                    <b>{m.numero}</b>
                    <span>{m.nome}</span>
                  </li>
                ))}
              </ol>
            </header>
            <div className="abas" data-abas="">
              <div className="abas__grade">
                <fieldset className="abas__escolha">
                  <legend>
                    <strong>Veja acontecer.</strong>{" "}
                    <span>Escolha a situação mais parecida com a sua. Ela vira o exemplo dos cinco movimentos logo abaixo.</span>
                  </legend>
                  <div className="abas__opcoes">
                    {SITUACOES.map((s) => {
                      const Icone = ICONE_DA_SITUACAO[s.id];
                      return (
                        <label key={s.id} className="aba">
                          <input type="radio" name="situacao" id={`sit-${s.id}`} value={s.id} defaultChecked={s.id === 1} />
                          <span className="aba__cab">
                            <span className="aba__icone" aria-hidden="true">
                              <Icone size={18} strokeWidth={1.8} />
                            </span>
                            <span className="aba__rotulo">{s.rotulo}</span>
                          </span>
                          <span className="aba__fala">“{s.fala}”</span>
                          <i className="aba__tempo" aria-hidden="true" />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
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
                        sizes="(min-width: 1024px) 40vw, 92vw"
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
          </div>

          <div className="ins-movs">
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
                    <Recebe tom="claro">{m.recebe}</Recebe>
                    <Tela passo={m.passo} janela={m.nome} />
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
                data-passos-integra=""
              >
                <div className="conecta__topo">
                  <div className="ins-col conecta__texto">
                    <h3>
                      <span className="ins-mov-n">
                        {m.numero}. {m.nome}
                      </span>
                      <span className="ins-mov-t">{m.titulo}</span>
                    </h3>
                    <p>{m.texto}</p>
                    <Recebe tom="claro">{m.recebe}</Recebe>
                  </div>
                  <PassosIntegra />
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
                <Recebe tom="claro">
                  o plano de validação, escrito antes de a rotina nova entrar. Nele
                  está o que vai ser comparado e o que precisa bater.
                </Recebe>
                <Tela passo="val" />
              </div>
              <Comparador />
            </article>
          </div>

        </section>

        <Casos />
        <Duvidas />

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
