---
work_order: WO-PREVIA-DON-010
created: 2026-12-20
updated: 2026-12-20
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-20
definition_source: pedido do Yan em 21/12/2026 (neonatologia embaixo do nome da Dra, commit 1f715fb no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: 5d5d734
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-010.md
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
# Prévia da DON: neonatologia embaixo do nome

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 1f715fb do repo da DON (neonatologia incluída embaixo do nome, a pedido da Dra.). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.

Fechamento (21/12/2026): release 6be7aec6f670 saudavel na VPS. /previa-don 200 com noindex; os 121 arquivos da previa responderam 200 (entre.webp na segunda checagem, a primeira caiu por conexao).
