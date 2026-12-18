import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Desfecho } from "@/components/diagnostico/Desfecho";

/**
 * O que cada faixa REALMENTE lê no fim do formulário.
 *
 * Os outros guards de copy leem o arquivo-fonte, e arquivo-fonte não distingue
 * o texto que o qualificado recebe do texto que o pagante recebe: os dois
 * moram no mesmo `.tsx`. Só montando dá para provar que a promessa é a mesma.
 *
 * A regra que isto protege (decisão do Yan, 17/08): nenhuma tela desqualifica e
 * cobra ao mesmo tempo. Desde 18/12 a call paga é o MAPEAMENTO do processo, com
 * entrega própria (fluxo atual e fluxo proposto), e quem não cabe em call
 * nenhuma recebe o Prédio dos Agentes.
 */

const LINK_STRIPE = "https://buy.stripe.com/exemplo";

/** O markup sem tags, que é o que o lead lê de fato. */
function textoDe(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function markup(
  faixa: "qualificado" | "nao_icp_empresa" | "revisao" | "nao_icp_pessoal",
  oferta?: "call_paga" | "predio",
) {
  return renderToStaticMarkup(
    <Desfecho
      faixa={faixa}
      nome="Yan Galasso"
      processo="a cobrança de inadimplentes"
      email="lead@exemplo.com"
      oferta={oferta}
      urlCal="https://cal.com/infuser/diagnostico"
      urlMapa={LINK_STRIPE}
    />,
  );
}

function renderizar(
  faixa: "qualificado" | "nao_icp_empresa" | "revisao" | "nao_icp_pessoal",
  oferta?: "call_paga" | "predio",
) {
  return textoDe(markup(faixa, oferta));
}

const QUALIFICADO = renderizar("qualificado");
const PAGANTE = renderizar("nao_icp_empresa");
const REVISAO = renderizar("revisao");
/** Empresa sem tempo ou com até R$ 500 por mês: recebe o Prédio, nunca a call paga. */
const SEM_CALL = renderizar("nao_icp_empresa", "predio");
const PESSOAL = renderizar("nao_icp_pessoal");

const VEREDITO = /não é o melhor caminho|não vai te servir|não se encaixa|não é para você/i;

describe("nenhuma saida da veredito ao lead", () => {
  it.each([
    ["qualificado", QUALIFICADO],
    ["pagante", PAGANTE],
    ["sem call", SEM_CALL],
    ["pessoal", PESSOAL],
  ])("%s", (_nome, texto) => {
    expect(texto).not.toMatch(VEREDITO);
  });
});

describe("call gratuita", () => {
  it("convida para marcar e nao ve preco", () => {
    expect(QUALIFICADO).toContain("Então vamos marcar");
    expect(QUALIFICADO).not.toContain("R$");
  });

  it("descreve o Mapa que a call entrega", () => {
    for (const item of ["etapa por etapa", "Onde a IA encaixa", "não dá para automatizar"]) {
      expect(QUALIFICADO).toContain(item);
    }
  });
});

describe("mapeamento pago (18/12)", () => {
  it("promete o fluxo de hoje e o fluxo proposto", () => {
    expect(PAGANTE).toContain("Vamos mapear esse processo");
    expect(PAGANTE).toContain("O fluxo de hoje");
    expect(PAGANTE).toContain("O fluxo proposto");
  });

  it("pede quem faz o processo mostrando um caso real", () => {
    expect(PAGANTE).toMatch(/caso real na tela/i);
  });

  it("mostra o preco junto do botao de agendar", () => {
    expect(PAGANTE).toContain("R$ 197");
    expect(PAGANTE).toContain("Agendar o mapeamento");
  });

  it("revisao cai no mesmo destino", () => {
    expect(REVISAO).toBe(PAGANTE);
  });

  it("sem a oferta explicita, a faixa cai no mapeamento", () => {
    // Resposta de API sem o campo não pode mudar de destino sozinha.
    expect(renderizar("nao_icp_empresa", "call_paga")).toBe(PAGANTE);
  });

  it("preco e botao andam juntos", () => {
    const semLink = textoDe(
      renderToStaticMarkup(
        <Desfecho
          faixa="nao_icp_empresa"
          nome="Yan"
          processo="a cobrança"
          email="lead@exemplo.com"
          urlMapa={undefined}
        />,
      ),
    );
    expect(semLink).not.toContain("R$ 197");
    expect(semLink).toContain("entra em contato");
  });

  it("diz que o material fica com o lead de qualquer forma", () => {
    expect(PAGANTE).toMatch(/o material é seu/i);
  });

  it("nao afirma valor nem fabrica urgencia", () => {
    for (const adjetivo of ["barato", "vale mais", "por apenas", "imperdível", "oportunidade única"]) {
      expect(PAGANTE.toLowerCase()).not.toContain(adjetivo);
    }
    for (const gatilho of ["últimas", "restam", "só hoje", "vagas", "corre", "agora ou"]) {
      expect(PAGANTE.toLowerCase()).not.toMatch(new RegExp(`\\b${gatilho}\\b`));
    }
  });
});

describe("Predio dos Agentes, para quem nao cabe em call", () => {
  it.each([PESSOAL, SEM_CALL])("nao ve preco de call nem botao de agendar", (texto) => {
    expect(texto).not.toContain("R$ 197");
    expect(texto).not.toMatch(/Agendar/);
  });

  it("o botao leva a pagina de vendas do Predio", () => {
    expect(markup("nao_icp_empresa", "predio")).toContain('href="https://useinfuser.com/legiao"');
    expect(markup("nao_icp_pessoal")).toContain('href="https://useinfuser.com/legiao"');
  });

  /**
   * 🔴 Os fatos saem de public/legiao.html, a página que recebe o clique. Já
   * houve preço divergente entre esta caixa e a página do Kit em produção.
   */
  it.each([PESSOAL, SEM_CALL])("o preco bate com a pagina: R$ 67 uma vez", (texto) => {
    expect(texto).toContain("R$ 67, pagos uma vez");
    expect(texto).not.toMatch(/por mês|assinatura mensal/i);
  });

  it("a pagina que recebe o clique cobra o mesmo valor", () => {
    const pagina = readFileSync(join(process.cwd(), "public/legiao.html"), "utf8");
    expect(pagina).toContain("R$67");
    expect(pagina).toMatch(/uma vez/i);
    expect(pagina).toMatch(/7 dias de garantia/i);
  });

  it("os dois caminhos mostram exatamente a mesma oferta", () => {
    for (const item of ["80 especialistas", "7 andares", "Claude e no Codex", "Guia de ativação"]) {
      expect(PESSOAL, `pessoal perdeu "${item}"`).toContain(item);
      expect(SEM_CALL, `sem call perdeu "${item}"`).toContain(item);
    }
  });

  it("nao promete o que o produto nao faz", () => {
    expect(SEM_CALL).not.toMatch(/24 ?h|24 horas/i);
  });
});
