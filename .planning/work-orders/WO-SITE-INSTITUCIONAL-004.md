---
work_order: WO-SITE-INSTITUCIONAL-004
created: 2026-12-18
updated: 2026-12-18
status: done
classe: performance
risco: baixo
central_branch: perf/institucional-invisivel
scope_lock:
  version: 1
  base_commit: 3e47df947398
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-004.md
    - src/components/institucional/**
    - tests/institucional/**
  architecture_delta:
    production_files: [src/components/institucional/Abertura.tsx, src/components/institucional/Pecas.tsx, src/components/institucional/motion/ceu.ts]
    runtime_dependencies: []
    public_contracts: []
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
---
# Site institucional: ajustes invisíveis de performance (Raio-X Profitize)

Pedido do Yan em 18/12, depois do Raio-X do ProfitizeBuild (LCP 9,2 s e TBT 1,9 s no celular): aplicar só os ajustes que não mudam visual nem animação. A abertura animada fica como está (decisão do Yan). Medição de base em produção, Lighthouse 12 móvel: LCP 9,5 s com 94% de atraso de renderização (o título espera a abertura), TBT 3,6 s, `lens.js` 3,2 s de script.

Fora desta WO: fontes do layout raiz (mudaria o carregamento das outras páginas), GTM depois do load (decisão do Yan pendente), rodapé, sitemap e cookies.

- AC-01: o vídeo do céu (`ceu.mp4`, 586 KB) não baixa mais com o HTML; o download começa quando o céu é montado, e o pôster (primeiro quadro idêntico) cobre até lá.
- AC-02: céu, regulagem do texto, revelação e acendimento continuam iniciando no carregamento; os módulos das seções de baixo (campo, rasgo, abas, enxame, amanhecer, integrações, fecho, inclina, comparador) iniciam quando a seção chega a uma tela de distância. Reduced motion inalterado.
- AC-03: Lighthouse móvel A/B no servidor local, base x branch alternados, 3 pares: TBT mediano não piora e LCP não piora; delta registrado.
- AC-04: tela igual em 1440 e 375 do topo ao fim da página (abertura, céu, cena, rasgo, enxame, amanhecer, integrações, comparador, fecho), console sem erro novo, `tests/institucional` verdes, build ok.

## Evidência (18/12)

- AC-01: no servidor local da branch o vídeo sai com `preload="none"` no HTML; depois da abertura o elemento está com `preload=auto`, `readyState 4` e tocando.
- AC-02: sessão nova em 1440 e 375, rolando seção a seção: rasgo `is-gl`, abas `is-girando`, enxame `monta pronta`, amanhecer `entrou`, integrações acendendo os fios em ciclo, comparador com `--p: 50`, fecho `entrou`. Antes de chegar perto, rasgo, enxame e amanhecer ainda sem iniciar; o campo da cena inicia no carregamento (fica a menos de uma tela).
- AC-03: Lighthouse 12 móvel, servidores `next start` locais (base 3e47df9 na porta 3101, branch na 3102), 6 pares em ordem alternada. TBT por par (branch menos base): -266, -769, -579, -524, -799, -541 ms; mediana 2.922 para 2.277 ms. LCP mediano 6.191 para 4.127 ms; a base caiu três vezes em cerca de 8,4 s e a branch nenhuma (hipótese não provada: menos disputa no início deixa a abertura terminar antes do tempo limite de 5,5 s).
- AC-04: 33/33 em `tests/institucional`, build de produção ok, console sem erro em 1440 e 375, `scrollWidth` 375 no celular. Erros de `tsc` existentes antes (tipos velhos do `.next` e testes de guias) não tocam estes arquivos.
- Limite: medido em máquina local e no navegador do app, não em aparelho físico nem no PageSpeed.

## Publicação (18/12)

Autorizada pelo Yan ("Publicar"). PR 3 integrado por fast-forward: main em d753a12. Deploy na VPS: a primeira execução do `deploy.sh` quebrou no `npm run build` dentro da imagem ("Build failed because of webpack errors") e o site ficou no release anterior, 24bc6dbb3b24. A segunda execução, sem nenhuma mudança, passou: `useinfuser-site release d753a128b4cd is healthy`. O log da primeira não foi guardado inteiro, então a causa não está provada. É o mesmo sintoma do learning do next/font sem acesso à fonte. Smoke `deploy/vps/smoke.mjs` verde; /institucional, /institucional/casos, / e /diagnostico em 200; o HTML de produção sai com `preload="none"` no vídeo; em 375 todas as seções iniciam e a página não rola para o lado. O console mostra um erro de script de terceiros carregado pelo GTM ("An unknown error occurred when fetching the script"), sem relação com esta mudança: o site não registra service worker. A coleta do GA respondeu 200 e o PageView do Pixel disparou.
