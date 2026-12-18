"use client";

/**
 * O que o lead vê ao terminar, por faixa.
 *
 * 🔴 Regra que governa todos os textos daqui (FR-017 e princípio IV): em
 * NENHUMA faixa o lead lê que foi desqualificado, reprovado ou que não atende
 * critérios. Quem não tem encaixe recebe um caminho honesto, não um carimbo.
 *
 * Os textos são contrato, não copy livre: contracts/score.md.
 */

import { useEffect, useState } from "react";

import type { Faixa, OfertaAlternativa } from "@/lib/diagnostico/tipos";
import { CalAgenda } from "./CalAgenda";

const LINK_PREDIO = "https://useinfuser.com/legiao";

// URLs que o GTM usa como conversão do pixel (pedido do Iago, 09/10/2026). A
// query string vai junto porque é nela que chega o rastreio de origem (?sck=).
// Só o caminho gratuito usa: o pago divide o evento do Cal.com, e o pixel não
// pode aprender com quem está fora do ICP.
const URL_QUALIFICADO = "/diagnostico/qualificado";
const URL_AGENDADO = "/diagnostico/obrigado";

// De módulo, não inline: referência estável para o listener do Cal.com.
function irParaObrigado() {
  window.location.assign(URL_AGENDADO + window.location.search);
}

interface DesfechoProps {
  readonly faixa: Faixa;
  readonly nome: string;
  readonly processo: string;
  readonly email: string;
  /**
   * Qual alternativa mostrar a quem não é qualificado. Decidida no servidor a
   * partir do motivo do corte. Ausente equivale a `call_paga`, que é o que
   * toda faixa não qualificada recebia antes de os gates existirem.
   */
  readonly oferta?: OfertaAlternativa;
  /** URL do evento do Cal.com. Ausente cai no caminho alternativo, nunca em erro cru. */
  readonly urlCal?: string;
  /** Destino do Mapa de IA. Enquanto não existir página, cai no contato. */
  readonly urlMapa?: string;
}

function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

/**
 * De `https://cal.com/infuser/diagnostico` para `infuser/diagnostico`.
 *
 * A variável de ambiente guarda a URL pública, que é o que se manda para uma
 * pessoa. O embed quer só o caminho. Converter aqui evita ter duas variáveis
 * dizendo a mesma coisa em formatos diferentes, que é onde uma delas envelhece.
 */
export function caminhoDoCal(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (!hostname.endsWith("cal.com")) return null;
    const caminho = pathname.replace(/^\/+|\/+$/g, "");
    return caminho.length > 0 ? caminho : null;
  } catch {
    return null;
  }
}

/**
 * O convite da call gratuita, a de quem passou nos gates.
 *
 * Até 18/12 ele era idêntico para quem pagava e para quem não pagava. Desde
 * então quem paga recebe outra entrega (`ConviteDoMapeamento`), mas a regra de
 * 17/08 abaixo continua valendo para os dois: nenhuma tela desqualifica e cobra
 * ao mesmo tempo.
 *
 * 🔴 Decisão do Yan, 17/08: a call é o PRODUTO, e o Mapa é o bônus que ela
 * entrega. Antes, quem não passava no corte lia "a call gratuita não é o melhor
 * caminho agora" e logo abaixo era cobrado R$ 197 pela mesma hora. Desqualificar
 * e cobrar na mesma tela derruba a venda: ninguém paga por aquilo que acabaram
 * de dizer que não serve para ele.
 *
 * Por isso a promessa é uma só, e a ÚNICA diferença entre as faixas é o bloco de
 * ação embaixo: calendário direto, ou pagamento antes do calendário.
 *
 * Sobre a copy: o que sustenta o preço é a lista do que vem no documento, não
 * adjetivo. Em nenhum lugar está escrito que o Mapa "vale mais que isso" ou que
 * a call "não é reunião comercial" — os dois são conclusões que o lead monta
 * sozinho a partir de fatos verificáveis, e conclusão própria não gera reatância.
 * O fato que mais trabalha é o de que o documento é PROIBIDO de citar ferramenta
 * nossa, prazo ou valor: isso não é promessa de vendedor, é regra do validador
 * (`mapa-schema.ts`), e é o que responde sozinho a objeção "isso é orçamento
 * disfarçado".
 */
function ConviteDaCall({ processo }: { readonly processo: string }) {
  const oProcesso = processo || "o processo que você descreveu";

  return (
    <>
      <p>
        Uma hora, por vídeo. A gente percorre <strong>{oProcesso}</strong> do começo ao fim: quem
        faz cada passo, onde ele trava hoje, e onde IA e automação encaixam de verdade.
      </p>
      <p>No fim da call você recebe o Mapa da sua operação, por escrito.</p>

      <div className="dg-oferta">
        <div className="dg-oferta-nome">O que vem no Mapa</div>
        <ul className="dg-inclui">
          <li>
            Seu processo desenhado etapa por etapa, com responsável, ferramenta e volume de cada
            uma
          </li>
          <li>Onde ele trava, e o trecho da nossa conversa que sustenta cada ponto</li>
          <li>Onde a IA encaixa, e o que muda na prática em cada encaixe</li>
          <li>O que não dá para automatizar aí dentro</li>
          <li>O que a gente não conseguiu cobrir em uma hora, dito com todas as letras</li>
          <li>O próximo passo, destrinchado em passos</li>
        </ul>
        <p>
          O documento separa o que <strong>você disse</strong> do que{" "}
          <strong>a gente concluiu</strong>, então você lê sabendo o que é o seu relato e o que é
          leitura nossa. Por regra, ele não cita ferramenta nossa, prazo nem valor de projeto: o
          que ele descreve é a sua operação.
        </p>
        <p>Ele é seu. Se a gente não trabalhar junto, ele continua valendo.</p>
      </div>
    </>
  );
}

/**
 * O Prédio dos Agentes, a oferta de entrada desde 14/12 (decisão do método
 * Maxxima). Substituiu o Kit Segundo Cérebro, que ficou em stand-by.
 *
 * 🔴 Cada fato daqui foi copiado de `public/legiao.html`, a página que recebe o
 * clique: R$ 67 uma vez, 80 especialistas em 7 andares, Claude ou Codex, guia de
 * ativação, 7 dias de garantia. Mudou lá, muda aqui. Já houve preço divergente
 * entre esta caixa e a página do Kit em produção. E nada de "trabalham 24h":
 * a página não promete isso e o produto não faz isso.
 *
 * O que sustenta a oferta é a lista do que vem dentro, nunca adjetivo.
 */
function OfertaPredio({ abertura }: { readonly abertura: React.ReactNode }) {
  return (
    <div className="dg-oferta">
      <div className="dg-oferta-nome">Prédio dos Agentes</div>
      {abertura}
      <ul className="dg-inclui">
        <li>80 especialistas de marketing e vendas, organizados em 7 andares</li>
        <li>Copy, tráfego, vendas e oferta, cada um com o método de uma referência da área</li>
        <li>Funciona no Claude e no Codex que você já usa</li>
        <li>Guia de ativação passo a passo, sem programar</li>
        <li>Atualizações sem pagar de novo</li>
      </ul>
      <p>
        São <strong>R$ 67, pagos uma vez</strong>, com 7 dias de garantia. A assinatura da IA que
        você já usa continua à parte.
      </p>
      <a className="dg-cta" href={LINK_PREDIO} target="_blank" rel="noopener noreferrer">
        Conhecer o Prédio dos Agentes
      </a>
    </div>
  );
}

/**
 * O mapeamento pago (decisão do Yan, 18/12). Não é mais "a mesma call, paga":
 * é uma hora com quem executa o processo mostrando um caso real na tela, e a
 * entrega é o fluxo de hoje e o fluxo proposto (Protocolo Catalisador). Quem
 * quiser seguir depois vai para as calls de proposta.
 */
function ConviteDoMapeamento({ processo }: { readonly processo: string }) {
  const oProcesso = processo || "o processo que você escolheu";

  return (
    <>
      <p>
        Uma hora, por vídeo. Quem faz <strong>{oProcesso}</strong> no dia a dia mostra um caso real
        na tela, e a gente desenha cada passo junto com vocês.
      </p>

      <div className="dg-oferta">
        <div className="dg-oferta-nome">O que você recebe depois</div>
        <ul className="dg-inclui">
          <li>O fluxo de hoje, etapa por etapa, com quem faz, em qual ferramenta e quanto tempo leva</li>
          <li>Onde ele trava, e o que isso custa em retrabalho e prazo</li>
          <li>O fluxo proposto: como o mesmo processo fica com IA e automação</li>
          <li>O que não vale automatizar aí dentro, dito com todas as letras</li>
          <li>Por onde começar, destrinchado em passos</li>
        </ul>
        <p>
          O material é seu. Se fizer sentido seguir, a gente marca a conversa da proposta; se não
          fizer, você implementa com quem quiser.
        </p>
      </div>
    </>
  );
}

export function Desfecho({ faixa, nome, processo, email, oferta, urlCal, urlMapa }: DesfechoProps) {
  const [calFalhou, setCalFalhou] = useState(false);
  const eu = primeiroNome(nome);

  // Troca a URL sem recarregar: a agenda continua na tela e o GTM vê a troca
  // como "Alteração no histórico". Refresh aqui volta para /diagnostico
  // (redirect em next.config.ts), nunca 404.
  useEffect(() => {
    if (faixa === "qualificado" && window.location.pathname !== URL_QUALIFICADO) {
      window.history.replaceState(null, "", URL_QUALIFICADO + window.location.search);
    }
  }, [faixa]);

  if (faixa === "qualificado") {
    // O embed oficial quer `usuario/evento`, não a URL inteira. Nome e e-mail
    // vão pela config do componente, não na query string.
    const embed = urlCal ? caminhoDoCal(urlCal) : null;

    return (
      <div className="dg-desfecho">
        <h2 className="dg-h1">
          Então vamos marcar, <em>{eu}</em>.
        </h2>

        <ConviteDaCall processo={processo} />

        {embed && !calFalhou ? (
          <div className="dg-cal">
            <CalAgenda
              link={embed}
              nome={nome}
              email={email}
              aoFalhar={() => setCalFalhou(true)}
              aoAgendar={irParaObrigado}
            />
          </div>
        ) : (
          // FR-021: indisponibilidade do provedor nunca vira erro cru na cara do
          // lead qualificado, que é o ativo mais caro do funil.
          <div className="dg-oferta">
            <div className="dg-oferta-nome">A gente te chama para marcar</div>
            <p>
              O calendário não abriu agora, mas seu cadastro está salvo. Alguém do time entra em
              contato no WhatsApp que você deixou para combinar o horário.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (faixa === "nao_icp_pessoal") {
    return (
      <div className="dg-desfecho">
        <h2 className="dg-h1">
          Boa, <em>{eu}</em>.
        </h2>
        <p>
          Pelo que você contou, o que você quer é usar IA no seu próprio dia a dia, e a call de
          diagnóstico é feita para processo de empresa.
        </p>
        <OfertaPredio
          abertura={
            <p>
              O caminho mais curto é colocar especialistas prontos dentro da IA que você já usa, e
              pedir a eles o trabalho.
            </p>
          }
        />
      </div>
    );
  }

  // Empresa que não vai para call nenhuma: não tem a hora que a call custa, ou
  // investe até R$ 500 por mês. Vender uma hora, cobrando por ela, seria
  // devolver o obstáculo com preço. O honesto é o produto que ele usa sozinho.
  //
  // Continua valendo o FR-017: em nenhuma linha aqui ele lê veredito sobre o
  // próprio encaixe. O que ele lê é a própria resposta dele, devolvida.
  if (oferta === "predio") {
    return (
      <div className="dg-desfecho">
        <h2 className="dg-h1">
          Anotado, <em>{eu}</em>.
        </h2>
        <OfertaPredio
          abertura={
            <p>
              Um projeto sob medida pede reunião e investimento todo mês, e pelo que você contou
              isso não cabe agora. Dá para começar pelo lado que você ativa sozinho, no seu tempo:
              especialistas prontos dentro da IA que você já usa.
            </p>
          }
        />
      </div>
    );
  }

  // `nao_icp_empresa` com oferta de call paga: o mapeamento do processo.
  return (
    <div className="dg-desfecho">
      <h2 className="dg-h1">
        Vamos mapear esse processo, <em>{eu}</em>.
      </h2>

      <ConviteDoMapeamento processo={processo} />

      {/* 🔴 O PREÇO só existe junto com o caminho de compra. Card que anuncia
          R$ 197 sem botão é pior que card nenhum: o lead decide comprar e bate
          numa parede. Foi o estado real do funil entre 16 e 17/08. */}
      {urlMapa ? (
        <div className="dg-oferta dg-oferta-fechamento">
          <div className="dg-oferta-nome">
            O mapeamento custa <strong>R$ 197</strong>
          </div>
          <p>Você escolhe o horário logo depois do pagamento.</p>
          <a className="dg-cta" href={urlMapa} target="_blank" rel="noopener noreferrer">
            Agendar o mapeamento
          </a>
        </div>
      ) : (
        <div className="dg-oferta dg-oferta-fechamento">
          <div className="dg-oferta-nome">A gente te chama para marcar</div>
          <p>
            O caminho de pagamento não abriu agora, mas seu cadastro está salvo. Alguém do time
            entra em contato no WhatsApp que você deixou.
          </p>
        </div>
      )}
    </div>
  );
}
