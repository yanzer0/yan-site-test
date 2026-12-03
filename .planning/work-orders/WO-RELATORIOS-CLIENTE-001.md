---
work_order: WO-RELATORIOS-CLIENTE-001
created: 2026-12-03
updated: 2026-12-03
status: completed
classe: conteudo
risco: baixo
central_branch: claude/relatorios-cliente-20261203
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-03
definition_source: pedido do Yan em 03/12/2026 ("preciso que abra no celular... rode animado como é, correção definitiva"); o anexo .html do relatório mensal ficou preto no WhatsApp do iPhone e não abriu no celular do Daniel (LD Digitais)
scope_lock:
  version: 1
  base_commit: 5d4ee8f
  allowed_write_globs:
    - .planning/work-orders/WO-RELATORIOS-CLIENTE-001.md
    - next.config.ts
    - public/relatorios/**
  architecture_delta:
    production_files: [next.config.ts, public/relatorios/*.html]
    runtime_dependencies: []
    public_contracts: [GET /relatorio/:slug]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [REL-01, REL-02]
  stop_when: [REL-01, REL-02]
  passed_acceptance_ids: [REL-01, REL-02]
---
# Relatório mensal de cliente por link

Objetivo: servir o relatório mensal em stories (HTML self-contained gerado no brain, `_knowledge/templates/relatorio-stories/`) em `/relatorio/<slug>`, para abrir animado no navegador do celular. Slug com sufixo aleatório, `X-Robots-Tag: noindex, nofollow`. Primeiros: os cinco relatórios de novembro (LD Digitais, Prime Traffos, Point Grill, Helukabel PT e EN).

Fora do escopo: login, listagem, analytics.

- REL-01: `npm run build` sem erro.
- REL-02: em produção, as cinco URLs respondem 200 com o mesmo tamanho do arquivo do commit e o cabeçalho noindex.

## Fechamento (03/12/2026)

- REL-01: build de produção feito pelo `deploy/vps/deploy.sh` na VPS, linha `useinfuser-site release 819a689c36a1 is healthy`.
- REL-02: as cinco URLs responderam 200 com bytes iguais aos arquivos do commit e `X-Robots-Tag: noindex, nofollow`; a da LD abriu animada em viewport 375x812, sem erro no console.
