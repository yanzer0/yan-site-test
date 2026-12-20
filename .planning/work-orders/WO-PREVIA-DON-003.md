---
work_order: WO-PREVIA-DON-003
created: 2026-12-20
updated: 2026-12-20
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-20
definition_source: pedido do Yan em 20/12/2026 (segunda rodada mobile do site da DON, commit 65c6899 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: fb9cd18
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-003.md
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
# Prévia da DON: segunda rodada mobile

Objetivo: trocar o build estático em `public/previa-don/` pelo build do commit 65c6899 do repo da DON (hero em coluna centrada com o bebê maior e o card da primeira consulta, frase do manifesto menor, 20+ centrado com as fotos em leque). Rota, cabeçalhos noindex e smoke não mudam.

- PDN-06: o HTML da prévia mantém `meta robots noindex` e o link da política de privacidade em `/previa-don/privacidade.html`.
- PDN-07: em produção, release saudável na VPS, `/previa-don` responde 200 e todos os arquivos da prévia respondem 200.

Fechamento (20/12/2026): primeiro deploy falhou no build do Next (download da fonte do Google), sem trocar o container; o segundo subiu a release 5bdfa606e3a8 saudavel. /previa-don 200 com noindex; os 121 arquivos da previa responderam 200.
