"use server";

/**
 * Lista de e-mails liberados para o hub de estudos. Só o admin do painel mexe.
 *
 * 🔴 Cada ação confere o admin por conta própria: esconder o botão na tela
 * não fecha o endpoint de uma Server Action.
 */

import { redirect } from "next/navigation";

import { normalizarEmail, pareceEmail } from "@/lib/diagnostico/normalizar";
import { adminLogado } from "@/lib/diagnostico/sessao";
import { definirAtivo, liberarEmail, removerEmail } from "@/lib/estudos/db";

async function exigirAdmin() {
  const admin = await adminLogado();
  if (!admin) redirect("/leads");
  return admin;
}

export async function liberarAcao(form: FormData): Promise<never> {
  const admin = await exigirAdmin();
  const email = String(form.get("email") ?? "").trim().slice(0, 254);
  const papel = form.get("papel") === "admin" ? "admin" : "aluno";
  if (!pareceEmail(email)) redirect("/leads/estudos?erro=email");
  await liberarEmail(email, normalizarEmail(email), papel, admin.email);
  redirect("/leads/estudos?aviso=liberado");
}

export async function ativoAcao(form: FormData): Promise<never> {
  await exigirAdmin();
  const emailNorm = String(form.get("emailNorm") ?? "");
  const ativo = form.get("ativo") === "1";
  if (!emailNorm) redirect("/leads/estudos?erro=alvo");
  await definirAtivo(emailNorm, ativo);
  redirect(`/leads/estudos?aviso=${ativo ? "reativado" : "desativado"}`);
}

export async function removerAcao(form: FormData): Promise<never> {
  await exigirAdmin();
  const emailNorm = String(form.get("emailNorm") ?? "");
  if (!emailNorm) redirect("/leads/estudos?erro=alvo");
  await removerEmail(emailNorm);
  redirect("/leads/estudos?aviso=removido");
}
