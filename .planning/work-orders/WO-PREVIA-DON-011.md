---
work_order: WO-PREVIA-DON-011
created: 2026-12-21
updated: 2026-12-21
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-21
definition_source: roteiro editorial da Dra. Daniela enviado pelo Yan em 21/12/2026 (commit 5326173 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: c3ea1c8
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-011.md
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
# Prévia da DON: roteiro editorial da Dra.

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 5326173 do repo da DON (página reorganizada pelo roteiro da Dra. e página nova `trajetoria.html`). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.


Fechamento (21/12/2026): release d53a84ef9f6e saudavel na VPS. /previa-don 200 com noindex, trajetoria.html com noindex, e os 130 arquivos da previa responderam 200.
