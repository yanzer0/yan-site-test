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
  detalhe: string; // the back of the card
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
      { tipo: "entrada", titulo: "Pedido novo chega", detalhe: "Cada pedido novo do cliente entra na conferência assim que chega." },
      { tipo: "ia", titulo: "Confere pedido, proposta e ERP", detalhe: "Compara itens, quantidades, preços, pagamento, prazo e frete entre os três documentos." },
      { tipo: "ia", titulo: "Aponta a divergência e a fonte", detalhe: "Mostra de onde veio cada informação e separa divergência real de simples aviso." },
      { tipo: "equipe", titulo: "Uma pessoa aprova", detalhe: "Nada muda no ERP sem a aprovação de alguém da equipe." },
      { tipo: "sistema", titulo: "ERP atualizado e alerta no Teams", detalhe: "Depois da aprovação o ERP é atualizado, com alerta no Teams e resumo no fim do dia." },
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
      { tipo: "entrada", titulo: "Carro comprado em leilão", detalhe: "Cada carro arrematado em leilão entra no processo da loja." },
      { tipo: "ia", titulo: "Agente cadastra o carro", detalhe: "Um agente faz o cadastro de cada carro comprado em leilão." },
      { tipo: "sistema", titulo: "Estoque nos dois sistemas", detalhe: "O estoque fica atualizado nos dois sistemas que a loja usa." },
      { tipo: "ia", titulo: "Relatório de receita e cobrança", detalhe: "Todo dia sai o relatório de receita e a cobrança, incluindo a de quilometragem excedente." },
      { tipo: "equipe", titulo: "Consultores no placar e no funil", detalhe: "Cada consultor aparece no placar e no funil, com o WhatsApp dentro do painel." },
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
      { tipo: "entrada", titulo: "Cliente pergunta no marketplace", detalhe: "A pergunta chega pelo Mercado Livre, pela Shopee ou pela Magalu." },
      { tipo: "ia", titulo: "Busca no catálogo de 255 produtos", detalhe: "Procura a resposta no cérebro que tem o catálogo dos 255 produtos da loja." },
      { tipo: "ia", titulo: "Sugere a resposta com a fonte", detalhe: "Cita a fonte e avisa quando não sabe o preço ou o estoque." },
      { tipo: "equipe", titulo: "Uma pessoa confirma", detalhe: "Nenhuma resposta sai sem a confirmação de alguém da equipe." },
      { tipo: "sistema", titulo: "Resposta enviada", detalhe: "Depois da confirmação a resposta é enviada. Os alertas chegam no Telegram." },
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
      { tipo: "entrada", titulo: "Dados de cada unidade", detalhe: "Os números de cada unidade da clínica entram no painel." },
      { tipo: "ia", titulo: "Calcula faltas, cancelamentos e ocupação", detalhe: "Faltas, cancelamentos e ocupação calculados unidade por unidade." },
      { tipo: "ia", titulo: "Mede a receita perdida", detalhe: "Mostra quanto cada unidade deixou de faturar com faltas e cancelamentos." },
      { tipo: "sistema", titulo: "Painel por unidade e profissional", detalhe: "Indicadores financeiros por unidade e resultado por profissional, na mesma tela." },
      { tipo: "equipe", titulo: "Gestão pergunta no chat", detalhe: "O chat responde à gestão e cita a fonte de cada resposta." },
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
      { tipo: "entrada", titulo: "Processos de busca e apreensão", detalhe: "Os processos de busca e apreensão são acompanhados no sistema judicial." },
      { tipo: "ia", titulo: "Monta a fila do dia", detalhe: "Todo dia sai a fila dos processos que precisam de acompanhamento." },
      { tipo: "ia", titulo: "Resumo diário para cada pessoa", detalhe: "Cada pessoa do escritório recebe o próprio resumo do dia." },
      { tipo: "sistema", titulo: "Painel com acesso por área", detalhe: "Cada área vê o que é dela, com os casos anteriores no cérebro do escritório." },
      { tipo: "equipe", titulo: "Equipe acompanha cada processo", detalhe: "A equipe segue a fila do dia, processo por processo." },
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
      { tipo: "entrada", titulo: "CRM e financeiro, só leitura", detalhe: "O CRM e o sistema financeiro são conectados só para leitura." },
      { tipo: "ia", titulo: "Calcula a comissão", detalhe: "Um motor de cálculo apura a comissão de cada venda." },
      { tipo: "sistema", titulo: "Painel de vendas da diretoria", detalhe: "A diretoria acompanha as vendas num painel com acesso por perfil." },
      { tipo: "equipe", titulo: "Pergunta em linguagem natural", detalhe: "Qualquer pessoa pergunta ao cérebro da empresa como perguntaria a um colega." },
      { tipo: "ia", titulo: "Responde com os dados da empresa", detalhe: "A resposta vem do que está registrado no cérebro da empresa." },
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
      { tipo: "entrada", titulo: "Meta, Google, Shopify e Klaviyo", detalhe: "Os dados de Meta, Google, Shopify, Google Analytics e Klaviyo entram juntos." },
      { tipo: "ia", titulo: "Ações do dia por campanha", detalhe: "O painel mostra o que fazer em cada campanha, com um detector de oportunidade." },
      { tipo: "ia", titulo: "Criativos a partir da foto real", detalhe: "Todo dia sai um lote de criativos feito a partir da foto real do produto." },
      { tipo: "ia", titulo: "Textos para cada país", detalhe: "Os textos saem escritos para cada país onde a loja vende." },
      { tipo: "equipe", titulo: "Nada sai sem aprovação", detalhe: "Os textos só são publicados depois da aprovação da equipe." },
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
      { tipo: "entrada", titulo: "Conhecimento da equipe", detalhe: "O que a equipe de comunicação sabe é reunido num lugar só." },
      { tipo: "sistema", titulo: "Base de conhecimento", detalhe: "Vira uma base de conhecimento que a equipe consulta." },
      { tipo: "ia", titulo: "Ferramentas de IA consultam a base", detalhe: "As ferramentas de IA que a equipe já usa passam a ler essa base." },
      { tipo: "equipe", titulo: "Painel para cada pessoa", detalhe: "Cada pessoa da comunicação tem o próprio painel." },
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
      { tipo: "entrada", titulo: "CRM da empresa", detalhe: "O painel se conecta ao CRM que a empresa já usa." },
      { tipo: "sistema", titulo: "Painel que lê o CRM", detalhe: "O painel mostra o que está no CRM, sem ninguém copiar dado." },
      { tipo: "equipe", titulo: "Equipe pergunta", detalhe: "Qualquer pessoa da empresa faz a pergunta com as próprias palavras." },
      { tipo: "ia", titulo: "Segundo cérebro responde", detalhe: "A resposta vem do segundo cérebro da empresa." },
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
      { tipo: "entrada", titulo: "Identidade de cada produto", detalhe: "Cada produto tem a própria identidade visual." },
      { tipo: "ia", titulo: "Cria carrossel e criativo", detalhe: "O estúdio de criação monta carrosséis e criativos." },
      { tipo: "sistema", titulo: "Peça pronta, sem designer por peça", detalhe: "Cada peça sai na identidade do produto, sem depender de designer para cada uma." },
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
      { tipo: "entrada", titulo: "Conhecimento da consultoria", detalhe: "O que a consultoria sabe entra no painel." },
      { tipo: "ia", titulo: "Cérebro da consultoria", detalhe: "Vira o cérebro da consultoria, que a equipe consulta." },
      { tipo: "sistema", titulo: "CRM dentro do painel", detalhe: "O CRM fica dentro do mesmo painel." },
      { tipo: "equipe", titulo: "Equipe usa no dia a dia", detalhe: "O CRM dentro do painel já está em uso pela equipe." },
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
