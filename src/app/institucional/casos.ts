/**
 * Delivered client work for the "Casos" section and the /institucional/casos page.
 *
 * Source: the client cards and project maps in the brain (_pipeline/clientes/<slug>/), only items marked as
 * delivered and in use. No client name, logo or data: each case is named by its segment. Mentoring work, the
 * political office and the media operation are left out (different product, or not enough verified detail).
 */

export const AREAS = {
  comercio: "Comércio e indústria",
  varejo: "Varejo online",
  servicos: "Serviços",
} as const;

export type Area = keyof typeof AREAS;

/** one card of a case flow: who acts (lane) and what happens, in a few words; the detail stays in the list above it */
export interface Passo {
  tipo: "entrada" | "ia" | "equipe" | "sistema";
  titulo: string;
}

export interface Caso {
  id: string;
  area: Area;
  segmento: string;
  resumo: string;
  entregas: readonly string[];
  fluxo: readonly Passo[];
  destaque: boolean;
}

export const CASOS: readonly Caso[] = [
  {
    id: "distribuidora-de-cabos",
    area: "comercio",
    segmento: "Distribuidora industrial de cabos",
    resumo: "Cada pedido novo conferido contra a proposta e o ERP",
    entregas: [
      "Lê cada pedido novo e confere o pedido do cliente, a proposta e o pedido no ERP: itens, quantidades, preços, pagamento, prazo e frete",
      "Mostra de onde veio cada informação e separa divergência real de simples aviso",
      "Atualiza o ERP só depois da aprovação de uma pessoa",
      "Alertas no Teams e resumo no fim do dia",
      "Cérebro com chat interno e painel por pessoa e por área",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Pedido novo chega" },
      { tipo: "ia", titulo: "Confere pedido, proposta e ERP" },
      { tipo: "ia", titulo: "Aponta a divergência e a fonte" },
      { tipo: "equipe", titulo: "Uma pessoa aprova" },
      { tipo: "sistema", titulo: "ERP atualizado e alerta no Teams" },
    ],
    destaque: true,
  },
  {
    id: "revenda-de-carros",
    area: "comercio",
    segmento: "Revenda de carros e locadora, nos Estados Unidos",
    resumo: "Receita, cobrança e estoque numa tela, com relatório todo dia",
    entregas: [
      "Relatório diário de receita e o financeiro geral",
      "Cobrança, incluindo a de quilometragem excedente",
      "Estoque atualizado nos dois sistemas da loja",
      "Agente que cadastra os carros comprados em leilão",
      "Placar e funil por consultor, com o WhatsApp dentro do painel",
      "Revisão das conversas de atendimento pela IA",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Carro comprado em leilão" },
      { tipo: "ia", titulo: "Agente cadastra o carro" },
      { tipo: "sistema", titulo: "Estoque nos dois sistemas" },
      { tipo: "ia", titulo: "Relatório de receita e cobrança" },
      { tipo: "equipe", titulo: "Consultores no placar e no funil" },
    ],
    destaque: true,
  },
  {
    id: "loja-em-marketplaces",
    area: "varejo",
    segmento: "Loja online em três marketplaces",
    resumo: "Atendimento que sugere a resposta e só envia depois de confirmar",
    entregas: [
      "Cérebro com o catálogo de 255 produtos, que responde citando a fonte e diz quando não sabe preço ou estoque",
      "Leitura das contas no Mercado Livre, na Shopee e na Magalu",
      "Assistente de atendimento que sugere a resposta e só envia depois da confirmação",
      "Alertas no Telegram e relatório de recompra",
      "Painel com login pelo Google",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Cliente pergunta no marketplace" },
      { tipo: "ia", titulo: "Busca no catálogo de 255 produtos" },
      { tipo: "ia", titulo: "Sugere a resposta com a fonte" },
      { tipo: "equipe", titulo: "Uma pessoa confirma" },
      { tipo: "sistema", titulo: "Resposta enviada" },
    ],
    destaque: true,
  },
  {
    id: "clinica",
    area: "servicos",
    segmento: "Clínica com várias unidades",
    resumo: "Faltas, cancelamentos e ocupação de cada unidade",
    entregas: [
      "Painel por unidade com faltas, cancelamentos, ocupação e receita perdida",
      "Indicadores financeiros por unidade",
      "Resultado por profissional",
      "Chat que cita a fonte de cada resposta",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Dados de cada unidade" },
      { tipo: "ia", titulo: "Calcula faltas, cancelamentos e ocupação" },
      { tipo: "ia", titulo: "Mede a receita perdida" },
      { tipo: "sistema", titulo: "Painel por unidade e profissional" },
      { tipo: "equipe", titulo: "Gestão pergunta no chat" },
    ],
    destaque: true,
  },
  {
    id: "advocacia",
    area: "servicos",
    segmento: "Escritório de advocacia",
    resumo: "Fila diária dos processos que precisam de acompanhamento",
    entregas: [
      "Cérebro do escritório com os casos anteriores",
      "Painel com acesso por área",
      "Resumo diário para cada pessoa",
      "Fila diária de acompanhamento dos processos de busca e apreensão no sistema judicial",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Processos de busca e apreensão" },
      { tipo: "ia", titulo: "Monta a fila do dia" },
      { tipo: "ia", titulo: "Resumo diário para cada pessoa" },
      { tipo: "sistema", titulo: "Painel com acesso por área" },
      { tipo: "equipe", titulo: "Equipe acompanha cada processo" },
    ],
    destaque: true,
  },
  {
    id: "engenharia-de-seguranca",
    area: "servicos",
    segmento: "Engenharia de segurança",
    resumo: "Painel de vendas para a diretoria e cálculo de comissão",
    entregas: [
      "Cérebro da empresa com perguntas em linguagem natural",
      "Painel com acesso por perfil",
      "CRM e sistema financeiro conectados só para leitura",
      "Painel de vendas para a diretoria",
      "Motor de cálculo de comissão",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "CRM e financeiro, só leitura" },
      { tipo: "ia", titulo: "Calcula a comissão" },
      { tipo: "sistema", titulo: "Painel de vendas da diretoria" },
      { tipo: "equipe", titulo: "Pergunta em linguagem natural" },
      { tipo: "ia", titulo: "Responde com os dados da empresa" },
    ],
    destaque: false,
  },
  {
    id: "dropshipping",
    area: "varejo",
    segmento: "Loja de dropshipping em vários países",
    resumo: "Ações do dia por campanha e criativos a partir da foto real",
    entregas: [
      "Painel com as ações do dia por campanha, detector de oportunidade e checklist da loja",
      "Leitura de Meta, Google, Shopify, Google Analytics e Klaviyo",
      "Lote diário de criativos feito a partir da foto real do produto",
      "Textos por país, que só saem com aprovação",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Meta, Google, Shopify e Klaviyo" },
      { tipo: "ia", titulo: "Ações do dia por campanha" },
      { tipo: "ia", titulo: "Criativos a partir da foto real" },
      { tipo: "ia", titulo: "Textos para cada país" },
      { tipo: "equipe", titulo: "Nada sai sem aprovação" },
    ],
    destaque: false,
  },
  {
    id: "terceiro-setor",
    area: "servicos",
    segmento: "Organização do terceiro setor",
    resumo: "Base de conhecimento e painel para cada pessoa da comunicação",
    entregas: [
      "Base de conhecimento da equipe",
      "Painel por pessoa",
      "Conexão com as ferramentas de IA que a equipe já usa",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Conhecimento da equipe" },
      { tipo: "sistema", titulo: "Base de conhecimento" },
      { tipo: "ia", titulo: "Ferramentas de IA consultam a base" },
      { tipo: "equipe", titulo: "Painel para cada pessoa" },
    ],
    destaque: false,
  },
  {
    id: "incorporadora",
    area: "comercio",
    segmento: "Incorporadora imobiliária",
    resumo: "Segundo cérebro e painel que lê o CRM",
    entregas: ["Segundo cérebro da empresa", "Painel que lê o CRM"],
    fluxo: [
      { tipo: "entrada", titulo: "CRM da empresa" },
      { tipo: "sistema", titulo: "Painel que lê o CRM" },
      { tipo: "equipe", titulo: "Equipe pergunta" },
      { tipo: "ia", titulo: "Segundo cérebro responde" },
    ],
    destaque: false,
  },
  {
    id: "linha-de-produtos",
    area: "varejo",
    segmento: "Empresa com linha de produtos",
    resumo: "Carrossel e criativo na identidade de cada produto",
    entregas: [
      "Estúdio de criação de carrosséis e criativos",
      "Cada peça sai na identidade do produto, sem depender de designer para cada uma",
    ],
    fluxo: [
      { tipo: "entrada", titulo: "Identidade de cada produto" },
      { tipo: "ia", titulo: "Cria carrossel e criativo" },
      { tipo: "sistema", titulo: "Peça pronta, sem designer por peça" },
    ],
    destaque: false,
  },
  {
    id: "consultoria",
    area: "servicos",
    segmento: "Consultoria",
    resumo: "Cérebro e CRM dentro do painel, já em uso",
    entregas: ["Cérebro da consultoria", "CRM dentro do painel, já em uso pela equipe"],
    fluxo: [
      { tipo: "entrada", titulo: "Conhecimento da consultoria" },
      { tipo: "ia", titulo: "Cérebro da consultoria" },
      { tipo: "sistema", titulo: "CRM dentro do painel" },
      { tipo: "equipe", titulo: "Equipe usa no dia a dia" },
    ],
    destaque: false,
  },
];

/** real questions from discovery calls (_knowledge/comercial/dores-desejos-objecoes-calls-b2b.md), answered from delivered work */
export const DUVIDAS = [
  {
    p: "Como a informação entra no sistema?",
    r: "Pelos sistemas que a empresa já usa. Em projetos reais já conectamos ERP, CRM, e-mail, Teams, OneDrive, WhatsApp e contas de marketplace. Sistema sem integração pronta entra por uma exportação automática de arquivo, todo dia.",
  },
  {
    p: "Ele lê e-mail e acha documento antigo?",
    r: "Lê. O que for conectado vira um acervo pesquisável, e cada resposta mostra de onde tirou a informação. Quando a informação não está lá, ele diz que não sabe.",
  },
  {
    p: "Até onde ele faz as coisas sozinho?",
    r: "Ler, conferir, resumir e avisar, ele faz sozinho. Escrever num sistema da empresa, como o ERP, só depois que alguém da equipe aprova.",
  },
  {
    p: "Cada área vê só o que é dela?",
    r: "Sim. O acesso ao painel é por pessoa e por área. Quem vende não precisa ver o financeiro.",
  },
  {
    p: "Quanto tempo leva para implementar?",
    r: "Depende do processo. Por isso o primeiro passo é o mapa da operação: é nele que se define o que entra primeiro e o prazo de cada etapa.",
  },
  {
    p: "Se a gente parar, o que fica com a empresa?",
    r: "O conhecimento que entrou no painel é da empresa. Existe uma aba para baixar o cérebro inteiro num arquivo .zip, quando quiser.",
  },
  {
    p: "Quando ele errar, quem corrige?",
    r: "Nada que mexe em sistema vale sem aprovação, e a rotina antiga só sai quando a nova prova, lado a lado, que funciona. Se aparecer erro nesse caminho, o ajuste é com a gente.",
  },
] as const;
