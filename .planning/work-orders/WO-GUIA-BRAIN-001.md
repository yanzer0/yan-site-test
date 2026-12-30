---
work_order: WO-GUIA-BRAIN-001
created: 2026-12-30
updated: 2026-12-30
status: done
classe: conteudo
risco: baixo
central_branch: feat/guia-brain
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-30
definition_source: pedido do Yan em 30/12/2026, todo post acompanha um guia grátis na Central; este é o do carrossel da palavra BRAIN
scope_lock:
  version: 1
  base_commit: eacf503
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-BRAIN-001.md
    - public/guia-cerebro-no-claude.html
    - src/app/guia-cerebro-no-claude/**
    - src/app/brain/**
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/guia-cerebro-no-claude.html, src/app/guia-cerebro-no-claude/route.ts, src/app/brain/route.ts, src/lib/guias/catalogo.ts, src/middleware.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-cerebro-no-claude, GET /brain]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [GBR-01, GBR-02, GBR-03]
  stop_when: [GBR-01, GBR-02, GBR-03]
  passed_acceptance_ids: [GBR-01, GBR-02, GBR-03]
---
# Guia do cérebro no Claude

Objetivo: publicar o guia do carrossel BRAIN em /guia-cerebro-no-claude, com atalho /brain, protegido pelo cadastro.

- GBR-01: catálogo, rotas e middleware resolvem o guia; tests/guias verde com as contagens novas.
- GBR-02: build de produção sem erro e smoke da VPS cobrindo os caminhos novos.
- GBR-03: em produção, sem sessão o guia redireciona ao cadastro.


Evidência (30/12): 383 testes verdes; release ed0dbae34643 saudável; /guia-cerebro-no-claude e /brain levam ao cadastro sem sessão.
