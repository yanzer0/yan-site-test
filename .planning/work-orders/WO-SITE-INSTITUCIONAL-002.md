---
work_order: WO-SITE-INSTITUCIONAL-002
created: 2026-12-16
updated: 2026-12-16
status: done
classe: feature
risco: baixo
central_branch: feat/site-institucional-fatia-1
scope_lock:
  version: 1
  base_commit: 71f4845f1dd4
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-001.md
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-002.md
    - src/app/institucional/**
    - src/components/institucional/**
    - public/institucional/**
    - tests/institucional/**
    - package.json
    - package-lock.json
  architecture_delta:
    production_files: [src/app/institucional/page.tsx, src/app/institucional/institucional.css, src/app/institucional/conteudo.ts, src/components/institucional/Sala.tsx, src/components/institucional/Amanhecer.tsx, src/components/institucional/Enxame.tsx, src/components/institucional/motion/*]
    runtime_dependencies: [gsap@3.15.0]
    public_contracts: [GET /institucional (noindex)]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: []
---
# Site institucional, fatia 1: visual com as peças da Profitize

Objetivo: o Yan achou a fatia 1 crua (16/12) e aprovou trocar o visual por três peças da biblioteca Profitize, com cor e fonte da identidade v2 e a mecânica copiada do código original:

1. Sala do Hook (caixa em perspectiva com as palavras da operação nas paredes, câmera que entra com a rolagem, gás em WebGL2 na parede do fundo) na abertura e na cena das 22h07.
2. Hero do Trami (o painel nasce de trás da paisagem e sai das árvores com a rolagem) no movimento 4, Centralizar.
3. Enxame do Kairo (cursores de agentes montam a seção ao vivo) no movimento 3, Potencializar com IA.

Decisões do Yan em 16/12 que mudam a WO-001: elemento preso na rolagem é bem-vindo (menu e botão importante ao alcance); a página pode brilhar. Continua valendo: copy sem alteração, zero travessão, nenhum nome ou logo de cliente, tela do Painel OS só com captura real (até lá, marcador rotulado), texto no HTML do servidor, um H1, `prefers-reduced-motion`.

Fora: trocar a home, `/diagnostico`, outras seções, migração de SEO, merge do PR.

- AC-01: `/institucional` responde 200 com `noindex`, um H1 só e todo o texto da copy no HTML; testes em `tests/institucional` verdes.
- AC-02: lint dos arquivos da rota e build de produção sem erro.
- AC-03: prévia da Vercel com console sem erro e prints em 1440 e 375; nada rola para o lado no celular.
- AC-04: animação em transform e opacity (o gás desenha num canvas), reduced-motion abre tudo parado; PR 2 atualizado, sem merge.

## Evidências (16/12/2026)

- AC-01: `npx vitest run tests/institucional` 6/6; prévia com `noindex, nofollow` e 1 H1.
- AC-02: `tsc` sem erro nos arquivos da rota, eslint limpo, `npm run build` verde (`/institucional` estática).
- AC-03: prévia `https://yan-site-test-hjstfh0oi-ybotossi-5702s-projects.vercel.app/institucional` (commit 4397d4f) com console sem erro; prints em 1440 e 375 no build de produção local; `scrollWidth == clientWidth` em 375.
- AC-04: movimento só em transform e opacity (gás em canvas); sem JS ou com reduced-motion a `.tem-pecas` não entra e tudo abre plano; PR 2 atualizado, rascunho, sem merge.
