---
work_order: WO-SITE-INSTITUCIONAL-004
created: 2026-12-18
updated: 2026-12-18
status: active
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
  passed_acceptance_ids: []
---
# Site institucional: ajustes invisíveis de performance (Raio-X Profitize)

Pedido do Yan em 18/12, depois do Raio-X do ProfitizeBuild (LCP 9,2 s e TBT 1,9 s no celular): aplicar só os ajustes que não mudam visual nem animação. A abertura animada fica como está (decisão do Yan). Medição de base em produção, Lighthouse 12 móvel: LCP 9,5 s com 94% de atraso de renderização (o título espera a abertura), TBT 3,6 s, `lens.js` 3,2 s de script.

Fora desta WO: fontes do layout raiz (mudaria o carregamento das outras páginas), GTM depois do load (decisão do Yan pendente), rodapé, sitemap e cookies.

- AC-01: o vídeo do céu (`ceu.mp4`, 586 KB) não baixa mais com o HTML; o download começa quando o céu é montado, e o pôster (primeiro quadro idêntico) cobre até lá.
- AC-02: céu, regulagem do texto, revelação e acendimento continuam iniciando no carregamento; os módulos das seções de baixo (campo, rasgo, abas, enxame, amanhecer, integrações, fecho, inclina, comparador) iniciam quando a seção chega a uma tela de distância. Reduced motion inalterado.
- AC-03: Lighthouse móvel A/B no servidor local, base x branch alternados, 3 pares: TBT mediano não piora e LCP não piora; delta registrado.
- AC-04: tela igual em 1440 e 375 do topo ao fim da página (abertura, céu, cena, rasgo, enxame, amanhecer, integrações, comparador, fecho), console sem erro novo, `tests/institucional` verdes, build ok.
