---
work_order: WO-GUIA-MUSE-001
created: 2026-12-04
updated: 2026-12-04
status: active
classe: conteudo
risco: baixo
central_branch: guia-muse
scope_lock:
  version: 1
  base_commit: 4d4e673d9e00
  allowed_write_globs:
    - .planning/work-orders/WO-GUIA-MUSE-001.md
    - public/guia-muse.html
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - src/app/guia-muse/**
    - src/app/muse/**
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [public/guia-muse.html, src/lib/guias/catalogo.ts, src/middleware.ts, src/app/guia-muse/route.ts, src/app/muse/route.ts, deploy/vps/smoke.mjs]
    runtime_dependencies: []
    public_contracts: [GET /guia-muse, GET /muse, GET /guias/muse]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03]
  stop_when: [AC-01, AC-02, AC-03]
  passed_acceptance_ids: []
---
# Guia MUSE na Central

Objetivo: publicar o guia "O Muse faz o caminho por você. Você decide até onde ele vai.", entrega dos 5 carrosséis do Muse da Meta (palavra-chave MUSE), em identidade v2 clara, protegido pelo cadastro como os demais. Fonte do conteúdo: teste real de 04/12/2026 (Muse x ChatGPT x Claude numa compra de air fryer) e as telas da conta do Muse. Fora: mudança de layout da Central e da captura; o middleware só ganha as três portas do guia na lista protegida.

- AC-01: `GUIAS` tem 70 itens e `/guia-muse`, `/muse` e `/guias/muse` resolvem para o guia; testes de `tests/guias` verdes com as contagens novas.
- AC-02: build de produção sem erro e smoke da VPS cobrindo `/guia-muse` e `/muse`.
- AC-03: em produção, sem sessão o guia redireciona ao cadastro; com sessão serve o HTML, e a Central mostra 83 itens.
