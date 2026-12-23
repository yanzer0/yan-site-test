---
work_order: WO-PREVIA-DON-015
created: 2026-12-23
updated: 2026-12-23
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-23
definition_source: seis ajustes de layout marcados pelo Yan em prints (commit b6f82c6 no repo da DON), republicar a previa em useinfuser.com/previa-don
scope_lock:
  version: 1
  base_commit: bb1098b
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-015.md
    - public/previa-don/**
  architecture_delta:
    production_files: [public/previa-don/**]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html, GET /previa-don/trajetoria.html, GET /previa-don/alem-do-consultorio.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-10, PDN-11]
  stop_when: [PDN-10, PDN-11]
  passed_acceptance_ids: [PDN-10, PDN-11]
---
# Prévia da DON: ajustes de layout do Yan

Objetivo: trocar o build estático em `public/previa-don/` pelo do commit b6f82c6 do repo da DON (cenas centralizadas, serviços em bento, botões e números centralizados, curso com hierarquia, fita só nas margens).

- PDN-10: em produção, as sete cenas ficam no centro do quadro e nenhum texto fica sobre a fita, em 1440 e 390 px.
- PDN-11: release saudável na VPS, `/previa-don` com noindex e todos os arquivos da prévia respondendo 200.

Fechamento (23/12/2026): release a17eef633176 saudavel na VPS. Cenas em 50% do quadro em 1440 e 390 px, nenhum texto visivel sobre a fita (no topo ela passa atras do painel opaco), 0 px de scroll preso, noindex presente e 164 arquivos em 200.
