-- Hub de estudos privado em /estudos: acesso só por e-mail liberado no painel
-- e código de uso único enviado para esse e-mail.
--
-- Idempotente: pode rodar de novo sem perder dado. Não altera as tabelas do
-- painel de leads; o código da app só lê `painel_config` (chave do freio).
--
-- 🔴 Código e sessão nunca ficam em claro: guardamos só HMAC e sha256. Um dump
-- destas tabelas não dá acesso a ninguém.

-- Quem pode entrar. Sem linha aqui (ou com ativo = false) não há código nem acesso.
CREATE TABLE IF NOT EXISTS estudos_acesso (
  email_norm        TEXT        PRIMARY KEY,
  email             TEXT        NOT NULL,
  papel             TEXT        NOT NULL DEFAULT 'aluno' CHECK (papel IN ('admin', 'aluno')),
  ativo             BOOLEAN     NOT NULL DEFAULT true,
  liberado_por      TEXT,
  criado_em         TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultimo_acesso_em  TIMESTAMPTZ
);

-- Um código vivo por e-mail. Expira em 10 minutos e morre na quinta tentativa errada.
CREATE TABLE IF NOT EXISTS estudos_codigos (
  email_norm   TEXT        PRIMARY KEY REFERENCES estudos_acesso (email_norm) ON DELETE CASCADE,
  codigo_hmac  TEXT        NOT NULL,
  expira_em    TIMESTAMPTZ NOT NULL,
  tentativas   INTEGER     NOT NULL DEFAULT 0,
  criado_em    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Sessão do navegador. O cookie leva o token; aqui fica só o sha256 dele.
CREATE TABLE IF NOT EXISTS estudos_sessoes (
  token_sha256  TEXT        PRIMARY KEY,
  email_norm    TEXT        NOT NULL REFERENCES estudos_acesso (email_norm) ON DELETE CASCADE,
  criada_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  expira_em     TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS estudos_sessoes_email_idx ON estudos_sessoes (email_norm);

-- Progresso de cada pessoa no hub (temas lidos, respostas, revisão).
CREATE TABLE IF NOT EXISTS estudos_progresso (
  email_norm     TEXT        PRIMARY KEY REFERENCES estudos_acesso (email_norm) ON DELETE CASCADE,
  dados          JSONB       NOT NULL DEFAULT '{}'::jsonb,
  atualizado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Freio próprio, separado do `tentativas_acesso` do painel: mexer no CHECK de
-- uma tabela que o login do painel usa seria risco sem ganho.
CREATE TABLE IF NOT EXISTS estudos_tentativas (
  chave       TEXT        NOT NULL,
  acao        TEXT        NOT NULL CHECK (acao IN ('pedir_codigo', 'entrar')),
  sucesso     BOOLEAN     NOT NULL,
  ocorreu_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS estudos_tentativas_idx
  ON estudos_tentativas (chave, acao, ocorreu_em DESC);
