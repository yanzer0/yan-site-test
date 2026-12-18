import { describe, it, expect } from "vitest";

import { avaliar, ofertaAlternativa, scoreMaximo, MOTIVOS_CORTE } from "@/lib/diagnostico/score";
import { P } from "@/lib/diagnostico/perguntas";
import config from "@/lib/diagnostico/score-config.json";
import type { ConfigScore, Respostas } from "@/lib/diagnostico/tipos";

const CONFIG = config as unknown as ConfigScore;

/** 120+ caracteres, o mínimo que pontua como descrição detalhada. */
const DESCRICAO_LONGA =
  "O pedido chega por e-mail, o vendedor repassa para a engenharia, que monta o custo numa planilha copiada de um modelo antigo e devolve.";
const DESCRICAO_CURTA = "vendas";

/** Submissão completa que passa em todos os gates. Cada teste muda só o que mede. */
function respostas(sobrescreve: Record<string, string | string[]> = {}): Respostas {
  return {
    [P.TIPO_USO]: "empresa",
    [P.PORTE]: "6_20",
    [P.FATURAMENTO]: "de_50_a_200",
    [P.INVESTIMENTO]: "de_3000_a_5000",
    [P.FREQUENCIA]: "todo_dia",
    [P.COMO_FUNCIONA]: DESCRICAO_LONGA,
    [P.SISTEMAS]: ["planilha"],
    [P.CONSEQUENCIA]: ["refazer"],
    [P.DECISAO]: "diretoria",
    [P.TEMPO_CALL]: "sim",
    ...sobrescreve,
  };
}

/** A submissão completa sem um campo, como chegaria um POST que o omite. */
function sem(id: string): Respostas {
  const copia: Record<string, string | readonly string[]> = { ...respostas() };
  delete copia[id];
  return copia;
}

describe("scoreMaximo", () => {
  it("deriva o teto total dos tetos por criterio", () => {
    // 5 operacao + 3 dor + 3 info + 0 patrocinador + 2 decisao + 2 colaboracao
    expect(scoreMaximo(CONFIG)).toBe(15);
  });
});

describe("a faixa vem dos gates, nao do score (18/12)", () => {
  it("quem passa em todos os gates e qualificado", () => {
    const r = avaliar(respostas(), CONFIG);
    expect(r.faixa).toBe("qualificado");
    expect(r.motivoCorte).toBeNull();
  });

  it("score baixo nao tira ninguem da call gratuita", () => {
    // Medido em 66 leads: cortados e qualificados tinham o mesmo score. O score
    // segue gravado para quem conduz a call, mas não decide mais nada.
    const r = avaliar(
      respostas({
        [P.FREQUENCIA]: "mensal",
        [P.COMO_FUNCIONA]: DESCRICAO_CURTA,
        [P.CONSEQUENCIA]: ["nao_acontece"],
        [P.SISTEMAS]: ["papel"],
      }),
      CONFIG,
    );
    expect(r.score).toBeLessThan(CONFIG.limiares.revisaoMin);
    expect(r.faixa).toBe("qualificado");
  });

  it("porte so eu nao corta", () => {
    expect(avaliar(respostas({ [P.PORTE]: "so_eu" }), CONFIG).faixa).toBe("qualificado");
  });

  it("nao sou eu quem decide nao corta", () => {
    expect(avaliar(respostas({ [P.DECISAO]: "nao_sou_eu" }), CONFIG).faixa).toBe("qualificado");
  });
});

describe("gate de investimento mensal", () => {
  it.each(["de_3000_a_5000", "acima_de_5000"])("%s vai para a call gratuita", (faixa) => {
    expect(avaliar(respostas({ [P.INVESTIMENTO]: faixa }), CONFIG).faixa).toBe("qualificado");
  });

  it.each(["de_500_a_1500", "de_1500_a_3000"])("%s vai para o mapeamento pago", (faixa) => {
    const r = avaliar(respostas({ [P.INVESTIMENTO]: faixa }), CONFIG);
    expect(r.faixa).toBe("nao_icp_empresa");
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.SEM_INVESTIMENTO);
    expect(ofertaAlternativa(r)).toBe("call_paga");
  });

  it("ate R$ 500 vai para o Predio, nao para a call paga", () => {
    const r = avaliar(respostas({ [P.INVESTIMENTO]: "ate_500" }), CONFIG);
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.INVESTIMENTO_ENTRADA);
    expect(ofertaAlternativa(r)).toBe("predio");
  });

  it("as faixas da versao anterior nao passam mais", () => {
    for (const antiga of ["de_3_a_5", "de_5_a_9", "acima_de_12", "nao_cabe"]) {
      const r = avaliar(respostas({ [P.INVESTIMENTO]: antiga }), CONFIG);
      expect(r.faixa, antiga).not.toBe("qualificado");
    }
  });
});

describe("gate de faturamento", () => {
  it("ate R$ 15 mil por mes vai para o mapeamento pago, nunca para fora", () => {
    const r = avaliar(respostas({ [P.FATURAMENTO]: "ate_15" }), CONFIG);
    expect(r.faixa).toBe("nao_icp_empresa");
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.FATURAMENTO_BAIXO);
    expect(ofertaAlternativa(r)).toBe("call_paga");
  });

  it("nao sei dizer passa: quem preenche pode ser funcionario", () => {
    expect(avaliar(respostas({ [P.FATURAMENTO]: "nao_sei" }), CONFIG).faixa).toBe("qualificado");
  });

  it.each(["de_15_a_50", "de_50_a_200", "de_200_a_1000", "acima_de_1000"])("%s passa", (faixa) => {
    expect(avaliar(respostas({ [P.FATURAMENTO]: faixa }), CONFIG).faixa).toBe("qualificado");
  });
});

describe("gate de tempo", () => {
  it("sem tempo vai para o Predio, nunca para a call paga", () => {
    const r = avaliar(respostas({ [P.TEMPO_CALL]: "nao" }), CONFIG);
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.SEM_TEMPO);
    expect(ofertaAlternativa(r)).toBe("predio");
  });

  it("sem tempo e sem o piso de investimento sai pelo motivo combinado", () => {
    const r = avaliar(
      respostas({ [P.TEMPO_CALL]: "nao", [P.INVESTIMENTO]: "de_500_a_1500" }),
      CONFIG,
    );
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.SEM_TEMPO_E_SEM_INVESTIMENTO);
    expect(ofertaAlternativa(r)).toBe("predio");
  });

  it("so eu, sem outras pessoas, passa", () => {
    expect(avaliar(respostas({ [P.TEMPO_CALL]: "so_eu" }), CONFIG).faixa).toBe("qualificado");
  });
});

describe("os gates nao se atravessam por omissao", () => {
  // A rota de submissão é pública: um POST sem o campo tem que reprovar.
  it("sem a resposta de tempo, nao qualifica", () => {
    expect(avaliar(sem(P.TEMPO_CALL), CONFIG).faixa).not.toBe("qualificado");
  });

  it("sem a resposta de investimento, cai no Predio", () => {
    const r = avaliar(sem(P.INVESTIMENTO), CONFIG);
    expect(r.faixa).not.toBe("qualificado");
    expect(ofertaAlternativa(r)).toBe("predio");
  });

  it("sem a resposta de faturamento, nao qualifica", () => {
    expect(avaliar(sem(P.FATURAMENTO), CONFIG).faixa).not.toBe("qualificado");
  });

  it("valor inventado no lugar da opcao tambem reprova", () => {
    const r = avaliar(respostas({ [P.INVESTIMENTO]: "cabe_muito_mesmo" }), CONFIG);
    expect(r.faixa).not.toBe("qualificado");
  });
});

describe("recorrencia", () => {
  it("processo esporadico vai para o mapeamento pago", () => {
    const r = avaliar(respostas({ [P.FREQUENCIA]: "esporadico" }), CONFIG);
    expect(r.motivoCorte).toBe(MOTIVOS_CORTE.SEM_RECORRENCIA);
    expect(ofertaAlternativa(r)).toBe("call_paga");
  });
});

describe("uso pessoal", () => {
  it("vai para o Predio", () => {
    const r = avaliar(respostas({ [P.TIPO_USO]: "pessoal" }), CONFIG);
    expect(r.faixa).toBe("nao_icp_pessoal");
    expect(ofertaAlternativa(r)).toBe("predio");
  });
});

describe("tetos por criterio", () => {
  it("dor com 3 consequencias mais os dois bonus nao passa de 3", () => {
    const r = avaliar(
      respostas({ [P.CONSEQUENCIA]: ["refazer", "perde_prazo", "dinheiro_errado"] }),
      CONFIG,
    );
    expect(r.pontosPorCriterio.find((c) => c.criterio === "dor_relevante")?.pontos).toBe(3);
  });

  it("nao_acontece zera a dor mesmo marcado junto de outras", () => {
    const r = avaliar(
      respostas({ [P.CONSEQUENCIA]: ["refazer", "perde_prazo", "nao_acontece"] }),
      CONFIG,
    );
    expect(r.pontosPorCriterio.find((c) => c.criterio === "dor_relevante")?.pontos).toBe(0);
  });

  it("operacao com frequencia maxima mais descricao longa nao passa de 5", () => {
    const r = avaliar(respostas({ [P.FREQUENCIA]: "varias_dia" }), CONFIG);
    expect(r.pontosPorCriterio.find((c) => c.criterio === "operacao_existente")?.pontos).toBe(5);
  });
});

describe("sistemas", () => {
  it("dois sistemas digitais valem mais que um", () => {
    const um = avaliar(respostas({ [P.SISTEMAS]: ["planilha"] }), CONFIG);
    const dois = avaliar(respostas({ [P.SISTEMAS]: ["planilha", "omie"] }), CONFIG);
    expect(dois.score).toBeGreaterThan(um.score);
  });

  it("so papel nao pontua, porque nao da para ler", () => {
    const r = avaliar(respostas({ [P.SISTEMAS]: ["papel"] }), CONFIG);
    expect(r.pontosPorCriterio.find((c) => c.criterio === "informacao_disponivel")?.pontos).toBe(0);
  });
});

describe("robustez de entrada", () => {
  it("respostas vazias nao explodem e nao qualificam", () => {
    const r = avaliar({}, CONFIG);
    expect(r.score).toBe(0);
    expect(r.faixa).toBe("nao_icp_empresa");
  });

  it("carimba a versao do config usada", () => {
    expect(avaliar(respostas(), CONFIG).versaoScore).toBe(CONFIG.versao);
  });
});
