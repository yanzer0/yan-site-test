---
work_order: WO-PILOTO-CTA-PRODUCAO-001
created: 2026-12-10
updated: 2026-12-10
status: active
classe: corrigir
risco: alto
central_branch: feat/piloto-cta-processos
scope_lock:
  version: 1
  base_commit: a4484bd41c7d7310990d7cf59ba36643321548eb
  allowed_write_globs:
    - .planning/work-orders/WO-PILOTO-CTA-PRODUCAO-001.md
    - src/app/diagnostico/implantacao/acoes.ts
    - tests/diagnostico/implantacao-piloto.test.ts
    - tests/diagnostico/implantacao-freio-integracao.test.ts
    - src/app/diagnostico/implantacao/freio.ts
    - src/lib/diagnostico/banco.ts
    - src/components/home/home-v2.tsx
  architecture_delta:
    production_files:
      - src/app/diagnostico/implantacao/acoes.ts
      - src/app/diagnostico/implantacao/freio.ts
      - src/lib/diagnostico/banco.ts
      - src/components/home/home-v2.tsx
    runtime_dependencies: []
    public_contracts: []
    persistence_surfaces: [diagnostico-postgres, tentativas_acesso, evento-lead-registrado]
    background_jobs: []
  acceptance_ids: [PRD-CTA-01]
  stop_when: [PRD-CTA-01]
  passed_acceptance_ids: []
---
# Proteção do formulário antes da publicação

Yan autorizou publicar a rota aprovada, mudar os destinos privados e verificar dois pedidos sintéticos no funil real. Reutilizar o limite de cadastro na aplicação com namespace exclusivo. Caddy está na borda; Postgres e aviso continuam privados. Nenhuma migração. A ativação fica pela variável existente. O rollback retoma a imagem b8685257b6ab e o env anterior, sem remover dados.

PRD-CTA-01. Uma origem limitada não cria lead nem emite aviso. Revisar a alteração e rodar o teste do formulário antes de habilitar a rota.

Teto de duas rodadas ou 90 minutos.
