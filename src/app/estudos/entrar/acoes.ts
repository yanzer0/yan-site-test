"use server";

/**
 * Entrar no hub de estudos: pedir o código e confirmar o código.
 *
 * Server Actions pelo mesmo motivo do painel: o Next confere Origin contra Host
 * em toda chamada (CSRF fechado pela plataforma) e o formulário funciona sem
 * JavaScript. O e-mail viaja entre os dois passos num cookie httpOnly de vida
 * curta, nunca na URL.
 */

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { confirmarCodigo, pedirCodigo } from "@/lib/estudos/acesso";
import { COOKIE_ESTUDOS, OPCOES_COOKIE_ESTUDOS } from "@/lib/estudos/sessao";

const COOKIE_EMAIL = "infuser_estudos_email";
const OPCOES_EMAIL = { httpOnly: true, secure: true, sameSite: "lax", path: "/estudos", maxAge: 15 * 60 } as const;

export async function pedirCodigoAcao(form: FormData): Promise<never> {
  const email = String(form.get("email") ?? "");
  const resultado = await pedirCodigo(email, await headers());
  if (resultado === "email_invalido") redirect("/estudos/entrar?erro=email");
  if (resultado === "muitas_tentativas") redirect("/estudos/entrar?erro=muitas_tentativas");
  if (resultado === "indisponivel") redirect("/estudos/entrar?erro=indisponivel");

  const jar = await cookies();
  jar.set(COOKIE_EMAIL, email.trim().slice(0, 254), OPCOES_EMAIL);
  redirect("/estudos/entrar?etapa=codigo");
}

export async function confirmarCodigoAcao(form: FormData): Promise<never> {
  const jar = await cookies();
  const email = jar.get(COOKIE_EMAIL)?.value ?? "";
  if (!email) redirect("/estudos/entrar?erro=expirou");

  let resultado: Awaited<ReturnType<typeof confirmarCodigo>> | null = null;
  try {
    resultado = await confirmarCodigo(email, String(form.get("codigo") ?? ""), await headers());
  } catch (erro) {
    console.error("estudos: confirmar código falhou", erro instanceof Error ? erro.name : "desconhecido");
  }
  if (!resultado) redirect("/estudos/entrar?etapa=codigo&erro=indisponivel");
  if (!resultado.ok) redirect(`/estudos/entrar?etapa=codigo&erro=${resultado.motivo}`);

  jar.delete({ name: COOKIE_EMAIL, path: "/estudos" });
  jar.set(COOKIE_ESTUDOS, resultado.token, OPCOES_COOKIE_ESTUDOS);
  redirect("/estudos");
}

export async function trocarEmailAcao(): Promise<never> {
  const jar = await cookies();
  jar.delete({ name: COOKIE_EMAIL, path: "/estudos" });
  redirect("/estudos/entrar");
}
