---
work_order: WO-SEO-GUIAS-ABERTOS-001
created: 2026-12-18
updated: 2026-12-18
status: done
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
  passed_acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
---
# Cinco guias de empresa abertos para o Google

Decisão do Yan em 18/12: abrir ao Google os guias de assunto de empresa, que levam ao diagnóstico. Hoje os 71 guias do catálogo e a central exigem cadastro e saem com `noindex, nofollow`, então o Google não lê nenhum.

Abertos: `mapeamento-processos`, `reforma-tributaria`, `planilhas-com-claude`, `claude-na-reuniao` e `clickup`. Ficam fechados a série 30 skills, os guias de criação (motion, edição, foto, imagem), os de modelo específico e a central. Abrir significa ler sem cadastro, também para quem chega pelo Instagram.

## Critérios

- AC-01: sem cookie de sessão, os cinco guias respondem 200 nos caminhos oficiais, sem redirecionamento ao cadastro e sem `X-Robots-Tag` de noindex. Um guia fechado sem cookie continua com 307 para `/guias/acesso` e noindex. Teste em `tests/guias`.
- AC-02: cada um dos cinco tem `rel="canonical"` e `og:url` apontando para o caminho oficial em `https://useinfuser.com`.
- AC-03: o `/sitemap.xml` passa a listar os cinco caminhos oficiais e continua sem a central e sem guia fechado.
- AC-04: testes e build verdes, deploy saudável e conferência no ar dos três primeiros critérios.

## Evidência (18/12)

- AC-01: no ar, sem cookie, os cinco caminhos oficiais deram 200 sem redirecionamento; `X-Robots-Tag` ausente. `/guia-skill` e `/central` continuam 307 para `/guias/acesso`. `tests/guias/guias-abertos.test.ts` cobre os dois lados; o teste antigo de portas passou a excluir só os cinco abertos.
- AC-02: `rel="canonical"` conferido no ar em `/guia-mapeamento-processos`; o teste confere canônico e `og:url` nos cinco arquivos. O guia de mapeamento ganhou também `og:type`, `og:title` e `og:description`, que não tinha.
- AC-03: `/sitemap.xml` no ar com 17 URLs, as 12 de antes mais os cinco guias.
- AC-04: 45 arquivos de teste verdes em `tests/guias`, `tests/seo` e `tests/diagnostico`; build ok num worktree separado. O primeiro deploy (7d7658c) subiu o container novo, mas o `deploy.sh` parou no smoke, que ainda exigia cadastro em todo guia. O smoke passou a conhecer os cinco abertos e a reprovar noindex neles; o redeploy de e058bb1 terminou com `useinfuser-site release e058bb1204be is healthy`.

Fica de fora: imagem de compartilhamento (`og:image`) e ficha de artigo nos cinco, e o perfil no Google. A lista de abertos mora em `GUIAS_ABERTOS` (catálogo) e é espelhada no smoke.
