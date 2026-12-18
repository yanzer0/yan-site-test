/**
 * As perguntas do formulário, declarativas.
 *
 * Contrato: specs/001-funil-diagnostico-captura/contracts/perguntas.md.
 * Mudar enunciado, opção ou ordem é mudança de spec, não de código.
 *
 * 🔴 Versão de 18/12/2026 (emenda 1.3.0 da constitution, decisão do Yan).
 *
 * O formulário tem duas partes. A primeira FILTRA, em um minuto: porte,
 * faturamento e quanto a empresa consegue investir por mês. A segunda adianta
 * o que a Call 1 perguntaria (processo, volume, sistemas, consequência), para o
 * time chegar preparado. A mudança veio de medir 66 leads entre 05/10 e 18/12:
 * o score somado dava 13 a 16 para quase todo mundo, qualificado ou não, e o
 * único filtro que separava era o dinheiro, que só aparecia na pergunta 15.
 *
 * O gate de dinheiro passou a ser MENSAL porque a oferta de implementação é
 * recorrente (setup negociado à parte). Faixa por mês é o que mede se o lead
 * sustenta o projeto. Ver `_decisions/2026-12-18-formulario-diagnostico-v2.md`.
 *
 * Porte não corta: quem marca "Só eu" às vezes é o funcionário que quer levar a
 * ideia para a empresa (regra do Yan, 18/12). Faturamento tira da call gratuita
 * só abaixo de R$ 15 mil por mês, e ninguém sai do funil por ele: vai para o
 * mapeamento pago.
 */

import type { Pergunta, Trilha } from "./tipos";

/**
 * Versão do conjunto de perguntas, gravada em cada resposta.
 * Sem ela, resposta antiga fica órfã de significado quando a copy muda.
 * Subir sempre que uma pergunta for adicionada, removida ou tiver opção alterada.
 */
export const VERSAO_PERGUNTAS = "2026-12-18.1";

/**
 * Identificadores estáveis. Reescrever a copy de uma pergunta não pode invalidar histórico.
 *
 * `ONDE_INFORMACAO`, `RESPONSAVEL` e `ACESSO` saíram do formulário em 18/12 e
 * ficam aqui só porque leads antigos têm resposta gravada com esses ids.
 */
export const P = {
  NOME: "nome",
  TIPO_USO: "tipo_uso",
  EMPRESA: "empresa",
  PORTE: "porte",
  FATURAMENTO: "faturamento",
  INVESTIMENTO: "investimento",
  PROCESSOS: "processos",
  /** O processo que o lead faria primeiro. É ele que o roteiro e o mapa usam. */
  PROCESSO: "processo",
  COMO_FUNCIONA: "como_funciona",
  FREQUENCIA: "frequencia",
  TEMPO_POR_VEZ: "tempo_por_vez",
  PESSOAS_PROCESSO: "pessoas_processo",
  SISTEMAS: "sistemas",
  SISTEMAS_OUTROS: "sistemas_outros",
  CONSEQUENCIA: "consequencia",
  DECISAO: "decisao",
  TENTATIVAS: "tentativas",
  TEMPO_CALL: "tempo_call",
  CONTATO: "contato",
  OBJETIVO_PESSOAL: "objetivo_pessoal",
  USO_IA: "uso_ia",
  EMAIL_PESSOAL: "email_pessoal",
  ONDE_INFORMACAO: "onde_informacao",
  RESPONSAVEL: "responsavel",
  ACESSO: "acesso",
} as const;

/** Resposta da pergunta 2 que desvia para a trilha curta. */
export const RESPOSTA_USO_PESSOAL = "pessoal";

/** A opção de sistemas que abre o campo livre. */
export const SISTEMA_OUTROS = "outros";

const AVISO_PROCESSO =
  "Essa resposta ficou bem aberta. A gente olha um processo de cada vez, então ajuda nomear um que tenha começo e fim, como \"emissão de pedido\" ou \"cobrança de cliente atrasado\". Se preferir, pode seguir assim mesmo.";

export const PERGUNTAS: readonly Pergunta[] = [
  {
    id: P.NOME,
    ordem: 1,
    trilha: "ambos",
    tipo: "texto_curto",
    enunciado: "Como você se chama?",
    obrigatoria: true,
  },
  {
    id: P.TIPO_USO,
    ordem: 2,
    trilha: "ambos",
    tipo: "escolha_unica",
    enunciado: "Isso é para uma empresa ou uso pessoal?",
    obrigatoria: true,
    opcoes: [
      { id: "empresa", rotulo: "Para uma empresa" },
      { id: RESPOSTA_USO_PESSOAL, rotulo: "Uso pessoal" },
      { id: "nao_sei", rotulo: "Ainda não sei dizer" },
    ],
  },

  // ── trilha de empresa, parte 1: o filtro ──
  {
    id: P.EMPRESA,
    ordem: 3,
    trilha: "empresa",
    tipo: "contato",
    enunciado: "Qual empresa, e qual o seu papel nela?",
    obrigatoria: true,
    opcoes: [
      { id: "dono", rotulo: "Dono ou sócio" },
      { id: "diretoria", rotulo: "Diretoria" },
      { id: "gerencia", rotulo: "Gerência" },
      { id: "coordenacao", rotulo: "Coordenação" },
      { id: "time", rotulo: "Sou do time" },
    ],
  },
  {
    // Não corta (regra do Yan, 18/12): "Só eu" também é o funcionário que
    // quer apresentar a ideia para a empresa. Vira informação para quem conduz.
    id: P.PORTE,
    ordem: 4,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "Quantas pessoas trabalham aí?",
    obrigatoria: true,
    opcoes: [
      { id: "so_eu", rotulo: "Só eu" },
      { id: "2_5", rotulo: "2 a 5" },
      { id: "6_20", rotulo: "6 a 20" },
      { id: "21_50", rotulo: "21 a 50" },
      { id: "50_mais", rotulo: "Mais de 50" },
    ],
  },
  {
    // Tira da call GRATUITA só na faixa mais baixa, e manda para o mapeamento
    // pago, nunca para fora do funil. "Não sei dizer" passa: o funcionário que
    // preenche pela empresa muitas vezes não sabe, e o gate mensal já filtra.
    id: P.FATURAMENTO,
    ordem: 5,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "Quanto a empresa fatura por mês, mais ou menos?",
    obrigatoria: true,
    opcoes: [
      { id: "ate_15", rotulo: "Até R$ 15 mil" },
      { id: "de_15_a_50", rotulo: "Entre R$ 15 mil e R$ 50 mil" },
      { id: "de_50_a_200", rotulo: "Entre R$ 50 mil e R$ 200 mil" },
      { id: "de_200_a_1000", rotulo: "Entre R$ 200 mil e R$ 1 milhão" },
      { id: "acima_de_1000", rotulo: "Mais de R$ 1 milhão" },
      { id: "nao_sei", rotulo: "Não sei dizer" },
    ],
  },
  {
    // 🔴 Gate MENSAL e com faixas NOSSAS (Yan, 18/12). O lead escolhe entre
    // faixas fechadas, nunca digita um número, o que impede o valor dele de
    // virar âncora baixa. Sem "não sei": num gate de dinheiro é a saída que
    // todo mundo clica para não responder.
    //
    // A partir de R$ 3 mil: call gratuita. De R$ 500 a R$ 3 mil: mapeamento
    // pago, porque projeto simples cabe nessa faixa e o cliente não pode se
    // perder, mas a hora do time também não. Até R$ 500: produto de entrada.
    id: P.INVESTIMENTO,
    ordem: 6,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado:
      "Para tirar trabalho manual da operação com IA e automação, quanto a empresa consegue investir por mês?",
    obrigatoria: true,
    opcoes: [
      { id: "ate_500", rotulo: "Até R$ 500" },
      { id: "de_500_a_1500", rotulo: "Entre R$ 500 e R$ 1.500" },
      { id: "de_1500_a_3000", rotulo: "Entre R$ 1.500 e R$ 3 mil" },
      { id: "de_3000_a_5000", rotulo: "Entre R$ 3 mil e R$ 5 mil" },
      { id: "acima_de_5000", rotulo: "Mais de R$ 5 mil" },
    ],
  },

  // ── trilha de empresa, parte 2: o que a Call 1 perguntaria ──
  {
    id: P.PROCESSOS,
    ordem: 7,
    trilha: "empresa",
    tipo: "texto_longo",
    enunciado: "Quais processos mais tomam tempo do time hoje?",
    ajuda: "Pode listar mais de um: orçamento, cobrança, atendimento, relatório, cadastro...",
    obrigatoria: true,
    avisoGenerico: { texto: AVISO_PROCESSO, minimoPalavras: 1 },
  },
  {
    id: P.PROCESSO,
    ordem: 8,
    trilha: "empresa",
    tipo: "texto_curto",
    enunciado: "Se fosse para começar por um, qual seria?",
    ajuda: "O processo que mais faria diferença resolver primeiro",
    obrigatoria: true,
    criterioIcp: "operacao_existente",
    avisoGenerico: { texto: AVISO_PROCESSO, minimoPalavras: 1 },
  },
  {
    id: P.COMO_FUNCIONA,
    ordem: 9,
    trilha: "empresa",
    tipo: "texto_longo",
    enunciado: "Como ele funciona hoje, do começo ao fim?",
    ajuda: "Quem faz, em qual ferramenta, e o que acontece em cada passo. Pode escrever do seu jeito.",
    obrigatoria: true,
    criterioIcp: "operacao_existente",
    avisoGenerico: {
      texto:
        "Conta um pouco mais: quem faz, em qual ferramenta e o que acontece em cada passo. É com isso que a gente chega na call já sabendo por onde começar. Se preferir, pode seguir assim mesmo.",
      minimoPalavras: 8,
    },
  },
  {
    id: P.FREQUENCIA,
    ordem: 10,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "Com que frequência isso acontece?",
    obrigatoria: true,
    criterioIcp: "operacao_existente",
    opcoes: [
      { id: "varias_dia", rotulo: "Várias vezes ao dia" },
      { id: "todo_dia", rotulo: "Todo dia" },
      { id: "algumas_semana", rotulo: "Algumas vezes por semana" },
      { id: "semanal", rotulo: "Semanal" },
      { id: "mensal", rotulo: "Mensal" },
      { id: "esporadico", rotulo: "É esporádico, não tem ritmo" },
    ],
  },
  {
    id: P.TEMPO_POR_VEZ,
    ordem: 11,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "E quanto tempo leva cada vez, mais ou menos?",
    obrigatoria: true,
    opcoes: [
      { id: "ate_15min", rotulo: "Até 15 minutos" },
      { id: "15_30min", rotulo: "De 15 a 30 minutos" },
      { id: "30min_1h", rotulo: "De 30 minutos a 1 hora" },
      { id: "1h_3h", rotulo: "De 1 a 3 horas" },
      { id: "mais_3h", rotulo: "Mais de 3 horas" },
    ],
  },
  {
    id: P.PESSOAS_PROCESSO,
    ordem: 12,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "Quantas pessoas trabalham nesse processo?",
    obrigatoria: true,
    opcoes: [
      { id: "uma", rotulo: "Uma" },
      { id: "2_3", rotulo: "2 ou 3" },
      { id: "4_10", rotulo: "De 4 a 10" },
      { id: "mais_10", rotulo: "Mais de 10" },
    ],
  },
  {
    // Os mais usados no Brasil e os que a Infuser já integrou (Omie, Ploomes,
    // Conta Azul, Kommo, Google, Microsoft 365, WhatsApp). Saber antes da call
    // diz se a integração existe ou é construção nova.
    id: P.SISTEMAS,
    ordem: 13,
    trilha: "empresa",
    tipo: "multipla_escolha",
    enunciado: "Por quais sistemas esse processo passa?",
    ajuda: "Marque todos que aparecem no caminho.",
    obrigatoria: true,
    criterioIcp: "informacao_disponivel",
    opcoes: [
      { id: "planilha", rotulo: "Planilha (Excel ou Google)" },
      { id: "whatsapp", rotulo: "WhatsApp" },
      { id: "google", rotulo: "Google (Gmail, Drive, Agenda)" },
      { id: "microsoft", rotulo: "Microsoft 365 (Outlook, Teams, SharePoint)" },
      { id: "omie", rotulo: "Omie" },
      { id: "conta_azul", rotulo: "Conta Azul" },
      { id: "bling", rotulo: "Bling" },
      { id: "tiny", rotulo: "Tiny (Olist)" },
      { id: "totvs", rotulo: "TOTVS" },
      { id: "sap", rotulo: "SAP" },
      { id: "sankhya", rotulo: "Sankhya" },
      { id: "ploomes", rotulo: "Ploomes" },
      { id: "kommo", rotulo: "Kommo" },
      { id: "pipedrive", rotulo: "Pipedrive" },
      { id: "rd_station", rotulo: "RD Station" },
      { id: "hubspot", rotulo: "HubSpot" },
      { id: "sistema_proprio", rotulo: "Sistema próprio, feito para a gente" },
      { id: "papel", rotulo: "Papel ou na cabeça de alguém" },
      { id: SISTEMA_OUTROS, rotulo: "Outros" },
    ],
  },
  {
    // Aparece dentro da pergunta de sistemas, só quando "Outros" é marcado.
    id: P.SISTEMAS_OUTROS,
    ordem: 13,
    trilha: "empresa",
    tipo: "texto_curto",
    enunciado: "Quais outros?",
    ajuda: "Separe por vírgula",
    obrigatoria: true,
    dentroDe: { pergunta: P.SISTEMAS, opcao: SISTEMA_OUTROS },
  },
  {
    id: P.CONSEQUENCIA,
    ordem: 14,
    trilha: "empresa",
    tipo: "multipla_escolha",
    enunciado: "O que costuma acontecer quando esse processo atrasa ou sai errado?",
    obrigatoria: true,
    criterioIcp: "dor_relevante",
    opcoes: [
      { id: "refazer", rotulo: "Alguém precisa refazer o trabalho" },
      { id: "cliente_reclama", rotulo: "O cliente percebe e reclama" },
      { id: "perde_prazo", rotulo: "A gente perde prazo" },
      { id: "dinheiro_errado", rotulo: "Entra dinheiro errado, ou deixa de entrar" },
      { id: "sobra_para_um", rotulo: "Sobra para uma pessoa só resolver" },
      { id: "nao_acontece", rotulo: "Não acontece muito" },
    ],
  },
  {
    // Não corta mais (18/12): "Não sou eu quem decide" é justamente o
    // funcionário que leva a ideia para dentro. Vira informação para a call.
    id: P.DECISAO,
    ordem: 15,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado: "Além de você, quem mais participa de uma decisão dessas?",
    obrigatoria: true,
    criterioIcp: "caminho_decisao",
    opcoes: [
      { id: "so_eu", rotulo: "Só eu decido" },
      { id: "eu_e_socio", rotulo: "Eu e mais um sócio" },
      { id: "diretoria", rotulo: "Preciso levar para a diretoria" },
      { id: "outra_area", rotulo: "Preciso de aprovação de outra área, TI ou jurídico" },
      { id: "nao_sou_eu", rotulo: "Não sou eu quem decide" },
    ],
  },
  {
    // Não pontua de propósito. Muda a CONDUÇÃO da call, não a qualificação:
    // quem já contratou e se frustrou compra mais rápido de quem demonstra.
    id: P.TENTATIVAS,
    ordem: 16,
    trilha: "empresa",
    tipo: "multipla_escolha",
    enunciado: "Vocês já tentaram resolver isso de alguma forma?",
    obrigatoria: true,
    opcoes: [
      { id: "primeira_vez", rotulo: "Não, é a primeira vez que a gente olha para isso" },
      { id: "ferramenta", rotulo: "Tentamos com ferramenta, não vingou" },
      { id: "time_tentou", rotulo: "Alguém do time tentou montar" },
      { id: "contratamos", rotulo: "Contratamos alguém e não deu certo" },
      { id: "chatgpt", rotulo: "Usamos ChatGPT ou similar, sem método" },
    ],
  },
  {
    // Gate de tempo, reescrito para o Protocolo Catalisador: a call rende
    // quando quem executa o processo mostra um caso real na tela. Os ids
    // continuam os de 30/08 para o histórico seguir comparável.
    id: P.TEMPO_CALL,
    ordem: 17,
    trilha: "empresa",
    tipo: "escolha_unica",
    enunciado:
      "A call é por vídeo e leva cerca de uma hora. Quem faz esse processo no dia a dia consegue entrar e mostrar um caso real na tela?",
    obrigatoria: true,
    // Pontua disposição a colaborar, o critério que a pergunta de acesso media
    // até 18/12: mostrar um caso real na tela é a colaboração que a call pede.
    criterioIcp: "disposicao_colaborar",
    opcoes: [
      { id: "sim", rotulo: "Consegue, sem problema" },
      // Passa no gate e vira informação para quem conduz: diagnóstico sem quem
      // executa o processo rende menos, mas ainda rende.
      { id: "so_eu", rotulo: "Vou eu, sem mais ninguém" },
      { id: "nao", rotulo: "Hoje não consigo reservar esse tempo" },
    ],
  },
  {
    id: P.CONTATO,
    ordem: 18,
    trilha: "empresa",
    tipo: "contato",
    enunciado: "Onde eu te chamo?",
    obrigatoria: true,
    opcoes: [
      { id: "instagram", rotulo: "Instagram" },
      { id: "indicacao", rotulo: "Indicação" },
      { id: "youtube", rotulo: "YouTube" },
      { id: "linkedin", rotulo: "LinkedIn" },
      { id: "google", rotulo: "Google" },
      { id: "outro", rotulo: "Outro" },
    ],
  },

  // ── trilha de uso pessoal: no máximo 6, nunca chega ao agendamento ──
  {
    id: P.OBJETIVO_PESSOAL,
    ordem: 3,
    trilha: "pessoal",
    tipo: "texto_curto",
    enunciado: "O que você quer organizar ou automatizar?",
    obrigatoria: true,
  },
  {
    id: P.USO_IA,
    ordem: 4,
    trilha: "pessoal",
    tipo: "escolha_unica",
    enunciado: "Você já usa alguma IA no seu dia a dia?",
    obrigatoria: true,
    opcoes: [
      { id: "todo_dia", rotulo: "Uso todo dia" },
      { id: "as_vezes", rotulo: "Uso às vezes" },
      { id: "testei_parei", rotulo: "Já testei e parei" },
      { id: "nunca", rotulo: "Nunca usei" },
    ],
  },
  {
    id: P.EMAIL_PESSOAL,
    ordem: 5,
    trilha: "pessoal",
    tipo: "contato",
    enunciado: "Onde eu te chamo?",
    obrigatoria: true,
  },
];

/**
 * As perguntas de uma trilha, em ordem, uma por passo. `ambos` sempre entra.
 * Subperguntas (`dentroDe`) não são passo: aparecem dentro da pergunta-mãe.
 */
export function perguntasDaTrilha(trilha: Exclude<Trilha, "ambos">): readonly Pergunta[] {
  return PERGUNTAS.filter(
    (p) => (p.trilha === trilha || p.trilha === "ambos") && p.dentroDe === undefined,
  ).sort((a, b) => a.ordem - b.ordem);
}

/** As subperguntas que aparecem dentro de uma pergunta. */
export function subperguntasDe(perguntaId: string): readonly Pergunta[] {
  return PERGUNTAS.filter((p) => p.dentroDe?.pergunta === perguntaId);
}

export function perguntaPorId(id: string): Pergunta | undefined {
  return PERGUNTAS.find((p) => p.id === id);
}

/** Termos que sozinhos não nomeiam processo nenhum. Comparados sem acento. */
const RESPOSTAS_GENERICAS = new Set([
  "tudo",
  "todos",
  "todas",
  "todo",
  "geral",
  "varios",
  "varias",
  "diversos",
  "aquele",
  "aquilo",
  "isso",
  "esse",
  "nenhum",
  "qualquer",
  "nao sei",
  "sei la",
  "n/a",
  "tudo um pouco",
  "todos os processos",
  "todas as areas",
  "todos eles",
]);

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/**
 * Diz se a resposta está genérica demais para servir à call.
 *
 * Só AVISA: quem decide seguir assim mesmo segue (regra do Yan, 18/12). Por isso
 * erra para o lado de não incomodar quem respondeu direito: "CRM" e "Copy" são
 * curtos e específicos, então o corte não é por tamanho de palavra, e sim por
 * termo genérico e, onde há mínimo de palavras, por resposta que não chega a
 * descrever passos.
 */
export function respostaGenerica(pergunta: Pergunta, valor: unknown): boolean {
  if (!pergunta.avisoGenerico || typeof valor !== "string") return false;
  const limpo = semAcento(valor.toLowerCase())
    .replace(/[.,;:!?"'()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (limpo.length === 0) return false;
  if (RESPOSTAS_GENERICAS.has(limpo)) return true;
  if (/^(tudo|todos|todas)\b/.test(limpo) && limpo.split(" ").length <= 3) return true;
  return limpo.split(" ").length < pergunta.avisoGenerico.minimoPalavras;
}
