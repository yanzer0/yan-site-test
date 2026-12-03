---
work_order: WO-RELATORIOS-CLIENTE-002
created: 2026-12-03
updated: 2026-12-03
status: completed
classe: conteudo
risco: baixo
central_branch: claude/relatorios-cliente-salvar-20261203
owner: Claude
authorized_by: Yan
authorized_at: 2026-12-03
definition_source: print do Yan em 03/12/2026 no iPhone, "ao tentar salvar no celular": a folha "Leve os cartões" ficou em "Preparando a imagem" e mostrou "Este navegador não deixou gerar a imagem"
scope_lock:
  version: 1
  base_commit: 3dc76ac
  allowed_write_globs:
    - .planning/work-orders/WO-RELATORIOS-CLIENTE-002.md
    - public/relatorios/**
  architecture_delta:
    production_files: [public/relatorios/*.html]
    runtime_dependencies: []
    public_contracts: [GET /relatorio/:slug]
    persistence_surfaces: []
    background_jobs: []
  acceptance_ids: [RS-01, RS-02]
  stop_when: [RS-01, RS-02]
  passed_acceptance_ids: [RS-01, RS-02]
---
# Salvar os cartões do relatório no iPhone

Objetivo: trocar os cinco relatórios de novembro pela versão do kit que entrega cartões já renderizados no build (JPEG 1080x1920 embutido) em vez de desenhar o cartão no navegador, o que o WebKit do iOS recusa. Sem suporte a compartilhar arquivo, a imagem abre na tela para segurar e salvar. Mesmos slugs.

Fora do escopo: rota, cabeçalhos, qualquer arquivo fora de `public/relatorios/`.

- RS-01: as cinco URLs respondem 200 com bytes iguais aos arquivos do commit, após o deploy saudável.
- RS-02: em viewport de celular, a folha "Leve os cartões" mostra todas as miniaturas sem mensagem de erro e `__retrato` devolve `image/jpeg`.

## Fechamento (03/12/2026)

- RS-01: deploy `useinfuser-site release 17830714302d is healthy`; as cinco URLs 200 com bytes iguais aos arquivos do commit `1783071`.
- RS-02: na URL da Helukabel em 375x812 com toque emulado, `__retrato('resumo')` devolveu `image/jpeg` de 294016 bytes, a folha mostrou 4 de 4 miniaturas sem erro, e sem compartilhamento de arquivo o toque abriu a imagem em tela cheia com "Segure a imagem e toque em Salvar.". Falta prova em iPhone físico.
