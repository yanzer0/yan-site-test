---
work_order: WO-PREDIO-001
status: authorized
central_branch: claude/predio
owner: Claude
authorized_by: Iago
authorized_at: 2026-12-08
scope_lock:
  version: 1
  base_commit: b662ba72cca62dcb2aed0f178ac57dfa12fb3d51
  allowed_write_globs:
    - .planning/work-orders/WO-PREDIO-001.md
    - public/predio.html
    - src/app/predio/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files:
      - public/predio.html
      - src/app/predio/route.ts
    runtime_dependencies: []
    public_contracts:
      - GET /predio responde 200 em text/html
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids:
    - AC-01
    - AC-02
    - AC-03
  stop_when:
    - AC-01
    - AC-02
    - AC-03
  passed_acceptance_ids: []
---

# Work order: pagina de upsell do Predio dos Agentes

## Objetivo

Publicar em `/predio` a pagina de upsell exibida depois da compra do Kit (R$ 67),
que vende o Predio dos Agentes (oferta de R$ 157 no produto A Legiao) pelo link de checkout 1-clique da Hubla.

## Aceites

| ID | Criterio | Evidencia esperada |
|---|---|---|
| AC-01 | `/predio` responde 200 em HTML | Smoke e resposta em producao. |
| AC-02 | Botoes de compra vao para o link 1-clique e a recusa para a area de membros do Kit | Hrefs do HTML publicado. |
| AC-03 | Tracking da casa | Loader do GTM no `<head>` e parametros/`utm_*` repassados aos botoes. |
