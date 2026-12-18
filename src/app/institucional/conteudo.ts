/**
 * Approved copy for the institutional page, slice 1.
 *
 * Source of truth: _projetos/site-infuser/copy-do-site.md in the brain,
 * approved by Yan on 15/12/2026. Text here is copied verbatim; any change
 * goes through that document first, never directly in this file.
 */

export const CTA = "Quero o mapa da minha operação";
export const CTA_HREF = "/diagnostico";

/** One step of the stage. Drives which state the background words show. */
export type Marco =
  | "abertura"
  | "cena"
  | "causa"
  | "proto"
  | "hoje"
  | "m1"
  | "m2"
  | "m3"
  | "m4"
  | "m5"
  | "val"
  | "resto";

export type Tema = "noite" | "aurora" | "dia";

export const TEMA_DO_MARCO: Record<Marco, Tema> = {
  abertura: "noite",
  cena: "noite",
  causa: "noite",
  proto: "noite",
  hoje: "noite",
  m1: "noite",
  m2: "noite",
  m3: "aurora",
  m4: "aurora",
  m5: "dia",
  val: "dia",
  resto: "dia",
};

/** Movement the Protocol indicator highlights; 6 means all five are done. */
export const PASSO_DO_MARCO: Partial<Record<Marco, number>> = {
  m1: 1,
  m2: 2,
  m3: 3,
  m4: 4,
  m5: 5,
  val: 6,
  resto: 6,
};

/** The 22h07 group chat of the scene. Fictional data: roles, never names of real people or clients. */
export interface Mensagem {
  de: string;
  texto: string;
  hora: string;
  /** the question of the owner, on the right */
  voce?: boolean;
  /** one of the two different numbers */
  numero?: boolean;
  /** a file sent instead of an answer */
  arquivo?: boolean;
}

/** What the owner would ask the company at night: typed in the hero question box, one after the other. */
export const PERGUNTAS: readonly string[] = [
  "Quanto fechamos hoje, somando loja e site?",
  "Quais pedidos de ontem ainda não foram faturados?",
  "Qual cliente está há mais de 30 dias sem pagar?",
  "Quem ficou de responder a proposta da semana passada?",
  "Qual vendedor deu mais desconto neste mês?",
  "Em que pé está o pedido do cliente que ligou hoje?",
];

export const CONVERSA: readonly Mensagem[] = [
  { de: "Você", texto: "quanto fechamos hoje?", hora: "22h07", voce: true },
  { de: "Fernanda - Financeiro", texto: "R$ 48.210?", hora: "22h09", numero: true },
  { de: "Rafael - Comercial", texto: "R$ 51.930?", hora: "22h11", numero: true },
  { de: "Fernanda - Financeiro", texto: "planilha_final_v3.xlsx", hora: "22h12", arquivo: true },
  { de: "Júlia - Atendimento", texto: "tá com a Bia, vou ver e te falo", hora: "22h14" },
];

export type Passo = "hoje" | "m1" | "m2" | "m3" | "m4" | "m5" | "val";

export interface Situacao {
  id: 1 | 2 | 3 | 4;
  /** short tab label */
  rotulo: string;
  fala: string;
  /** what the example screen shows, one row per step */
  tela: Record<Passo, string>;
}

/** Movement 3: the three ways the AI enters a process, in the order the movement text names them. */
export interface UsoDaIA {
  id: "automacao" | "agente" | "assistente";
  nome: string;
  verbo: string;
  texto: string;
}
export const USOS_DA_IA: readonly UsoDaIA[] = [
  {
    id: "automacao",
    nome: "Automação",
    verbo: "executa",
    texto: "Assume a etapa inteira. A tarefa repetitiva roda sozinha, sem ninguém precisar lembrar de fazer.",
  },
  {
    id: "agente",
    nome: "Agente",
    verbo: "prepara",
    texto: "Junta a informação, confere e sugere. Quem decide continua sendo a pessoa que conhece o cliente.",
  },
  {
    id: "assistente",
    nome: "Assistente",
    verbo: "responde",
    texto: "Vira o chat que tira a dúvida do time, com o que está registrado e mostrando de onde tirou.",
  },
];

export const SITUACOES: readonly Situacao[] = [
  {
    id: 1,
    rotulo: "Pedidos",
    fala: "O pedido chega por todo lado e alguma coisa sempre passa.",
    tela: {
      hoje: "O pedido chega por WhatsApp, e-mail e telefone. Quem atende anota, confere o preço numa planilha e digita tudo no sistema. Se a pessoa falta, o pedido espera",
      m1: "A atendente mostra três pedidos de verdade, um de cada canal. No desenho aparecem as duas redigitações e a conferência de preço que depende de uma planilha só dela",
      m2: "Os três canais viram uma entrada só. A conferência de preço sai da planilha e vira regra escrita. A segunda digitação some",
      m3: "A IA lê o pedido do jeito que ele chegou, monta o rascunho e confere preço e estoque. A atendente revisa e aprova. Pedido fora da regra vai para o gerente decidir",
      m4: "Todos os pedidos numa fila: com quem está cada um, o que falta e há quanto tempo está parado",
      m5: "Pedido aprovado entra no sistema de gestão sem ninguém digitar de novo",
      val: "Pelo período combinado, cada pedido passa pelos dois caminhos. A tela mostra onde bateu e onde divergiu",
    },
  },
  {
    id: 2,
    rotulo: "Conferência",
    fala: "A gente confere tudo na mão, um por um.",
    tela: {
      hoje: "No fim do mês alguém baixa uma planilha, filtra e confere lançamento por lançamento contra o que foi prestado. Leva dias, e o erro só aparece depois",
      m1: "Quem faz o fechamento mostra a conferência de um mês real. O desenho mostra de onde vem cada número e em que ponto o erro costuma entrar",
      m2: "A conferência sai do fim do mês e passa a acontecer na hora do lançamento. Saem os filtros manuais e a planilha paralela",
      m3: "A IA compara cada lançamento com o serviço registrado e separa só o que não bate. Uma pessoa decide o que fazer com cada divergência",
      m4: "Uma tela com as divergências do dia, quem resolve cada uma e o que já foi resolvido",
      m5: "Os lançamentos vêm direto do sistema onde nascem. A planilha de conferência deixa de existir",
      val: "Um fechamento é feito dos dois jeitos. Compara-se o que cada um encontrou e quanto tempo cada um levou",
    },
  },
  {
    id: 3,
    rotulo: "Aprovação",
    fala: "Tudo passa por mim.",
    tela: {
      hoje: "O vendedor monta a proposta e manda para o dono por WhatsApp. A regra de desconto está na cabeça dele. Se ele está em reunião, a proposta espera",
      m1: "O dono e um vendedor mostram como três propostas foram aprovadas. O desenho separa as decisões que ele sempre toma do mesmo jeito das que dependem mesmo do julgamento dele",
      m2: "O que ele sempre decide igual vira regra escrita. Só a exceção sobe para ele",
      m3: "A IA confere a proposta contra a regra e libera o que está dentro. O que está fora chega ao dono com o resumo pronto: cliente, histórico e motivo da exceção. Um chat responde a dúvida do vendedor com a regra da empresa",
      m4: "Uma fila de aprovações: o que a regra liberou, o que espera o dono e há quanto tempo",
      m5: "A proposta puxa cliente e preço do sistema que a empresa já usa, e a aprovação volta para lá",
      val: "Por um período o dono continua vendo todas as propostas e compara a decisão dele com a da regra, antes de soltar",
    },
  },
  {
    id: 4,
    rotulo: "Informação",
    fala: "Cada um guarda a informação num lugar.",
    tela: {
      hoje: "O cliente pergunta como está o serviço. Para responder, alguém abre o e-mail, a planilha de controle e pergunta ao colega que cuida do caso. Quando o colega sai da empresa, o histórico vai junto",
      m1: "Duas pessoas mostram como respondem um cliente de verdade. O desenho mostra em quantos lugares a mesma informação mora e qual deles vale",
      m2: "Cada informação passa a ter um lugar oficial e um dono. O que estava só no e-mail de alguém ganha registro",
      m3: "Um chat responde a equipe com o que está registrado e mostra de onde tirou. A IA prepara o resumo do andamento, a pessoa confere e envia",
      m4: "O andamento de cada serviço numa tela, com o histórico inteiro, visível para quem precisa",
      m5: "A tela lê o e-mail, a planilha e o sistema que a empresa autorizar. As fontes continuam onde estão",
      val: "A equipe usa a tela e o jeito antigo em paralelo e marca cada resposta que veio errada ou incompleta, até o combinado ser cumprido",
    },
  },
];

export interface Movimento {
  passo: "m1" | "m2" | "m3" | "m4" | "m5";
  numero: number;
  nome: string;
  titulo: string;
  texto: string;
  recebe: string;
}

export const MOVIMENTOS: readonly Movimento[] = [
  {
    passo: "m1",
    numero: 1,
    nome: "Mapear",
    titulo: "A gente assiste o seu processo acontecer.",
    texto:
      "Quem faz o processo todo dia mostra um caso de verdade, do começo ao fim, e a gente grava. Ninguém propõe solução nessa reunião. Primeiro a gente entende para onde o tempo vai e onde a informação se perde.",
    recebe:
      "o desenho do processo como ele é hoje, com cada ponto de perda marcado. Você corrige o que estiver errado antes de qualquer mudança.",
  },
  {
    passo: "m2",
    numero: 2,
    nome: "Redesenhar",
    titulo: "A gente corta o que não precisava existir.",
    texto:
      "Etapa que só existe porque um sistema não conversa com o outro, conferência feita duas vezes, informação digitada de novo: tudo isso sai antes de qualquer tecnologia entrar. O que sobra a gente simplifica e padroniza.",
    recebe:
      "o fluxo novo, com cada mudança explicada, e um quadro de oportunidades com o que cada uma deve render e o esforço que pede.",
  },
  {
    passo: "m3",
    numero: 3,
    nome: "Potencializar com IA",
    titulo: "Só agora a IA entra. De três jeitos.",
    texto:
      "Tem etapa que ela assume inteira: a tarefa repetitiva que ninguém mais precisa lembrar de fazer. Tem etapa em que ela só prepara: junta a informação, confere e sugere, e quem decide continua sendo a pessoa que conhece o cliente. E tem processo em que ela vira o chat que tira a dúvida do time.",
    recebe: "a parte do fluxo em que a IA trabalha, com o nome de quem decide em cada ponto.",
  },
  {
    passo: "m4",
    numero: 4,
    nome: "Centralizar",
    titulo: "O trabalho passa a acontecer numa tela só.",
    texto:
      "O processo ganha uma fila, uma tela de trabalho e um responsável por etapa. O que foge do padrão tem saída marcada para uma pessoa resolver.",
    recebe: "a tela de trabalho do processo, onde a equipe acompanha, aprova e pergunta.",
  },
  {
    passo: "m5",
    numero: 5,
    nome: "Integrar",
    titulo: "Tudo conectado ao que a empresa já usa.",
    texto:
      "A tela consulta e atualiza os sistemas que você autorizar. O sistema de gestão, a planilha e o e-mail continuam onde estão.",
    recebe: "ninguém troca de sistema, e a informação passa de um para o outro sem alguém copiar.",
  },
];
