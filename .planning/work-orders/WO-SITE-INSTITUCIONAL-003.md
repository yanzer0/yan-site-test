---
work_order: WO-SITE-INSTITUCIONAL-003
created: 2026-12-16
updated: 2026-12-16
status: in_progress
classe: feature
risco: baixo
central_branch: feat/site-institucional-fatia-1
scope_lock:
  version: 1
  base_commit: b504f989168e
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-003.md
    - src/app/institucional/**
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
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: []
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
- AC-04: os cinco itens acima visíveis na prévia; reduced-motion abre tudo parado; PR 2 atualizado, sem merge.
