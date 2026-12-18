---
work_order: WO-SEO-GUIAS-ABERTOS-001
created: 2026-12-18
updated: 2026-12-18
status: active
classe: seo
risco: medio
central_branch: seo/guias-abertos
scope_lock:
  version: 1
  base_commit: a23becd4bd75
  allowed_write_globs:
    - .planning/work-orders/WO-SEO-GUIAS-ABERTOS-001.md
    - src/lib/guias/catalogo.ts
    - src/middleware.ts
    - src/app/sitemap.ts
    - public/guia-mapeamento-processos.html
    - public/guia-reforma-tributaria.html
    - public/guia-planilhas-com-claude.html
    - public/guia-claude-na-reuniao.html
    - public/guia-clickup.html
    - tests/seo/**
    - tests/guias/**
    - deploy/vps/smoke.mjs
  architecture_delta:
    production_files: [src/lib/guias/catalogo.ts, src/middleware.ts, src/app/sitemap.ts, public/guia-mapeamento-processos.html, public/guia-reforma-tributaria.html, public/guia-planilhas-com-claude.html, public/guia-claude-na-reuniao.html, public/guia-clickup.html]
    runtime_dependencies: []
    public_contracts: [/sitemap.xml, leitura sem cadastro de cinco guias]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: []
---
# Cinco guias de empresa abertos para o Google

Decisão do Yan em 18/12: abrir ao Google os guias de assunto de empresa, que levam ao diagnóstico. Hoje os 71 guias do catálogo e a central exigem cadastro e saem com `noindex, nofollow`, então o Google não lê nenhum.

Abertos: `mapeamento-processos`, `reforma-tributaria`, `planilhas-com-claude`, `claude-na-reuniao` e `clickup`. Ficam fechados a série 30 skills, os guias de criação (motion, edição, foto, imagem), os de modelo específico e a central. Abrir significa ler sem cadastro, também para quem chega pelo Instagram.

## Critérios

- AC-01: sem cookie de sessão, os cinco guias respondem 200 nos caminhos oficiais, sem redirecionamento ao cadastro e sem `X-Robots-Tag` de noindex. Um guia fechado sem cookie continua com 307 para `/guias/acesso` e noindex. Teste em `tests/guias`.
- AC-02: cada um dos cinco tem `rel="canonical"` e `og:url` apontando para o caminho oficial em `https://useinfuser.com`.
- AC-03: o `/sitemap.xml` passa a listar os cinco caminhos oficiais e continua sem a central e sem guia fechado.
- AC-04: testes e build verdes, deploy saudável e conferência no ar dos três primeiros critérios.
