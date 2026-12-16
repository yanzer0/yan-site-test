---
work_order: WO-SITE-INSTITUCIONAL-001
created: 2026-12-16
updated: 2026-12-16
status: active
classe: feature
risco: baixo
central_branch: feat/site-institucional-fatia-1
scope_lock:
  version: 1
  base_commit: bb334bbabcc7
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-INSTITUCIONAL-001.md
    - src/app/institucional/**
    - src/components/institucional/**
    - public/institucional/**
    - tests/institucional/**
  architecture_delta:
    production_files: [src/app/institucional/page.tsx, src/app/institucional/institucional.css, src/app/institucional/conteudo.ts, src/components/institucional/Palco.tsx, src/components/institucional/Integracoes.tsx, src/components/institucional/Rolagem.tsx, public/institucional/logo.svg]
    runtime_dependencies: []
    public_contracts: [GET /institucional (noindex)]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
---
# Site institucional, fatia 1

Objetivo: primeira fatia do site institucional da Infuser numa rota nova com noindex, sem tocar na home. Conteúdo: navegação, abertura, a cena das 22h07, a causa e a seção do Protocolo Catalisador com os cinco movimentos e a validação lado a lado. Conceito "da noite pro dia" da direção de arte, identidade v2, copy aprovada sem alteração. Fonte: `_projetos/site-infuser/` no brain.

Fora: trocar a home, mexer em `/diagnostico`, as outras seções do site e a migração de SEO.

- AC-01: `/institucional` responde 200 com `noindex`, um H1 só e todo o texto da copy no HTML que o servidor entrega; teste em `tests/institucional` verde.
- AC-02: lint e build de produção sem erro.
- AC-03: prévia da Vercel da branch no ar e console sem erro em 1440 e 375.
- AC-04: no celular nada preso na rolagem, animação só em transform e opacity, `prefers-reduced-motion` respeitado; PR aberto sem merge.

## Evidência (16/12)

- AC-01: `npx vitest run tests/institucional` 6/6; na prévia, 1 H1 e `noindex, nofollow`.
- AC-02: lint dos arquivos novos limpo; `npm run build` verde, `/institucional` estática.
- AC-03: prévia `yan-site-test-km9us3ho4-ybotossi-5702s-projects.vercel.app` com status success; console sem erro em 1440 e 375; largura de rolagem 375 em 375.
- AC-04: o Yan decidiu em 16/12 que o botão fixo embaixo no celular fica (menu e botão importante devem ficar ao alcance); o resto está ok (palco fixo desligado, transições só em transform e opacity, bloco de reduced-motion). PR yanzer0/yan-site-test#2 em rascunho, sem merge.
- O componente de integrações ficou dentro de `Palco.tsx`; não existe `Integracoes.tsx` separado.
