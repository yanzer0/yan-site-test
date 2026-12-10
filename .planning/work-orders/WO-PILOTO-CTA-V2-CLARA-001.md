---
work_order: WO-PILOTO-CTA-V2-CLARA-001
created: 2026-12-10
updated: 2026-12-10
status: complete
classe: corrigir
risco: medio
central_branch: feat/piloto-cta-processos
scope_lock:
  version: 1
  base_commit: 633c1c751a41d93f6118c7aa082910571697c7ac
  allowed_write_globs:
    - .planning/work-orders/WO-PILOTO-CTA-V2-CLARA-001.md
    - src/app/diagnostico/implantacao/page.tsx
    - src/app/diagnostico/implantacao/formulario.tsx
    - src/app/diagnostico/implantacao/implantacao.css
    - src/app/diagnostico/implantacao/atmosfera-clara.webp
  architecture_delta:
    production_files:
      - src/app/diagnostico/implantacao/page.tsx
      - src/app/diagnostico/implantacao/formulario.tsx
      - src/app/diagnostico/implantacao/implantacao.css
      - src/app/diagnostico/implantacao/atmosfera-clara.webp
    runtime_dependencies: []
    public_contracts: []
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [V2-01, V2-02]
  stop_when: [V2-01, V2-02]
  passed_acceptance_ids: [V2-01, V2-02]
---
# Página do piloto na V2 clara

Usar como referência o tema claro aprovado da Área de Clientes (cabeçalho, atmosfera, painel, tipografia e ação). Validar a página local em três larguras, o envio e a origem do lead.

- V2-01. A página usa a linguagem visual da Área de Clientes e o formulário cabe nas larguras de desktop, tablet e celular.
- V2-02. A confirmação pós-envio aparece e a origem continua no Postgres de teste.

A escrita abrange a interface do piloto local. Teto de duas rodadas ou 90 minutos.

## Evidência

- V2-01. Capturas conferidas em 1440, 768 e 390 px. Logo claro, Inter e Onest, faixa arredondada, painel e botão da linguagem visual da Área de Clientes. Fundo gerado a partir do preset claro da Área de Clientes como WebP estático. Contraste dos campos ajustado após revisão independente.
- V2-02. Envio no navegador com contato fictício e foco na confirmação. Origem plugin_chatgpt conferida no Postgres de teste. Lint local, seis testes de implantação e Scope Lock aprovados.
