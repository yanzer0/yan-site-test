---
work_order: WO-DIAGNOSTICO-V2-001
status: closed
central_branch: feat/diagnostico-v2
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-18
definition_source: _decisions/2026-12-18-formulario-diagnostico-v2.md (brain)
scope_lock:
  version: 1
  base_commit: 438d4a1
  allowed_write_globs:
    - .planning/work-orders/WO-DIAGNOSTICO-V2-001.md
    - src/lib/diagnostico/perguntas.ts
    - src/lib/diagnostico/tipos.ts
    - src/lib/diagnostico/score.ts
    - src/lib/diagnostico/score-config.json
    - src/lib/diagnostico/submissao.ts
    - src/lib/diagnostico/leads-apresentacao.ts
    - src/components/diagnostico/Conversa.tsx
    - src/components/diagnostico/Campo.tsx
    - src/components/diagnostico/Desfecho.tsx
    - src/app/diagnostico/page.tsx
    - src/app/diagnostico/pago/page.tsx
    - src/app/diagnostico/diagnostico.css
    - tests/diagnostico/*.test.ts
    - tests/diagnostico/*.test.tsx
    - specs/001-funil-diagnostico-captura/spec.md
    - specs/001-funil-diagnostico-captura/contracts/perguntas.md
    - .specify/memory/constitution.md
  architecture_delta:
    production_files:
      - src/lib/diagnostico/perguntas.ts
      - src/lib/diagnostico/score.ts
      - src/lib/diagnostico/score-config.json
      - src/components/diagnostico/Conversa.tsx
      - src/components/diagnostico/Desfecho.tsx
    runtime_dependencies: []
    public_contracts: [respostas.investimento option ids, respostas.faturamento, respostas.sistemas, oferta predio]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [DV2-S01, DV2-S02, DV2-S03, DV2-S04, DV2-S05]
  stop_when: [DV2-S01, DV2-S02, DV2-S03, DV2-S04, DV2-S05]
  passed_acceptance_ids: [DV2-S01, DV2-S02, DV2-S03, DV2-S04, DV2-S05]
---

# Formulário de diagnóstico v2

## Resultado autorizado

Yan, 18/12/2026, depois da análise de 66 leads (05/10 a 18/12): o formulário filtra primeiro e
adianta a Call 1 depois. Gate de investimento por mês; porte não corta; faturamento só tira da call
gratuita abaixo de R$ 15 mil por mês; resposta vaga gera aviso e nunca corta; sistemas em lista com
Outros livre; o lead escolhe o processo que faria primeiro; a call paga vira Mapeamento do processo
(fluxo atual e fluxo proposto); quem não cabe em call vai para o Prédio dos Agentes.

## Critérios

- DV2-S01: perguntas novas com `VERSAO_PERGUNTAS` subida: faturamento, investimento mensal
  (até 500 / 500 a 1.500 / 1.500 a 3 mil / 3 a 5 mil / mais de 5 mil), processos e processo
  primeiro, tempo por vez, pessoas no processo, sistemas com Outros.
- DV2-S02: roteamento: a partir de R$ 3 mil por mês e faturamento acima de R$ 15 mil (ou não sabe)
  vai para a call gratuita; R$ 500 a R$ 3 mil ou faturamento até R$ 15 mil vai para o mapeamento
  pago; até R$ 500, sem tempo ou uso pessoal vai para o Prédio. Gate por lista de permissão.
- DV2-S03: resposta vaga em processo e em como funciona mostra aviso e deixa seguir no segundo
  clique; Outros abre campo obrigatório.
- DV2-S04: suíte do funil verde, `tsc` limpo no que esta frente toca, build de produção.
- DV2-S05: conferido no navegador em 1440 e 375, as três saídas.

## Evidência

- DV2-S01: `VERSAO_PERGUNTAS` 2026-12-18.1, 18 passos na trilha de empresa, `score-config` 2026-12-18.1.
- DV2-S02: `tests/diagnostico/score.test.ts` (33 casos) cobre as três saídas, a omissão de campo e as faixas antigas.
- DV2-S03: `respostaGenerica` com casos em `perguntas.test.ts`; no navegador, "Tudo" mostra o aviso e o botão vira "Seguir assim mesmo"; Outros exige o texto.
- DV2-S04: `npx vitest run tests/diagnostico` 440 passaram; `eslint` limpo nas pastas da frente; `tsc` só acusa `tests/guias` (fora da frente); `next build` compilou.
- DV2-S05: conferido em 1440 e 375 o aviso, a grade de sistemas, o mapeamento pago e o Prédio, com o submit simulado no navegador. Falta ver a call gratuita com o Cal.com real, o que só existe com as variáveis de produção.
- Publicado em 18/12/2026: main `24bc6db`, `deploy.sh` na VPS com "useinfuser-site release 24bc6dbb3b24 is healthy"; `/diagnostico` responde 200 com "São 18 perguntas" e a lista de sistemas em grade.
