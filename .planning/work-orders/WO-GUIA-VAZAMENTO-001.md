---
work_order: WO-GUIA-VAZAMENTO-001
created: 2026-12-23
updated: 2026-12-23
status: done
classe: conteudo
risco: baixo
central_branch: feat/guia-vazamento
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-23
definition_source: pedido do Yan em 23/12/2026, entregar a skill auditora de skills a quem comentar VAZAMENTO no reel, com guia na Central
scope_lock:
  version: 1
  base_commit: 059dd55
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-VAZAMENTO-001.md
    - private/central/auditar-skill.zip
    - public/guia-vazamento.html
    - src/app/guia-vazamento/**
    - src/app/vazamento/**
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [private/central/auditar-skill.zip, public/guia-vazamento.html, src/app/guia-vazamento/route.ts, src/app/vazamento/route.ts, src/lib/guias/catalogo.ts, src/middleware.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-vazamento, GET /vazamento, GET /central/baixar/auditar-skill]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [GVZ-01, GVZ-02, GVZ-03]
  stop_when: [GVZ-01, GVZ-02, GVZ-03]
  passed_acceptance_ids: [GVZ-01, GVZ-02, GVZ-03]
---
# Guia VAZAMENTO e pacote da skill auditar-skill na Central

Objetivo: publicar o guia da skill auditora em `/guia-vazamento`, com atalho `/vazamento`, e o pacote `auditar-skill.zip` em Recursos, ambos protegidos pelo cadastro.

- GVZ-01: catálogo, rotas e middleware resolvem o guia e o pacote; `tests/guias` verde com as contagens novas.
- GVZ-02: build de produção sem erro e smoke da VPS cobrindo os caminhos novos.
- GVZ-03: em produção, sem sessão o guia e o download redirecionam ao cadastro.
