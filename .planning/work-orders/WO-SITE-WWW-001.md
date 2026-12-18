---
work_order: WO-SITE-WWW-001
created: 2026-12-18
updated: 2026-12-18
status: active
classe: seo
risco: medio
central_branch: seo/endereco-sem-www
scope_lock:
  version: 1
  base_commit: e65d9e3a3de1
  allowed_write_globs:
    - .planning/work-orders/WO-SITE-WWW-001.md
    - src/app/sitemap.ts
    - src/app/robots.ts
    - public/kit-segundo-cerebro.html
    - deploy/vps/Caddyfile.block
    - scripts/diagnostico/roteiro.service
    - scripts/diagnostico/servico-roteiro.mjs
    - scripts/diagnostico/processar-roteiros.mjs
    - tests/seo/**
  architecture_delta:
    production_files: [src/app/sitemap.ts, src/app/robots.ts, public/kit-segundo-cerebro.html, deploy/vps/Caddyfile.block]
    runtime_dependencies: []
    public_contracts: [/sitemap.xml, /robots.txt, redirecionamento GET/HEAD de www.useinfuser.com]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [AC-01, AC-02, AC-03, AC-04]
  stop_when: [AC-01, AC-02, AC-03, AC-04]
  passed_acceptance_ids: []
---
# Endereço oficial sem www, sitemap e robots

Decisão do Yan em 18/12: o endereço oficial é `useinfuser.com`, sem www. Hoje os dois hosts respondem a mesma página, sem redirecionamento, e não existem `/sitemap.xml` nem `/robots.txt`.

## Por que o redirecionamento é só para GET e HEAD

O www recebe chamadas que não são de navegador. `fetch` do Node troca POST por GET ao seguir um 301 e descarta o `Authorization` quando o redirecionamento muda de origem. Webhooks como o da Stripe não seguem redirecionamento. Redirecionar só GET e HEAD resolve a duplicação para o Google, que só lê com GET, e mantém intacto qualquer POST que ainda chegue no www. O worker de roteiros vivo já usa o apex (`ROTEIRO_BASE_URL=https://useinfuser.com` na unidade systemd da VPS); o repositório passa a registrar o mesmo valor.

Fica de fora: `ROTEIRO_PUBLIC_BASE_URL` continua em www. Os links de anexo seguem funcionando pelo redirecionamento GET, e o cookie de acesso já vale para `useinfuser.com` e subdomínios. Trocar exige mexer no arquivo de ambiente da VPS e no validador. Também fica de fora: guias e central, que dependem da decisão de quais guias abrem para o Google.

## Critérios

- AC-01: `/sitemap.xml` lista só endereços `https://useinfuser.com` de páginas públicas que respondem 200 sem noindex; `/robots.txt` libera o rastreamento e aponta para o sitemap. Teste em `tests/seo`.
- AC-02: o canônico e o `og:url` do Kit Segundo Cérebro usam o endereço sem www.
- AC-03: no ar, GET e HEAD em `www.useinfuser.com/<caminho>?<query>` respondem 301 para `https://useinfuser.com/<caminho>?<query>`; POST em www continua chegando ao site (não recebe 301).
- AC-04: build e testes verdes, smoke do deploy verde nos dois hosts, worker de roteiros ativo depois da troca.
