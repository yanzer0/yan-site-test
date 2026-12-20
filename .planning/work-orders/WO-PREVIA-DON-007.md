---
work_order: WO-PREVIA-DON-007
created: 2026-12-20
updated: 2026-12-20
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-20
definition_source: pedido do Yan em 20/12/2026 (transicao de cor mais leve no celular, commit 8fe8790 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: c72a2a7
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-007.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-06, PDN-07]
  stop_when: [PDN-06, PDN-07]
  passed_acceptance_ids: [PDN-06, PDN-07]
---
# Prévia da DON: transição de cor mais leve

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 8fe8790 do repo da DON (o corte de cor desliza com transform em vez de clip-path, sem travar no celular). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.

Fechamento (20/12/2026): release 7113c8e0bb87 saudavel na VPS. /previa-don 200 com noindex; os 121 arquivos da previa responderam 200.
