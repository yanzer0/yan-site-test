---
work_order: WO-PREVIA-DON-016
created: 2026-12-23
updated: 2026-12-23
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-23
definition_source: ajustes de layout pedidos pelo Yan em prints (commit 5bb9ea6 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: 058621f
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-016.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html, GET /previa-don/trajetoria.html, GET /previa-don/alem-do-consultorio.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-12, PDN-13]
  stop_when: [PDN-12, PDN-13]
  passed_acceptance_ids: [PDN-12, PDN-13]
---
# Prévia da DON: hero colado, cartões dos programas e textos na largura da coluna

Objetivo: trocar o build estático em `public/previa-don/` pelo do commit 5bb9ea6 do repo da DON.

- PDN-12: em produção, o painel do hero encosta no card da Dra. (0 px de vão) em 1440 e 390 px e os sete itens dos programas aparecem em cartões.
- PDN-13: release saudável na VPS, `/previa-don` com noindex e todos os arquivos da prévia respondendo 200.

Fechamento (23/12/2026): release 3c78aa1b5213 saudavel na VPS. Vao de 0 px entre o hero e o card da Dra. em 1440 e 390 px, sete cartoes no ar, noindex nas quatro paginas e 164 arquivos em 200.
