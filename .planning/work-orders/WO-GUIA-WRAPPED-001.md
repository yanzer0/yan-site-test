---
work_order: WO-GUIA-WRAPPED-001
created: 2026-12-03
updated: 2026-12-03
status: completed
classe: conteudo
risco: baixo
central_branch: claude/guia-wrapped-20261203
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-03
definition_source: pedido do Yan em 03/12/2026 ("cria o guia na nossa central de guias") para o Reels do Claude Wrapped, palavra RETROSPECTIVA; fonte em _knowledge/conteudo/guias/guia-claude-wrapped.html no brain
scope_lock:
  version: 1
  base_commit: eba0d3e
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-WRAPPED-001.md
    - public/guia-claude-wrapped.html
    - public/guias/claude-wrapped/**
    - src/app/guia-claude-wrapped/**
    - src/app/retrospectiva/**
    - src/app/wrapped/**
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/guia-claude-wrapped.html, public/guias/claude-wrapped/quadro-1.webp, public/guias/claude-wrapped/quadro-2.webp, public/guias/claude-wrapped/quadro-3.webp, public/guias/claude-wrapped/quadro-4.webp, src/app/guia-claude-wrapped/route.ts, src/app/retrospectiva/route.ts, src/app/wrapped/route.ts, src/lib/guias/catalogo.ts, src/middleware.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-claude-wrapped, GET /retrospectiva, GET /wrapped, GET /guias/claude-wrapped]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [GWR-01, GWR-02, GWR-03]
  stop_when: [GWR-01, GWR-02, GWR-03]
  passed_acceptance_ids: [GWR-01, GWR-02, GWR-03]
---
# Guia RETROSPECTIVA do Claude Wrapped na Central

Objetivo: publicar "A sua retrospectiva do ano com o Claude. Num comando." em `/guia-claude-wrapped`, com atalhos `/retrospectiva` e `/wrapped`, protegido pelo cadastro e listado na Central (categoria Claude e agentes). Instalação e uso da skill de código aberto de @ofelipemart, quatro quadros reais do Wrapped do Yan, checklist, seis etapas e CTA para o Segundo Cérebro a ~25% da página, sem preço.

- GWR-01: `GUIAS` com um item a mais e os cinco caminhos resolvendo para o guia; testes de `tests/guias` com as contagens novas e `tests/guias/claude-wrapped.test.ts`.
- GWR-02: build de produção sem erro e smoke da VPS cobrindo `/guia-claude-wrapped`, `/retrospectiva` e `/wrapped`.
- GWR-03: em produção, sem sessão as portas redirecionam ao cadastro, o HTML servido é igual ao do commit, as quatro imagens respondem 200 e a Central mostra o card.

## Fechamento (03/12/2026)

GWR-01: 367 testes de tests/guias aprovados (claude-wrapped.test.ts incluso). GWR-02: release ceecddab3d72 healthy na VPS (segunda tentativa; a primeira caiu no download da fonte do next/font). GWR-03: sem sessão as cinco portas redirecionam ao cadastro nos dois hosts, as quatro imagens respondem 200 e o SHA-256 do HTML no container é igual ao do commit.
