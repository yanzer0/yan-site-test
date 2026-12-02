---
work_order: WO-ESTUDOS-ACESSO-001
status: active
central_branch: feat/estudos-acesso
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-03
definition_source: .planning/work-orders/WO-ESTUDOS-ACESSO-001.md
scope_lock:
  version: 1
  base_commit: 2aeabc2
  allowed_write_globs:
    - .planning/work-orders/WO-ESTUDOS-ACESSO-001.md
    - private/estudos/**
    - src/app/estudos/**
    - src/lib/estudos/**
    - src/app/leads/estudos/**
    - src/app/leads/equipe/page.tsx
    - scripts/diagnostico/aplicar-schema.mjs
    - tests/estudos/**
    - deploy/vps/smoke.mjs
    - .env.example
  architecture_delta:
    production_files:
      - private/estudos/**
      - src/app/estudos/**
      - src/lib/estudos/**
      - src/app/leads/estudos/**
    runtime_dependencies:
      - Resend HTTP API (envio do código), chave RESEND_API_KEY no env do site
    public_contracts:
      - GET /estudos (hub, só com sessão; sem sessão redireciona para /estudos/entrar)
      - GET /estudos/entrar (pedir e confirmar código)
      - GET /estudos/{app.js,logo.svg,data/*.json} (só com sessão)
      - GET|PUT /estudos/api/progresso (só com sessão)
      - GET|PATCH /estudos/api/time (só papel admin)
      - POST /estudos/sair
      - GET /leads/estudos (só admin do painel)
    persistence_surfaces:
      - Postgres formulario-db: estudos_acesso, estudos_codigos, estudos_sessoes, estudos_progresso, estudos_tentativas
      - Cookie HttpOnly infuser_estudos (path /estudos)
    background_jobs: []
  acceptance_ids: [EST-A01, EST-A02, EST-A03, EST-A04, EST-A05, EST-A06, EST-A07]
  stop_when: [EST-A01, EST-A02, EST-A03, EST-A04, EST-A05, EST-A06, EST-A07]
  passed_acceptance_ids: []
---

# Hub de estudos privado em useinfuser.com/estudos

## Resultado autorizado

Publicar o hub de estudos do curso de Ciência de Dados (o mesmo do artifact do claude.ai) em
`useinfuser.com/estudos`, acessível só por e-mail liberado pelo Yan no painel `/leads` e por um
código de uso único enviado para esse e-mail. Nada do conteúdo fica em caminho público.

## Critérios

- EST-A01: sem sessão, `/estudos`, `app.js` e todo `data/*.json` não entregam conteúdo (redirecionam ou 401).
- EST-A02: e-mail fora da lista recebe a mesma resposta que um liberado e nenhum código é enviado.
- EST-A03: código de 6 dígitos expira em 10 minutos, morre na 5ª tentativa errada e só vale uma vez; o banco guarda só HMAC.
- EST-A04: freio por conta e por origem no pedido de código e na confirmação.
- EST-A05: desativar o e-mail no painel derruba as sessões dele na próxima requisição.
- EST-A06: progresso salvo por pessoa no servidor; aba Time só para papel admin.
- EST-A07: produção sobe saudável, smoke passa e o acesso negado é conferido de fora.

## Rollback

Restaurar o release anterior do site. As tabelas `estudos_*` são novas e independentes; ficar com
elas sem uso não afeta o painel nem o funil.
