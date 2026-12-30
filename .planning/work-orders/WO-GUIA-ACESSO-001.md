---
work_order: WO-GUIA-ACESSO-001
created: 2026-12-30
updated: 2026-12-30
status: done
classe: conteudo
risco: baixo
central_branch: feat/guia-acesso
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-30
definition_source: pedido do Yan em 30/12/2026, todo post acompanha um guia grátis na Central; este é o do carrossel da palavra ACESSO
scope_lock:
  version: 1
  base_commit: 3a2397e
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-ACESSO-001.md
    - public/guia-revisao-de-acessos.html
    - src/app/guia-revisao-de-acessos/**
    - src/app/acesso/**
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/guia-revisao-de-acessos.html, src/app/guia-revisao-de-acessos/route.ts, src/app/acesso/route.ts, src/lib/guias/catalogo.ts, src/middleware.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-revisao-de-acessos, GET /acesso]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [GAC-01, GAC-02, GAC-03]
  stop_when: [GAC-01, GAC-02, GAC-03]
  passed_acceptance_ids: [GAC-01, GAC-02, GAC-03]
---
# Guia da revisão de acessos

Objetivo: publicar o guia do carrossel ACESSO em /guia-revisao-de-acessos, com atalho /acesso, protegido pelo cadastro.

- GAC-01: catálogo, rotas e middleware resolvem o guia; tests/guias verde com as contagens novas.
- GAC-02: build de produção sem erro e smoke da VPS cobrindo os caminhos novos.
- GAC-03: em produção, sem sessão o guia redireciona ao cadastro.

Evidência (30/12): 379 testes verdes; release 23aff53dbf54 saudável; /guia-revisao-de-acessos e /acesso respondem 307 ao cadastro sem sessão.
