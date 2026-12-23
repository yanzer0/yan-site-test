---
work_order: WO-PREVIA-DON-013
created: 2026-12-23
updated: 2026-12-23
status: active
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-23
definition_source: segunda rodada de ajustes da Dra. Daniela, pedida pelo Yan (commit 4c16df1 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: ec00a6d
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-013.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html, GET /previa-don/trajetoria.html, GET /previa-don/alem-do-consultorio.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-06, PDN-07]
  stop_when: [PDN-06, PDN-07]
  passed_acceptance_ids: []
---
# Prévia da DON: segunda rodada da Dra.

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 4c16df1 do repo da DON (capa só com o slogan, passagens, programas com janelas, educação, prints das famílias, página "Além do consultório", trajetória e privacidade). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML das quatro páginas mantém `meta robots noindex` e os links internos apontam para `/previa-don/`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.
