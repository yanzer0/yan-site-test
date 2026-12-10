---
work_order: WO-PILOTO-CTA-PROCESSOS-001
created: 2026-12-09
updated: 2026-12-09
status: complete
classe: feature
risco: medio
central_branch: feat/piloto-cta-processos
scope_lock:
  version: 1
  base_commit: 4d4e673d9e001a95078acd9127894feebf240b6f
  allowed_write_globs:
    - .planning/work-orders/WO-PILOTO-CTA-PROCESSOS-001.md
    - src/app/diagnostico/implantacao/**
    - tests/diagnostico/implantacao-piloto.test.ts
    - src/components/gtm.tsx
    - src/components/utm-tracker.tsx
  architecture_delta:
    production_files:
      - src/app/diagnostico/implantacao/**
      - src/components/gtm.tsx
      - src/components/utm-tracker.tsx
    runtime_dependencies: []
    public_contracts: []
    persistence_surfaces: [diagnostico-postgres, evento-lead-registrado]
    background_jobs: []
  acceptance_ids: [CTA-01, CTA-02, CTA-03]
  stop_when: [CTA-01, CTA-02, CTA-03]
  passed_acceptance_ids: [CTA-01, CTA-02, CTA-03]
---
# Piloto de implantação a partir do diagnóstico

**Objetivo.** Receber pedidos voluntários de ajuda, reaproveitar o cadastro de leads e registrar a origem da página curta.

**Ambiente.** Site local, banco PostgreSQL isolado, contato fictício e coletor local do evento existente. A rota fica desabilitada por padrão. A publicação e o fluxo externo real ficam fora da execução deste piloto.

**Aceites.** CTA-01 formulário curto e utilizável no desktop e no celular. CTA-02 origem de ChatGPT e Claude registrada com o contato e o resumo opcional, sem exposição desses dados no evento. CTA-03 recusar envio sem consentimento, preservar as demais entradas do funil e verificar o diff.

**Teto.** Duas rodadas ou 90 minutos.

## Evidência do piloto

- CTA-01. Formulário confirmado no Chrome em desktop e em 390 px, sem rolagem horizontal. O foco voltou ao título de confirmação depois do envio.
- CTA-02. Cliques dos plugins privados no ChatGPT e no Claude chegaram na página com a origem. O Postgres isolado registrou um lead por caminho, na faixa de revisão. O coletor local recebeu o CloudEvent com o mesmo ID e origem, sem contato ou resumo.
- CTA-03. O envio foi bloqueado no navegador sem consentimento e o servidor foi testado sem consentimento e sem habilitação. Foram 45 testes aprovados, lint do escopo, tipagem do código da aplicação com o teste novo e verificação independente. A tipagem global sinaliza erros em testes de outras áreas. A entrada direta pelo link foi recarregada e não carregou GTM.
