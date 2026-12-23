---
work_order: WO-PREVIA-DON-014
created: 2026-12-23
updated: 2026-12-23
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-23
definition_source: pedido do Yan de nao travar o scroll nas telas de transicao (commit cbb5282 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: 0e12e99
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-014.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html, GET /previa-don/trajetoria.html, GET /previa-don/alem-do-consultorio.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-08, PDN-09]
  stop_when: [PDN-08, PDN-09]
  passed_acceptance_ids: [PDN-08, PDN-09]
---
# Prévia da DON: transições sem prender o scroll

Objetivo: trocar o build estático em `public/previa-don/` pelo do commit cbb5282 do repo da DON. As três telas de cor com frase rolam junto com a página.

- PDN-08: em produção, nenhuma das três telas fica presa durante a rolagem (0 px), em 1440 e 390 px.
- PDN-09: release saudável na VPS, `/previa-don` com noindex e todos os arquivos da prévia respondendo 200.

Fechamento (23/12/2026): release bb1098bc811f saudavel na VPS. As tres telas prendem 0 px em 1440 e 390 px, noindex presente e os 164 arquivos responderam 200.
