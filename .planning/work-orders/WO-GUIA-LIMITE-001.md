---
work_order: WO-GUIA-LIMITE-001
created: 2026-12-09
updated: 2026-12-09
status: active
classe: conteudo
risco: baixo
central_branch: guia-limite
scope_lock:
  version: 1
  base_commit: 8240d45cd4be
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-LIMITE-001.md
    - public/guia-limite-do-claude.html
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - src/app/guia-limite-do-claude/**
    - src/app/limite/**
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/guia-limite-do-claude.html, src/lib/guias/catalogo.ts, src/middleware.ts, src/app/guia-limite-do-claude/route.ts, src/app/limite/route.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-limite-do-claude, GET /limite, GET /guias/limite-do-claude]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03]
  stop_when: [AC-01, AC-02, AC-03]
  passed_acceptance_ids: []
---
# Guia LIMITE na Central

Objetivo: publicar o guia "Seu limite do Claude não acaba porque você usa muito", entrega do reel do limite do Claude (palavra-chave LIMITE), em identidade v2 clara, protegido pelo cadastro como os demais. Conteúdo: as quatro mudanças do reel (um chat por tarefa, resumo e chat novo, arquivo uma vez no projeto, modelo do tamanho da tarefa) e o prompt de resumo prometido no CTA. Fora: mudança de layout da Central e da captura; o middleware só ganha as três portas do guia na lista protegida.

- AC-01: `GUIAS` tem 71 itens e `/guia-limite-do-claude`, `/limite` e `/guias/limite-do-claude` resolvem para o guia; testes de `tests/guias` verdes com as contagens novas.
- AC-02: build de produção sem erro e smoke da VPS cobrindo `/guia-limite-do-claude` e `/limite`.
- AC-03: em produção, sem sessão o guia redireciona ao cadastro; com sessão serve o HTML, e a Central mostra 84 itens.
