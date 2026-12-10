---
work_order: WO-PILOTO-CTA-PRODUCAO-001
created: 2026-12-10
updated: 2026-12-10
status: complete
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
  passed_acceptance_ids: [PRD-CTA-01]
---
# Proteção do formulário antes da publicação

Yan autorizou publicar a rota aprovada, mudar os destinos privados e verificar dois pedidos sintéticos no funil real. Reutilizar o limite de cadastro na aplicação com namespace exclusivo. Caddy está na borda; Postgres e aviso continuam privados. Nenhuma migração. A ativação fica pela variável existente. O rollback retoma a imagem b8685257b6ab e o env anterior, sem remover dados.

PRD-CTA-01. Uma origem limitada não cria lead nem emite aviso. Revisar a alteração e rodar o teste do formulário antes de habilitar a rota.

Teto de duas rodadas ou 90 minutos.

## Evidências de publicação

- PRD-CTA-01. 61 testes aprovados, incluindo a reserva contra PostgreSQL isolado: 10 de 24 submissões concorrentes receberam vaga e outra origem permaneceu independente. Lint e Scope Lock aprovados. Revisão independente sem impeditivo.
- A primeira compilação falhou em next/font na home e retornou à imagem anterior antes da troca. O lançamento 06388f817c85 reaproveita as fontes locais existentes e passou pelo build e smoke da VPS. Health e rota pública responderam após a troca. Configuração anterior preservada junto do env para rollback.
- ChatGPT privado 0.1.2 e Claude privado v3 emitiram o endereço oficial. Em 10/12, dois envios sintéticos gravaram os IDs 82eb78e8-bf34-41b7-8d16-56dafbd7b4c2 e 895678f7-c163-4813-a04b-316de17d5b20, origens plugin_chatgpt e plugin_claude, faixa revisao. OPS - alert registrou sucesso nas execuções 275542 e 275543.
