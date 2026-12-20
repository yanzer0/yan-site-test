---
work_order: WO-PREVIA-DON-001
created: 2026-12-20
updated: 2026-12-20
status: done
classe: conteudo
risco: baixo
central_branch: feat/previa-don
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-20
definition_source: pedido do Yan em 20/12/2026 ("publica a prévia em useinfuser.com/previa-don"), site da DON Clínica Pediátrica (serviço pessoal do Yan)
scope_lock:
  version: 1
  base_commit: 3b5b999
  allowed_write_globs:
    - .planning/work-orders/WO-PREVIA-DON-001.md
    - public/previa-don/**
    - next.config.ts
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/previa-don/**, next.config.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /previa-don, GET /previa-don/privacidade.html]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [PDN-01, PDN-02, PDN-03]
  stop_when: [PDN-01, PDN-02, PDN-03]
  passed_acceptance_ids: [PDN-01, PDN-02, PDN-03]
---
# Prévia do site da DON em /previa-don

Objetivo: servir o build estático do site da DON Clínica Pediátrica (Vite, base `/previa-don/`, gerado de `C:\dev\don-clinica-pediatrica\site`) em `useinfuser.com/previa-don`, fora dos buscadores. Sai do ar quando o site ganhar domínio próprio.

- PDN-01: `/previa-don` reescreve para `public/previa-don/index.html`; a página e os arquivos dela respondem com `X-Robots-Tag: noindex, nofollow` e o HTML tem `meta robots noindex`.
- PDN-02: build de produção sem erro e smoke da VPS cobrindo `/previa-don`.
- PDN-03: em produção, `/previa-don` responde 200, carrega CSS, JS, imagens e vídeos sem 404, e o link da política de privacidade abre.

Fechamento (20/12/2026): releases b67d9f4c8a50 e 6bcd0e5042cf saudaveis na VPS; smoke com /previa-don 200; 98 arquivos da previa responderam 200; X-Robots-Tag noindex na pagina e na privacidade; no navegador, 71 imagens sem quebra e o simbolo das transicoes em /previa-don/img.
