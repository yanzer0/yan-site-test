---
work_order: WO-PREVIA-DON-002
created: 2026-12-20
updated: 2026-12-20
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-20
definition_source: pedido do Yan em 20/12/2026 (correcoes mobile do site da DON, commit d64fb0e no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: ce016b4
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-002.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-04, PDN-05]
  stop_when: [PDN-04, PDN-05]
  passed_acceptance_ids: [PDN-04, PDN-05]
---
# Prévia da DON: ajustes mobile

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit d64fb0e do repo da DON (hero sem enfeite sobre o texto, seções centralizadas no celular, fotos do 20+ lado a lado, DON final inteiro, rodapé centralizado). A rota, os cabeçalhos noindex e o smoke da WO-PREVIA-DON-001 não mudam.

- PDN-04: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-05: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.

Fechamento (20/12/2026): release b8de2472ddc5 saudavel na VPS; /previa-don 200 com X-Robots-Tag noindex e meta robots no HTML; os 121 arquivos da previa responderam 200; CSS novo servido.
