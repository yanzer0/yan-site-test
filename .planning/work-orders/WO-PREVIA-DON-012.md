---
work_order: WO-PREVIA-DON-012
created: 2026-12-21
updated: 2026-12-21
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-21
definition_source: texto novo da apresentacao enviado pela Dra. Daniela em 21/12/2026 (commit 06ca391 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: aeda36a
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-012.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html, GET /previa-don/trajetoria.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-06, PDN-07]
  stop_when: [PDN-06, PDN-07]
  passed_acceptance_ids: [PDN-06, PDN-07]
---
# Prévia da DON: texto novo da apresentação

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 06ca391 do repo da DON (texto novo em "Conheça a Dra. Daniela"). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.



Fechamento (21/12/2026): release 14055f59a9e7 saudavel na VPS. /previa-don 200 com noindex e texto novo no ar, e os 130 arquivos da previa responderam 200.
