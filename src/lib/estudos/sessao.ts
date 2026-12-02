/**
 * Sessão do hub de estudos e respostas HTTP padrão das rotas protegidas.
 */

import { cookies } from "next/headers";

import { sha256, tokenValido, SESSAO_DIAS } from "./codigo";
import { pessoaDaSessao, type PessoaDaSessao } from "./db";

export const COOKIE_ESTUDOS = "infuser_estudos";

/** `lax` bloqueia POST e PUT vindos de outro site; path restrito ao hub. */
export const OPCOES_COOKIE_ESTUDOS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/estudos",
  maxAge: SESSAO_DIAS * 24 * 60 * 60,
} as const;

/** Quem está logado no hub, ou null. Nunca lança por cookie ruim. */
export async function pessoaLogada(): Promise<PessoaDaSessao | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_ESTUDOS)?.value;
  if (!tokenValido(token)) return null;
  return pessoaDaSessao(sha256(token));
}

/** Cabeçalhos de toda resposta com conteúdo do hub: nada em cache, nada indexado, nada em iframe de fora. */
export const CABECALHOS_PRIVADOS: Record<string, string> = {
  "cache-control": "private, no-store, max-age=0",
  "x-robots-tag": "noindex, nofollow, noarchive",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "same-origin",
};

export function naoAutorizado(): Response {
  return new Response(JSON.stringify({ erro: "nao_autorizado" }), {
    status: 401,
    headers: { ...CABECALHOS_PRIVADOS, "content-type": "application/json; charset=utf-8" },
  });
}

/**
 * Escrita só aceita chamada da própria página: Origin do mesmo host e corpo JSON.
 * Somado ao cookie `lax`, fecha CSRF nas rotas de API.
 */
export function chamadaDaPropriaPagina(request: Request): boolean {
  const origem = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origem || !host) return false;
  let hostOrigem: string;
  try {
    hostOrigem = new URL(origem).host;
  } catch {
    return false;
  }
  const json = (request.headers.get("content-type") ?? "").startsWith("application/json");
  return hostOrigem === host && json;
}
