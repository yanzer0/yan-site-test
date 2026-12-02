/**
 * Peças puras do acesso ao hub de estudos: código, token e regras de arquivo.
 *
 * Nada aqui toca banco, rede ou ambiente, para ser testado direto.
 */

import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/** Quanto o código vale depois de enviado. */
export const CODIGO_VALIDADE_MIN = 10;
/** Erros permitidos no mesmo código antes de ele morrer. */
export const CODIGO_MAX_TENTATIVAS = 5;
/** Intervalo mínimo entre dois envios para o mesmo e-mail. */
export const CODIGO_INTERVALO_SEG = 60;
/** Duração da sessão no navegador. */
export const SESSAO_DIAS = 14;
/** Teto do progresso salvo por pessoa (JSON). */
export const PROGRESSO_MAX_BYTES = 200_000;

/** Seis dígitos, sorteados com gerador criptográfico, com zeros à esquerda. */
export function gerarCodigo(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Só aceita exatamente seis dígitos; espaços que a pessoa colou são removidos. */
export function limparCodigo(valor: string | null | undefined): string | null {
  const digitos = String(valor ?? "").replace(/\s+/g, "");
  return /^\d{6}$/.test(digitos) ? digitos : null;
}

/** O banco guarda o HMAC do par e-mail e código, nunca o código. */
export function hmacCodigo(segredo: string, emailNorm: string, codigo: string): string {
  return createHmac("sha256", segredo).update(`estudos:${emailNorm}:${codigo}`).digest("hex");
}

/** Comparação em tempo constante de dois hex do mesmo tamanho. */
export function hexConfere(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/** Token da sessão: 32 bytes aleatórios em base64url. Vai só no cookie. */
export function novoToken(): string {
  return randomBytes(32).toString("base64url");
}

/** O que o banco guarda da sessão. */
export function sha256(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

/** Token tem formato fixo; qualquer outra coisa nem chega ao banco. */
export function tokenValido(valor: string | null | undefined): valor is string {
  return typeof valor === "string" && /^[A-Za-z0-9_-]{43}$/.test(valor);
}

const TIPOS: Record<string, string> = {
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

/**
 * Lista fechada do que o hub serve além da página. Qualquer outro caminho,
 * inclusive com `..`, barra invertida ou extensão diferente, é recusado.
 */
export function arquivoPermitido(partes: readonly string[]): { caminho: string; tipo: string } | null {
  const rel = partes.join("/");
  if (rel === "app.js" || rel === "logo.svg") {
    return { caminho: rel, tipo: TIPOS[rel.slice(rel.lastIndexOf("."))] };
  }
  if (partes.length === 2 && partes[0] === "data" && /^[a-z_]{3,40}\.json$/.test(partes[1])) {
    return { caminho: rel, tipo: TIPOS[".json"] };
  }
  return null;
}

/** Papel vem do banco, mas a página só conhece estes dois. */
export type Papel = "admin" | "aluno";
