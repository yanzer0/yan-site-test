---
work_order: WO-SITE-INSTITUCIONAL-003
created: 2026-12-16
updated: 2026-12-17
status: done
classe: feature
risco: baixo
central_branch: feat/site-institucional-fatia-1
scope_lock:
  version: 1
  base_commit: b504f989168e
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-003.md
    - src/app/institucional/**
    - src/app/layout.tsx
    - src/components/institucional/**
    - public/institucional/**
    - tests/institucional/**
    - package.json
    - package-lock.json
  architecture_delta:
    production_files: [src/app/institucional/*, src/components/institucional/**]
    runtime_dependencies: [gsap@3.15.0]
    public_contracts: [GET /institucional (noindex)]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16, AC-17, AC-18, AC-19, AC-20, AC-21, AC-22, AC-23, AC-24, AC-25, AC-26, AC-27, AC-28, AC-29, AC-30, AC-31, AC-32, AC-33, AC-34, AC-35, AC-36, AC-37, AC-38, AC-39, AC-40, AC-41, AC-42, AC-43, AC-44, AC-45, AC-46, AC-47, AC-48, AC-49]
  stop_when: [AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16, AC-17, AC-18, AC-19, AC-20, AC-21, AC-22, AC-23, AC-24, AC-25, AC-26, AC-27, AC-28, AC-29, AC-30, AC-31, AC-32, AC-33, AC-34, AC-35, AC-36, AC-37, AC-38, AC-39, AC-40, AC-41, AC-42, AC-43, AC-44, AC-45, AC-46, AC-47, AC-48, AC-49]
  passed_acceptance_ids: [AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15, AC-16, AC-17, AC-18, AC-19, AC-20, AC-21, AC-22, AC-23, AC-24, AC-25, AC-26, AC-27]
---
# Site institucional, fatia 1, rodada 3: enxame na rolagem, paisagem do Codex e mais peças da Profitize

Pedido do Yan em 16/12, depois de ver a prévia da rodada 2:

1. Tirar a barra dos agentes ("9 agentes, Montar de novo") do movimento 3.
2. Corrigir a caixa de seleção que fica fora do lugar quando o bloco da tela é arrastado.
3. O enxame anda com a rolagem: a seção prende e os agentes só trabalham enquanto a pessoa rola, para ninguém passar com a seção pela metade.
4. A paisagem do movimento 4 tem um corte entre o teal e a foto: emendar, com paisagem gerada pelo Codex na paleta v2.
5. Nada de SVG desenhado à mão: imagem gerada pelo Codex e componentes da Profitize (cópias liberadas pelo Yan).

Continua valendo: copy sem alteração, zero travessão, nenhum nome ou logo de cliente, tela do Painel OS só com captura real (até lá, marcador rotulado), texto no HTML do servidor, um H1, `prefers-reduced-motion`, sem merge e sem produção.

- AC-01: `/institucional` responde 200 com `noindex`, um H1 só e todo o texto da copy no HTML; testes em `tests/institucional` verdes.
- AC-02: lint dos arquivos da rota e build de produção sem erro.
- AC-03: prévia da Vercel com console sem erro e prints em 1440 e 375; nada rola para o lado no celular.
- AC-06: a abertura vira o céu em pixel da Ceru (shader, abertura em blocos, saída pela rolagem) com a copy aprovada da abertura, sem a sala, na prévia, em 1440 e 375.
- AC-05: a cena das 22h07 sem metade vazia no desktop e o carrossel das situações passando sozinho, 2 s por card, sem o menu de baixo, na prévia.
- AC-07: rodada 5 na prévia: topo da Taveira & Sodré no lugar da nav; abertura com mais contraste; carrossel que começa a girar ao entrar na tela, sem a legenda de arraste e sem abrir prévia no clique (clicar num card lateral traz ele para a frente); as frases soltas da lateral trocadas por ilustrações do Codex; o indicador dos cinco movimentos centrado e sem sobrepor o conteúdo; contraste da cena das 22h07; movimento 5 já no fundo claro, com texto e card de integrações no mesmo eixo centrado (uma das duas opções do Yan); fecho com a chamada final no estilo da Colina, em 1440 e 375.
- AC-08: rodada 6 na prévia: nenhum vão vazio ao lado ou abaixo do texto (cena, Protocolo, hoje e movimentos); cada ilustração mora na própria seção e nunca aparece por trás do fundo de outra; a esteira de cartões com bolinhas sai e a conversa das 22h07 vira uma peça visual; menos parágrafos na cena e na causa, trocados por elementos visuais com o texto já aprovado; contraste do texto do movimento 4 sobre o horizonte, em 1440 e 375.
- AC-09: rodada 7 na prévia: cena, causa, Protocolo com hoje, Mapear e Redesenhar refeitos com as seções do Ceru (manifesto que acende palavra a palavra, céu que rasga com a linha dos cinco movimentos, abas das situações trocando sozinhas e painel de passos); o carrossel sai e os rádios #sit-N continuam a fonte da situação; do movimento 3 para baixo sem mudança; 1440 e 375 sem vão, sem rolagem lateral, 1 H1, zero travessão.
- AC-10: rodada 8 na prévia: cena centrada sem vão entre título, manifesto e conversa; cartões do dia refeitos com ícone e desfecho em destaque; fecho da cena centrado; Protocolo Catalisador com o nome em destaque, a trilha dos cinco movimentos e escolha de situação que diz o que muda; passos simétricos em painel claro da v2; seções de texto e imagem sem vão no meio; movimento 3 preenchido com agentes gerados no Codex; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-11: rodada 9 na prévia: número de clientes ativos no lugar do marcador; logo com contraste; conversa das 22h07 como print de WhatsApp gerado no Codex, com o texto no HTML; Protocolo com o branco claro, trilha dos cinco movimentos refeita e a frase da escolha sem bolinha; sem os avisos de exemplo fictício; barra antiga dos movimentos de volta e centralizada; cartão do movimento 3 e telas de Mapear e Redesenhar refeitos; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-12: rodada 10 na prévia: títulos e parágrafos sem palavra órfã e com mais largura em tela grande; caixa de exemplo do movimento 5 removida; logo do rodapé mais visível sem mudar o desenho; logo do topo com mais contraste; caixa de chat do hero no modelo do chat do painel Infuser, com perguntas mais específicas; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-13: rodada 11 na prévia: caixa do hero no modelo do composer do chat do painel V2 (origin/master pages/Chat); prova de empresas atendidas removida; título e apoio do hero em menos linhas em tela grande; legal do rodapé sem sobrepor o logo; botão principal na opção 2 (cápsula lime com seta em círculo); 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-14: frase final do fechamento trocada por "Qual processo da sua empresa a gente olha primeiro?" (escolha do Yan), no HTML do servidor e no teste de copy aprovada; zero travessão, 1 H1.
- AC-15: rodada 12 na prévia: no movimento 3 a janela única vira três cards, um por tipo de uso da IA (automação executa, agente prepara, assistente responde), construídos pelo enxame; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão, texto no HTML do servidor.
- AC-16: rodada 13 na prévia: a barra fixa dos cinco movimentos (número grande e os passos) sai da página, como o Yan pediu na rodada 10; nenhum resto dela no HTML do servidor, 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-17: rodada 14 na prévia: os três cards do movimento 3 ganham imagem gerada no Codex (automação, agente, assistente) e o Holo Card da Profitize no hover (inclina e brilha seguindo o cursor, só transform e opacity, parado com reduzir movimento); 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-18: rodada 15 na prévia: a seção "Antes de valer: lado a lado" ganha o comparador arrastável do Kenji (Profitize) entre a rotina antiga e a nova, com imagem gerada no Codex, alça por mouse, toque e teclado (role slider) e dica de arrasto uma vez; o movimento 5 ganha os passos em ciclo da Colina (Profitize) sobre as quatro situações, a frase do movimento 5 de cada uma e só os sistemas dela acesos no card, parando ao clicar e fora da tela. Só transform e opacity, parado com reduzir movimento, 1440 e 375 sem rolagem lateral, 1 H1, zero travessão, todo texto no HTML do servidor.
- AC-19: rodada 16 na prévia: o marcador do movimento 4 dá lugar à captura real da página inicial do Painel OS, tirada pelo Yan no ambiente de demonstração local com a empresa fictícia da casa (sem nome, logo ou texto de cliente), em WebP com texto alternativo; o painel continua subindo atrás da copa, 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-20: rodada 17 na prévia: o movimento 4 mostra só a captura, sem a moldura escura "Painel OS" e sem a caixa de texto do processo; a captura é refeita em resolução dobrada (2x) no ambiente de demonstração e servida em qualidade alta; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-21: rodada 18 na prévia: o print do movimento 4 fica nítido no tamanho em que aparece; a captura é feita em 1440 de largura (2x) para o texto do painel não encolher, guardada sem perda e exibida maior; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-22: rodada 19 na prévia: o movimento 4 volta a usar o print que o Yan tirou (Screenshot_2, 2554 x 1225), em WebP sem perda idêntico pixel a pixel ao original e servido sem reprocessamento; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-23: rodada 20, auditoria mobile na prévia: em 375, 360 e 414 o botão fixo some enquanto um botão da página ou o rodapé estiver na tela (nunca dois botões iguais visíveis), os links do topo têm área de toque de 44 px, sem rolagem lateral, 1 H1, zero travessão, nenhuma copy nova.
- AC-24: rodada 21 na prévia: o print do movimento 4 continua inteiro na página e um toque abre o print em tela cheia; com o celular em pé a imagem aparece deitada ocupando a tela, e virando o celular ela fica na horizontal; fecha pelo botão, pelo Esc ou tocando fora; teclado e leitor de tela funcionam; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-25: rodada 22 na prévia: no celular o movimento 3 se monta sozinho e rápido (textos primeiro, cards depois), sem prender a rolagem; as pílulas dos cinco movimentos saem do celular; a página termina no rodapé, sem faixa vazia; o menu leva às seções O Protocolo, Casos e Dúvidas, que existem no celular e no computador; Casos traz casos reais sem nome nem logo de cliente e abre uma página só de casos; Dúvidas traz perguntas reais de leads com respostas tiradas das fontes da Infuser; 1440 e 375 sem rolagem lateral, 1 H1 por página, zero travessão.
- AC-26: rodada 23 na prévia: as pílulas dos cinco movimentos saem também no computador, sem sobrar espaço vazio ao lado do rasgo; 1440 e 375 sem rolagem lateral, 1 H1, zero travessão.
- AC-27: rodada 24 na prévia: cada caso aberto em /institucional/casos mostra, abaixo das entregas, um fluxograma de cards curtos com a IA destacada, linhas curvas e cantos arredondados; no computador em duas raias horizontais (IA em cima, equipe e sistemas embaixo), no celular em coluna; textos dos cards no HTML do servidor; 1440 e 375 sem rolagem lateral, zero travessão.
- AC-28: rodada 25 na prévia: ao abrir um caso, o fluxo é desenhado por cursores card a card na ordem, com as linhas se ligando aos cards (só transform e opacity, nada sob reduced motion); cards numerados, inclinam sob o mouse como as janelas dos movimentos e viram no clique mostrando o detalhe da etapa; um caso aberto por vez; textos no HTML do servidor; 1440 e 375 sem rolagem lateral, zero travessão.
- AC-29: rodada 26 na prévia: lista de entregas de cada caso numerada na ordem de leitura; cards do fluxo sem número; cada card mostra que vira no clique (dica escrita no card e um aceno de virada no primeiro card ao fim do desenho, só transform e opacity, nada sob reduced motion); textos no HTML do servidor; 1440 e 375 sem rolagem lateral, zero travessão.
- AC-30: rodada 27 na prévia: topo da página de casos com a Esteira do ProfitizeBuild (item já da conta, sem cópia): os 11 casos em duas fileiras que correm em sentidos opostos com a rolagem, cada cartão é o link inteiro para o caso e o abre; só transform, paradas sob reduced motion, cópias fora do leitor de tela e do teclado; textos no HTML do servidor; 1440 e 375 sem rolagem lateral, zero travessão, 1 h1.
- AC-31: rodada 28 na prévia: topo de casos com a paisagem do movimento 4 em camadas (montanhas atrás da esteira, copa na frente da fileira de baixo), cartões da esteira em vidro igual ao painel do rodapé; cartão "O que você recebe" com o Holo Card do ProfitizeBuild (item já da conta, sem cópia), luz movida só por transform e opacity, parado sob reduced motion; nenhuma última linha de 1 a 3 palavras em títulos e parágrafos do site; textos no HTML do servidor; 1440 e 375 sem rolagem lateral, zero travessão, 1 h1.
- AC-32: rodada 29 na prévia: título e linha do topo de casos legíveis sobre o céu (contraste AA), cartões da esteira com fundo de vidro mais escuro, fileira de baixo com a maior parte acima das árvores, mini fluxo com ícones por tipo de etapa no lugar dos pontinhos (aria-hidden, sem texto novo), nenhuma última linha com 1 a 3 palavras nas duas páginas medida em 1440, 2000 e 375; textos no HTML do servidor; sem rolagem lateral, zero travessão, 1 h1.
- AC-33: rodada 30 na prévia: na lista de casos, área, segmento e resumo começam na mesma posição horizontal em todas as linhas (diferença de no máximo 1px) em 1000, 1440 e 2000; nenhuma última linha com 1 a 3 palavras; sem rolagem lateral, zero travessão, 1 h1.
- AC-34: rodada 31 na prévia: no celular (até 899px) o menu do topo vira um botão de ícone que abre um painel com os 3 links e o CTA (aria-expanded, fecha com Esc, toque fora e clique num link; transform e opacity, reduced-motion sem deslocamento); a esteira de casos no celular anda por animação de CSS no compositor, sem leitura de rolagem por quadro e sem desfoque de fundo; nenhum card da esteira com texto sob o rodapé em 320, 375 e 430; sem rolagem lateral, zero travessão, 1 h1.
- AC-35: rodada 32 na prévia: no desktop (641px ou mais) os filtros da lista de casos ficam centralizados na largura da lista; no celular continua a grade 2x2; sem rolagem lateral.
- AC-36: rodada 33 na prévia: em casos, a faixa atrás do topo (altura da barra) fica na cor do cabeçalho verde, sem tarja clara, no desktop e no celular; a pauta segue fixa nas seções claras.
- AC-37: rodada 34 na prévia: as pílulas dos cinco movimentos voltam à direita do rasgo na causa, no computador (1024px ou mais), acendendo com a rolagem; no celular seguem ocultas; sem rolagem lateral.
- AC-38: rodada 34 na prévia: o núcleo das integrações do movimento 5 fica quadrado (126px) e centrado na convergência dos fios durante toda a animação, sem herdar o estilo do card O que você recebe.
- AC-39: rodada 35 na prévia: no movimento 3 os cursores montam a seção sozinhos assim que ela entra na tela, sem depender da rolagem e sem trilho preso, em cerca de 4 s no computador; reduced-motion sem montagem; sem rolagem lateral.
- AC-40: rodada 36 na prévia: ao abrir /institucional aparece a abertura da Área de Clientes, com o mesmo motor lens, os mesmos parâmetros, os mesmos logos e o mesmo CSS, cobrindo a página enquanto ela carrega por baixo; uma vez por sessão; reduced-motion revela o logo direto; sem JS a página não fica coberta.
- AC-41: rodada 36 na prévia: o menu do cabeçalho tem o botão Central Infuser que leva a /central, no computador e no painel do celular, sem quebrar linha nem rolagem lateral.
- AC-42: rodada 37 na prévia: barra de rolagem das páginas do site na identidade v2; o botão Central Infuser abre a Central de verdade (useinfuser.com/central), sem cair no erro de acesso das prévias.
- AC-43: rodada 38 na prévia: a montagem dos cursores (movimento 3) roda sem travar; medido no navegador, sem quadro longo de layout forçado vindo do enxame.
- AC-44: rodada 39 na prévia: as regras :has() que reavaliam a página a cada mudança do enxame saem do caminho dele (situação, barra de rolagem, tela cheia), com a troca de situação, a barra e a tela cheia funcionando igual; layout forçado da montagem medido abaixo do da rodada 38.
- AC-45: publicação autorizada pelo Yan em 17/12: /institucional e /institucional/casos sem noindex (liberadas para o Google), PR 2 na main e no ar em useinfuser.com/institucional pelo deploy da VPS, com smoke da página, dos casos, da home e do /diagnostico.
- AC-46: a abertura do céu (blocos ganhando resolução, texto subindo e a pergunta digitando) só começa quando a entrada da Infuser fecha; com a entrada já vista na sessão ou sem movimento, nada muda.
- AC-47: o link de /institucional gera prévia com imagem no WhatsApp: og:image 1200x630 de até 300 KB feita da própria abertura, URL absoluta em useinfuser.com, título e descrição de Open Graph.
- AC-48: o botão Central Infuser do topo fica numa linha só em toda largura de desktop (a partir de 900 px), sem a barra estourar a tela.
- AC-49: o console do /institucional não mostra mais o aviso de hidratação do React pelos atributos que a página marca no <html> (data-ins, data-entrada, data-tela-cheia), sem mudança visual em desktop e mobile.

Rodada 27 em befd554: AC-30 passou na prévia yan-site-test-br99g94w3 (1440: fileiras andam com a rolagem, cartão da advocacia abriu o caso, 1 h1, sem travessão, scrollWidth 1425; 375: scrollWidth 375). vitest 24/24, build exit 0.

Rodada 26 em 090164d: AC-29 passou na prévia yan-site-test-3f0oe2ut0 (11 listas de entregas numeradas, 0 número nos cards, 50 dicas "Ver detalhe", 1 h1, sem travessão, scrollWidth 1425; 375 conferido no local sem rolagem lateral). vitest 23/23, build exit 0.

Rodada 25 em d01cbab: AC-28 passou na prévia yan-site-test-pfuwbs8co (1440: cursores desenham card a card e as linhas se ligam aos cards, cards viram com o detalhe, abrir a clínica fechou a revenda, 1 h1, sem travessão, scrollWidth 1425; 375 verificado no local, sem rolagem lateral). vitest 22/22, build exit 0.
- AC-04: os cinco itens acima visíveis na prévia; reduced-motion abre tudo parado; PR 2 atualizado, sem merge.

## Evidência (16/12)

- Commit `4c3dbf5` na branch, prévia `https://yan-site-test-52o4cz3dr-ybotossi-5702s-projects.vercel.app/institucional` com status Vercel success.
- AC-01: prévia com `noindex, nofollow` e um H1; `npx vitest run tests/institucional` 6 de 6; zero travessão nos arquivos da rota.
- AC-02: eslint da rota com 0 erros (7 avisos: `<img>` e dois do componente da Profitize copiado letra por letra); `npm run build` passou.
- AC-03: console sem erro na prévia; 1440 e 375 conferidos no navegador, `scrollWidth` igual à largura da tela no celular.
- AC-04: barra removida; enxame preso no trilho (top 0 durante a rolagem) e montando conforme rola (1, 4, 7, 9 camadas, pronta só no fim); caixas alinhadas ao texto; amanhecer sem corte, com fundo e copa do Codex; movimento 5 com o card de integrações do Trami; seletor de situações com o Glassy Coverflow e quatro ilustrações do Codex; esteira (Profitize, cópia gasta) com as palavras da operação.
- Limite: reduced-motion conferido pelo caminho do código (`Pecas.tsx` não inicia motion; integrações desenhadas paradas), não por emulação no navegador.
- Causa do sticky que não prendia: o filho sticky fica preso à caixa de conteúdo do pai, e o trilho usava padding-bottom; virou um `::after` com a altura da pista.

## Ajuste 16/12 tarde

Pedido do Yan: a metade direita da cena das 22h07 vazia "não rola"; o carrossel das situações passa sozinho ao chegar na seção, 2 s por card, sem o menu de baixo. Feito: cena em duas colunas com ilustração do Codex (`public/institucional/cena/`), autoplay de 2 s ligado por IntersectionObserver, dock escondido. Testes 6/6, lint 0 erros, build ok. A troca da abertura espera a escolha do Yan entre Lavri, Bilda e Ceru.

AC-05 conferido na prévia `a64fea9` (https://yan-site-test-k9doohm8f-ybotossi-5702s-projects.vercel.app/institucional): ilustração da cena carrega, carrossel troca a cada 2 s e marca a situação, dock escondido, console sem erro.

## Ajuste 16/12 noite

Yan escolheu a Ceru para a abertura. Pegar a Ceru custou 1 cópia (restam 10 de 15).

AC-06 conferido na prévia `7658fa9` (https://yan-site-test-p3g7qtz0j-ybotossi-5702s-projects.vercel.app/institucional): céu em pixel com WebGL, vídeo tocando, 1 H1, noindex, sem rolagem lateral, console sem erro; 375 conferido no local. Testes 6/6, lint 0 erros, build ok. Vídeo e pôster do céu são os da demo da Ceru, recoloridos pelo shader.

## Rodada 5 (16/12 noite)

Pedido do Yan com 10 prints: trocar o menu por um da Profitize, contraste da abertura e da cena, carrossel sem atraso, sem legenda de arraste e sem prévia no clique, nada de frases soltas na lateral, indicador do Protocolo centrado, movimento 5 já claro, integrações ao lado do texto e uma chamada final dedicada. Cópias: topo da Taveira & Sodré e fecho da Colina, 1 cada (restam 8 de 15).

AC-07 conferido. Local (dev, 1440 e 375): topo da Taveira transparente na abertura, vira barra e some ao descer; abertura e cena com véu escuro atrás do texto; carrossel gira 0,6 s depois de aparecer, clique no centro não abre nada e clique na lateral traz o card para a frente, legenda de arraste removida; palco de palavras removido e trocado por 5 ilustrações do Codex em quadro fixo (causa, hoje, m1, m2, val), sem quadro no carrossel; indicador numa linha centrada sob o topo (medido: 367 a 1057 px numa tela de 1425); m5 com papel próprio desde a entrada e texto centrado sobre o card; fecho da Colina com paisagem do Codex, painel de vidro, marca gigante atrás da colina e linha legal sem dado inventado. 1 H1, sem rolagem lateral em 375, zero travessão, console sem erro nesta carga. Testes 6/6, lint 0 erros, build ok. Prévia `8e12546` (https://yan-site-test-5basbadcx-ybotossi-5702s-projects.vercel.app/institucional): noindex, 1 H1, topo, 5 quadros e fecho no HTML, as 7 imagens respondem 200, console sem erro.

## Rodada 6 (16/12 noite)

Pedido do Yan com 7 prints: vãos vazios na cena, no Protocolo e no hoje; a imagem da causa surgindo por trás do fundo da cena; texto demais na causa; a esteira de cartões com bolinhas genérica e por cima da imagem; contraste do texto do movimento 4 no horizonte.

Evidência AC-08 (commits 7cdc71e e o fix seguinte): quadro fixo removido, cada ilustração dentro da própria seção em grade texto e imagem centrada (causa, hoje, m1, m2, val); cena com foto sem sticky e a conversa das 22h07 sobreposta ao canto; esteira apagada (Esteira.tsx e motion/esteira.ts); causa em dois cartões; Protocolo com texto e carrossel lado a lado; recebe do m4 em vidro escuro. Local 1440 e 375: 1 H1, sem rolagem lateral, zero travessão, console sem erro; vitest 6/6, tsc e eslint sem erro, build ok; prévia Vercel success.

## Rodada 7 (16/12 noite)

Yan aprovou a abertura e do movimento 3 para baixo. Reprovou cena, causa, Protocolo, hoje, Mapear e Redesenhar (sem hierarquia, soltas, sem contexto) e escolheu a opção 1: seções do Ceru (manifesto, pesquisa, recursos e como), sem o carrossel.

Evidência AC-09 (commit ec02188): cena como manifesto que acende palavra a palavra ao lado da conversa das 22h07, o dia em três cartões e o fecho forte, foto da cena removida; causa no painel do céu que rasga (shader do Ceru, noite rasgando no amanhecer) com os dois cartões empilhados, o cartão da ordem e os cinco movimentos acendendo conforme o rasgo abre; Protocolo e hoje em abas das quatro situações (rádios #sit-N seguem a fonte), trocando a cada 6 s com barra de tempo e parando no clique ou teclado, foto da situação e cartão do hoje (no celular o cartão vai para baixo da foto); Mapear e Redesenhar como painel de passos com fio que se desenha. Saíram o carrossel (Situacoes.tsx e o coverflow) e os quadros causa e hoje. Rótulos novos das abas: Pedidos, Conferência, Aprovação, Informação. Do movimento 3 para baixo sem mudança. Local 1440 e 375: 1 H1, sem rolagem lateral, zero travessão, console sem erro da página; abas trocaram de sit-1 para sit-3 em 7 s. Vitest 6/6, eslint 0 erros, build ok. Prévia success (https://yan-site-test-9qys8u48a-ybotossi-5702s-projects.vercel.app/institucional): noindex, 1 H1, frases da cena e da causa no HTML do servidor, sem carrossel.

## Rodada 8 (16/12 noite)

Yan com 8 prints: cartões do dia fracos; vãos na cena e texto do fecho solto à esquerda; texto à esquerda e imagem à direita com vão no meio (val); cartões dos passos com alturas diferentes e fundo escuro (pediu o claro da v2); movimento 3 aprovado mas vazio (agentes gerados no Codex, componentes da Profitize só com escolha dele); abas do Protocolo estranhas, o nome do Protocolo sem destaque e sem dizer o que muda ao trocar de situação.

Evidência AC-10 (commit 1586cce): cena numa coluna centrada (título, manifesto e conversa lado a lado, dia, fecho centrado); cartões do dia com ilustração do Codex, texto e desfecho em destaque, mesma altura; cartões da causa com ilustração do Codex (empilhada no celular); Protocolo com o nome em display, a trilha dos cinco movimentos com a IA em lime e a escolha em 2 x 2 de cartões com ícone, rótulo e a fala, mais a frase nova "A situação que você escolher vira o exemplo dos cinco movimentos logo abaixo."; passos em painel claro (paper da v2) com subgrid, telas medidas no mesmo topo e fundo (222 a 336 px); val e movimento 3 em coluna centrada de 1200 px; seis agentes do Codex flutuando no movimento 3 (fila pequena no celular). Local 1680 e 375: 1 H1, sem rolagem lateral, zero travessão. Vitest 6/6, eslint 0 erros, build ok. Prévia success (https://yan-site-test-4grgavcy1-ybotossi-5702s-projects.vercel.app/institucional): noindex, 1 H1, frases no HTML do servidor, imagens novas respondem 200.

## Rodada 9 (16/12 noite)

Pedido do Yan em 9 prints: número real de clientes ativos (14, CRM), logo mais contrastado, conversa virando print de WhatsApp gerado no Codex com nomes fictícios, frase da escolha sem a bolinha, sem avisos de fictício, barra antiga dos movimentos centralizada, cartão do movimento 3, telas de Mapear e Redesenhar, branco do Protocolo e trilha dos movimentos.

Rodada 9 entregue no commit 7df9bbe: vitest 6/6, eslint 0 erros, build ok; 1440 e 375 com 1 H1, zero travessão e sem rolagem lateral.

## Rodada 10 (16/12 noite)

Pedido do Yan com 6 prints: órfãs nos títulos, tirar a caixa do Integrar, logo do rodapé mais visível, mais contraste no logo do topo, chat do hero no modelo do nosso, opções de botões e de texto para o fechamento.

Rodada 10 entregue em 6d9cc62. Prévia https://yan-site-test-ji3wir49n-ybotossi-5702s-projects.vercel.app/institucional conferida: noindex, 1 H1, 6 perguntas no HTML, sem caixa no movimento 5, zero travessão; 1440 e 375 sem rolagem lateral. Botões e frase final aguardam a escolha do Yan.

Rodada 11 entregue em 4cba74a. Prévia https://yan-site-test-9l2x5b4fh-ybotossi-5702s-projects.vercel.app/institucional conferida: noindex, 1 H1, composer V2, sem prova social, 4 botões com seta, legal dentro do painel, zero travessão; 1440 e 375 sem rolagem lateral. Frase final aguarda a escolha do Yan.

Frase final entregue em b8af1a6. A integração Git da Vercel não gerou deploy para a44567e nem b8af1a6; a prévia saiu pela CLI (deploy de prévia, sem produção) em https://yan-site-test-5cfocr5y2-ybotossi-5702s-projects.vercel.app/institucional, conferida: frase nova presente, antiga ausente, noindex, 1 H1, zero travessão.

Rodada 12 entregue em 8fb35d0. Prévia pela CLI https://yan-site-test-8j4x01g8u-ybotossi-5702s-projects.vercel.app/institucional conferida: 3 cards (Automação, Agente, Assistente) no HTML, sem a janela antiga no movimento 3, noindex, 1 H1, zero travessão; 1440 e 375 sem rolagem lateral. A primeira tentativa de deploy falhou no next/font da Vercel e a segunda passou sem mudança de código.

Rodada 13 entregue em 1a23f22. Prévia do Git https://yan-site-test-m0khr6064-ybotossi-5702s-projects.vercel.app/institucional conferida: nenhum .ins-ind no HTML, noindex, 1 H1, zero travessão, 3 cards no movimento 3; 1440 e 375 sem rolagem lateral.

Rodada 14 entregue em 5f60065. Prévia do Git https://yan-site-test-ft9f6obit-ybotossi-5702s-projects.vercel.app/institucional conferida: 3 cards com foto e Holo Card no HTML do servidor, noindex, 1 H1, zero travessão; hover medido em 1440 (rotateX 4,6 e rotateY 6,7, brilho e zoom da foto), 1440 e 375 sem rolagem lateral, enxame termina com os 3 cards prontos.

Rodada 15 entregue em 88a909b. Prévia do Git https://yan-site-test-8ouzxit31-ybotossi-5702s-projects.vercel.app/institucional conferida: 4 passos e 4 frases e o comparador (role slider) no HTML do servidor, noindex, 1 H1, zero travessão; passos giram sozinhos (Pedidos para Conferência em 5,4 s) e param no clique; comparador faz a dica, arrasta e anda pelas teclas; 1440 e 375 sem rolagem lateral.

Correção em f31bddc: a troca de classe do movimento 5 tinha tirado a classe passos da lista dos movimentos 1 e 2 (texto escuro no fundo escuro). Devolvida, com teste; conferida na prévia https://yan-site-test-efdx03izs-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 16 em b792bd2: captura real da página inicial do Painel OS no movimento 4 (empresa fictícia Trama Fina Uniformes, ambiente local), copa rebaixada para o painel aparecer inteiro; conferida na prévia https://yan-site-test-hwlz8eub4-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 17 em 10f4507: captura refeita em 2x (3520 x 1744) e servida em q90, sem a moldura "Painel OS" e sem a caixa de texto do processo; conferida na prévia https://yan-site-test-okdq0458h-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 18 em 131c355: captura em 1440 de largura (2x, 2880 x 1720), WebP sem perda, exibida com 1240 de largura e servida em q95; conferida na prévia https://yan-site-test-oxvghf5gv-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 19 em 2abe8c7: print do Yan (Screenshot_2, 2554 x 1225) em WebP sem perda, servido direto (257366 bytes, igual ao arquivo do repo); conferido na prévia https://yan-site-test-5zunwfn5g-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 20 em 8c0e8f4: auditoria mobile em 375, 360 e 414; botão fixo some no topo e no fim (conferido na prévia https://yan-site-test-nusced0po-ybotossi-5702s-projects.vercel.app/institucional), toque de 44 px nos links do topo, sem rolagem lateral, 1 H1, zero travessão, sem copy nova.

Rodada 21 em c3c5fba: print do movimento 4 abre em tela cheia (botão com aria-label, dialog nativo); em pé a imagem deita e ocupa 375 x 812, deitado ocupa 812 x 375; fecha por X, Esc e toque fora; teclado testado; conferido na prévia https://yan-site-test-n21c2qwmf-ybotossi-5702s-projects.vercel.app/institucional.

Rodada 22 em e051947: celular com o movimento 3 automático (textos antes dos cards, sem prender a rolagem), sem as pílulas dos cinco movimentos, página terminando no rodapé; seções Casos (template Margem) e Dúvidas (template Tona) no celular e no computador; página /institucional/casos com 11 casos anonimizados; menu salta direto para a seção; 19 testes verdes, build ok; conferido na prévia https://yan-site-test-rh2feii81-ybotossi-5702s-projects.vercel.app/institucional em 375 e 1440, sem rolagem lateral, 1 H1 por página, zero travessão.

Rodadas 23 e 24 em 20c5100 e d68de70: pílulas dos cinco movimentos fora também no computador; cada caso aberto em /institucional/casos ganhou um fluxograma de cards curtos, a IA em destaque, linhas curvas medidas no navegador, duas raias no computador e coluna no celular; 20 testes verdes, build ok; conferido na prévia https://yan-site-test-jyr8e7jvm-ybotossi-5702s-projects.vercel.app/institucional/casos em 375 e 1440, sem rolagem lateral, 1 H1, zero travessão.
Rodada 28 em 5663e37: AC-31 passou na prévia yan-site-test-kbklxuw5j (1440: paisagem em camadas, título centralizado, 23 pontos dos cartões da esteira testados e todos abrem o caso, inclusive atrás da copa; 6 cartões O que você recebe; 1 h1, sem travessão, scrollWidth 1425; 375: scrollWidth 375 nas duas páginas; medição local de órfãs zerada em 1440 e 375). vitest 26/26, build exit 0.

Rodada 29 em c7e26a4: topo de casos com mais contraste (vidro mais escuro, halo atras do titulo), fileira de baixo 96% acima das arvores em 1440, mini fluxo com icones no lugar dos pontinhos, regra sem orfa (ultima linha com 4+ palavras ou cheia) em 375, 1000, 1440 e 2000, CTA do topo sem quebra. Vitest 27/27, build ok, previa yan-site-test-186dc2afi.

Rodada 30 em 2e385ad: lista de casos com trilhas fixas (area, segmento e resumo com 0px de diferenca entre linhas em 1000, 1440 e 1611), cards do fluxo sem sobreposicao (rotulo da raia no topo da faixa, cola do SemOrfas nao alarga mais a caixa nem deixa linha de cima menor que a ultima). Vitest 27/27, build ok, previa yan-site-test-7latgt4cr.

Rodada 31 em 5ea4ca6: menu de icone no celular (abre e fecha com Esc na previa), esteira por animacao de CSS no toque e sem desfoque de fundo, cards com altura do texto (nenhum resumo sob o rodape em 320, 375 e 430), pauta fixa atras do conteudo em casos, filtros em grade 2x2 sem estouro em 320. Vitest 28/28, build ok, previa yan-site-test-obymg15s7. Travamento ao rolar nao medido em aparelho fisico.

Rodada 32 em 310087c: filtros de casos centralizados no desktop (283px de cada lado em 1636), grade 2x2 mantida no celular, sem rolagem lateral. Vitest 28/28, build ok, previa yan-site-test-qlt3pqzwr.

Rodadas 33 e 34 em 7f94506, 8e9d591 e d7f96f5: faixa atras do topo de casos na cor do cabecalho; pilulas dos cinco movimentos de volta a direita do rasgo no computador (5 itens, acendem com a rolagem); nucleo das integracoes renomeado para itg__hub--chega, quadrado de 126px durante a animacao (a classe recebe colidia com o card O que voce recebe da rodada 29). Vitest 28/28, build ok, previa yan-site-test-4d6cw1m0x.

Rodada 35 em 4275cf7: cursores do movimento 3 montam a secao sozinhos ao entrar na tela, 4x o tempo real no computador e 3x no celular; trilho de rolagem e pin removidos (trilho passou de 170svh extra para a altura da secao). Previa yan-site-test-3pqhjegr6: pronta em 2,1 s a 1600 px e 4,7 s a 375 px, sem rolagem lateral, 1 h1. Vitest 28/28, build ok.

Rodada 36 em b3e26da (+ ajuste de altura): abertura da Área de Clientes portada com o motor lens copiado do pacote do infuser-mcp (f330c37c7), mesmos parâmetros, logos e CSS; na prévia o ícone assenta em 2,4s, o logo completo aparece (340px) e a camada sai em 3,6s; visita repetida na sessão não vê; botão Central Infuser (/central) no topo e no painel do celular, sem rolagem lateral, 1 H1, vitest 30/30, build ok.

Rodada 37 em a42e58c: barra de rolagem v2 (trilho #0b2420, pílula teal #2fa084, lime no hover) lida do navegador na prévia; botão Central Infuser aponta para https://useinfuser.com/central porque a Central depende de GUIAS_ACCESS_SECRET, ausente na Vercel; vitest 30/30, build ok.

Rodada 38 em 2c0331c: lag dos cursores. Medido na prévia (1440, painel a 30 Hz): p95 do quadro durante a montagem de 150 ms para 68 ms; layout forçado por leitura do JS de ~1,6 s para ~60 ms em 5 s. Correções: posições de letras e camadas medidas uma vez, início por IntersectionObserver, tweens sem leitura de estilo, :has do enxame trocado por classe, divisão e junção de letras em uma mutação. Resíduo: regras :has do CSS global do site (componentes shadcn) ainda reavaliam a cada mudança do DOM; removê-las no navegador cortou mais ~50%; fora do escopo desta WO.

Rodada 39 em c88743e: as regras :has() que tinham como sujeito um ancestral do enxame (html:has(.ins) da barra de rolagem, html:has(.tela-cheia[open]) e .ins:has(#sit-N:checked) das situações) viraram atributos (html[data-ins] por MarcaHtml.tsx, html[data-tela-cheia] por PrintTelaCheia.tsx, .ins[data-situacao] espelhado do radio por Pecas.tsx); sem JS as regras :has das situações seguem num <style> dentro de <noscript>. Medido na prévia ylir2bla6 (1440): layout forçado da montagem 0 ms em 5 s (rodada 38: 700 a 900), p95 32 ms, 1 quadro acima de 50 ms (o salto de rolagem do teste); celular 375: montagem completa em 9,2 s, forçado 0. Troca de situação, barra e tela cheia conferidas no navegador. As :has do CSS global (shadcn) ficaram como estão: sem as nossas, o custo delas sumiu na medição.

Publicação em 17/12, autorizada pelo Yan: noindex retirado em 6384503, PR 2 na main em 33838bd e deploy da VPS com a linha "useinfuser-site release 33838bd3fee1 is healthy". Smoke: /institucional, /institucional/casos, / e /diagnostico respondem 200 em useinfuser.com, sem noindex e com um H1 cada; no navegador, a montagem dos cursores termina em 4,2 s com 0 ms de layout forçado, sem imagem quebrada. O erro "An unknown error occurred when fetching the script" do console aparece também na home antiga, então não é desta página.

Rodada de 17/12 em b294bf6 (AC-46 e AC-47), no ar pelo deploy da VPS com "useinfuser-site release b294bf6ac11a is healthy". Abertura: em useinfuser.com, sessão nova, a entrada fecha em 3,7 s e o texto do céu aparece em 4,0 s; com a entrada já vista o céu abre direto. Prévia: og:image https://useinfuser.com/institucional/og.jpg responde 200, image/jpeg, 1200x630, 107 KB, capturada da própria abertura; og:title, og:description, og:url e twitter:card presentes. 33/33 testes.

Rodada de 18/12 em 294c615 (AC-48), no ar com "useinfuser-site release 294c615deb8e is healthy". Causa: a regra anti-órfã `.ins :is(..., a, ...) { text-wrap: balance }` (especificidade 0,1,1) reativava a quebra por cima do `white-space: nowrap` do botão (0,1,0), e a coluna 1fr da direita ficava estreita abaixo de uns 1390 px. Correção: `.topo .topo__central { text-wrap: nowrap; flex-shrink: 0 }`, colunas da barra em `minmax(max-content, 1fr) auto minmax(max-content, 1fr)` e o menu do celular passa a valer abaixo de 1100 px. Medido: 1100, 1340 e 1440 px com o botão em uma linha e a barra sem estourar, no topo e solta; 1050 px abre o menu com o botão em uma linha; useinfuser.com em 1340 px com uma linha. 33/33 testes.

Rodada de 18/12 em ef052ac (AC-49), no ar com "useinfuser-site release ef052acd524a is healthy". `suppressHydrationWarning` no <html> do layout raiz, que vale só para os atributos do próprio <html>; nada de CSS ou markup mudou. Medido no servidor local: primeira visita (entrada aberta) e segunda visita (entrada vista) sem aviso novo de hidratação, selo de erro do Next sumiu, 375 px sem estouro e tela igual. /institucional, / e /diagnostico respondem 200 no ar. 33/33 testes.
