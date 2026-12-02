/**
 * Banco do hub de estudos (tabelas `estudos_*`, ver estudos-sql.sql).
 *
 * Toda query é parametrizada pelo `sql` do projeto. Nada aqui loga e-mail.
 */

import { sql } from "@/lib/diagnostico/banco";

import { CODIGO_INTERVALO_SEG, CODIGO_MAX_TENTATIVAS, CODIGO_VALIDADE_MIN, SESSAO_DIAS, type Papel } from "./codigo";

export interface Liberado {
  readonly emailNorm: string;
  readonly email: string;
  readonly papel: Papel;
  readonly ativo: boolean;
  readonly liberadoPor: string | null;
  readonly criadoEm: Date;
  readonly ultimoAcessoEm: Date | null;
}

export interface PessoaDaSessao {
  readonly emailNorm: string;
  readonly email: string;
  readonly papel: Papel;
}

/* ---------- lista de liberados (painel) ---------- */

export async function listarLiberados(): Promise<Liberado[]> {
  const r = await sql<{
    email_norm: string; email: string; papel: Papel; ativo: boolean;
    liberado_por: string | null; criado_em: Date; ultimo_acesso_em: Date | null;
  }>`
    SELECT email_norm, email, papel, ativo, liberado_por, criado_em, ultimo_acesso_em
      FROM estudos_acesso
     ORDER BY ativo DESC, criado_em DESC
  `;
  return r.rows.map((x) => ({
    emailNorm: x.email_norm, email: x.email, papel: x.papel, ativo: x.ativo,
    liberadoPor: x.liberado_por, criadoEm: x.criado_em, ultimoAcessoEm: x.ultimo_acesso_em,
  }));
}

/** Libera (ou reativa) um e-mail. Liberar de novo só atualiza papel e reativa. */
export async function liberarEmail(email: string, emailNorm: string, papel: Papel, liberadoPor: string): Promise<void> {
  await sql`
    INSERT INTO estudos_acesso (email_norm, email, papel, ativo, liberado_por)
    VALUES (${emailNorm}, ${email}, ${papel}, true, ${liberadoPor})
    ON CONFLICT (email_norm) DO UPDATE
      SET papel = EXCLUDED.papel, ativo = true, atualizado_em = now()
  `;
}

/** Desativar derruba sessões e código vivo na hora; o histórico de progresso fica. */
export async function definirAtivo(emailNorm: string, ativo: boolean): Promise<void> {
  await sql`UPDATE estudos_acesso SET ativo = ${ativo}, atualizado_em = now() WHERE email_norm = ${emailNorm}`;
  if (!ativo) {
    await sql`DELETE FROM estudos_sessoes WHERE email_norm = ${emailNorm}`;
    await sql`DELETE FROM estudos_codigos WHERE email_norm = ${emailNorm}`;
  }
}

/** Remove de vez: sessões, código e progresso vão junto (ON DELETE CASCADE). */
export async function removerEmail(emailNorm: string): Promise<void> {
  await sql`DELETE FROM estudos_acesso WHERE email_norm = ${emailNorm}`;
}

export async function estaLiberado(emailNorm: string): Promise<boolean> {
  const r = await sql<{ ok: boolean }>`
    SELECT true AS ok FROM estudos_acesso WHERE email_norm = ${emailNorm} AND ativo = true
  `;
  return r.rows.length > 0;
}

/* ---------- código ---------- */

/**
 * Grava o HMAC do código novo. Devolve false quando o último envio foi há
 * menos de um minuto: quem chama não envia e-mail nesse caso.
 */
export async function gravarCodigo(emailNorm: string, codigoHmac: string): Promise<boolean> {
  const r = await sql.query(
    `INSERT INTO estudos_codigos (email_norm, codigo_hmac, expira_em, tentativas, criado_em)
     VALUES ($1, $2, now() + ($3 || ' minutes')::interval, 0, now())
     ON CONFLICT (email_norm) DO UPDATE
       SET codigo_hmac = EXCLUDED.codigo_hmac, expira_em = EXCLUDED.expira_em,
           tentativas = 0, criado_em = now()
       WHERE estudos_codigos.criado_em < now() - ($4 || ' seconds')::interval
     RETURNING email_norm`,
    [emailNorm, codigoHmac, String(CODIGO_VALIDADE_MIN), String(CODIGO_INTERVALO_SEG)],
  );
  return r.rows.length > 0;
}

/**
 * Gasta o código. O acerto é um DELETE atômico: o mesmo código não vale duas
 * vezes, nem em duas abas ao mesmo tempo. O erro soma uma tentativa e mata o
 * código ao chegar no limite.
 */
export async function gastarCodigo(emailNorm: string, codigoHmac: string): Promise<boolean> {
  const acerto = await sql.query(
    `DELETE FROM estudos_codigos
      WHERE email_norm = $1 AND codigo_hmac = $2 AND expira_em > now() AND tentativas < $3
        AND EXISTS (SELECT 1 FROM estudos_acesso a WHERE a.email_norm = $1 AND a.ativo = true)
      RETURNING email_norm`,
    [emailNorm, codigoHmac, CODIGO_MAX_TENTATIVAS],
  );
  if (acerto.rows.length > 0) return true;

  await sql.query(
    `UPDATE estudos_codigos SET tentativas = tentativas + 1 WHERE email_norm = $1`,
    [emailNorm],
  );
  await sql.query(
    `DELETE FROM estudos_codigos WHERE email_norm = $1 AND (tentativas >= $2 OR expira_em <= now())`,
    [emailNorm, CODIGO_MAX_TENTATIVAS],
  );
  return false;
}

/* ---------- sessão ---------- */

export async function criarSessao(emailNorm: string, tokenSha256: string): Promise<void> {
  await sql.query(
    `INSERT INTO estudos_sessoes (token_sha256, email_norm, expira_em)
     VALUES ($1, $2, now() + ($3 || ' days')::interval)`,
    [tokenSha256, emailNorm, String(SESSAO_DIAS)],
  );
  await sql`UPDATE estudos_acesso SET ultimo_acesso_em = now() WHERE email_norm = ${emailNorm}`;
  await sql`DELETE FROM estudos_sessoes WHERE expira_em < now()`;
}

/** Sessão só vale enquanto o e-mail continua liberado: desativar no painel corta na hora. */
export async function pessoaDaSessao(tokenSha256: string): Promise<PessoaDaSessao | null> {
  const r = await sql<{ email_norm: string; email: string; papel: Papel }>`
    SELECT a.email_norm, a.email, a.papel
      FROM estudos_sessoes s
      JOIN estudos_acesso a ON a.email_norm = s.email_norm
     WHERE s.token_sha256 = ${tokenSha256} AND s.expira_em > now() AND a.ativo = true
  `;
  const x = r.rows[0];
  return x ? { emailNorm: x.email_norm, email: x.email, papel: x.papel } : null;
}

export async function encerrarSessao(tokenSha256: string): Promise<void> {
  await sql`DELETE FROM estudos_sessoes WHERE token_sha256 = ${tokenSha256}`;
}

/* ---------- progresso ---------- */

export async function lerProgresso(emailNorm: string): Promise<Record<string, unknown> | null> {
  const r = await sql<{ dados: Record<string, unknown> }>`
    SELECT dados FROM estudos_progresso WHERE email_norm = ${emailNorm}
  `;
  return r.rows[0]?.dados ?? null;
}

export async function gravarProgresso(emailNorm: string, dadosJson: string): Promise<void> {
  await sql.query(
    `INSERT INTO estudos_progresso (email_norm, dados, atualizado_em)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (email_norm) DO UPDATE SET dados = EXCLUDED.dados, atualizado_em = now()`,
    [emailNorm, dadosJson],
  );
}

export interface LinhaTime {
  readonly email: string;
  readonly emailNorm: string;
  readonly papel: Papel;
  readonly dados: Record<string, unknown>;
}

/** Todo mundo liberado e ativo, com o progresso de cada um (vazio se nunca estudou). */
export async function progressoDoTime(): Promise<LinhaTime[]> {
  const r = await sql<{ email: string; email_norm: string; papel: Papel; dados: Record<string, unknown> | null }>`
    SELECT a.email, a.email_norm, a.papel, p.dados
      FROM estudos_acesso a
      LEFT JOIN estudos_progresso p ON p.email_norm = a.email_norm
     WHERE a.ativo = true
     ORDER BY a.criado_em
  `;
  return r.rows.map((x) => ({ email: x.email, emailNorm: x.email_norm, papel: x.papel, dados: x.dados ?? {} }));
}

/** O admin troca a trilha de formação de alguém sem tocar no resto do progresso. */
export async function definirFormacao(emailNorm: string, formacao: string): Promise<boolean> {
  const r = await sql.query(
    `INSERT INTO estudos_progresso (email_norm, dados, atualizado_em)
     SELECT a.email_norm, jsonb_build_object('formacao', $2::text), now()
       FROM estudos_acesso a WHERE a.email_norm = $1 AND a.ativo = true
     ON CONFLICT (email_norm) DO UPDATE
       SET dados = jsonb_set(estudos_progresso.dados, '{formacao}', to_jsonb($2::text)), atualizado_em = now()
     RETURNING email_norm`,
    [emailNorm, formacao],
  );
  return r.rows.length > 0;
}

/* ---------- freio ---------- */

export type AcaoFreio = "pedir_codigo" | "entrar";

export async function registrarTentativa(chaves: readonly string[], acao: AcaoFreio, sucesso: boolean): Promise<void> {
  for (const chave of chaves) {
    await sql`INSERT INTO estudos_tentativas (chave, acao, sucesso) VALUES (${chave}, ${acao}, ${sucesso})`;
  }
}

/** Conta tentativas na janela. `soFalhas` false conta tudo (pedir código conta envios). */
export async function contarTentativas(chave: string, acao: AcaoFreio, janelaMin: number, soFalhas: boolean): Promise<number> {
  const r = await sql.query(
    `SELECT COUNT(*)::int AS n FROM estudos_tentativas
      WHERE chave = $1 AND acao = $2 AND ocorreu_em > now() - ($3 || ' minutes')::interval
        ${soFalhas ? "AND sucesso = false" : ""}`,
    [chave, acao, String(janelaMin)],
  );
  return Number(r.rows[0]?.n ?? 0);
}

export async function limparTentativasAntigas(): Promise<void> {
  await sql`DELETE FROM estudos_tentativas WHERE ocorreu_em < now() - interval '24 hours'`;
}
