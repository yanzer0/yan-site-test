"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { sql } from "@/lib/diagnostico/banco";
import { publicarLeadRegistrado } from "@/lib/diagnostico/eventos";
import { normalizarEmail, pareceEmail } from "@/lib/diagnostico/normalizar";
import { P } from "@/lib/diagnostico/perguntas";
import { etiquetar, segredoDoFreio } from "@/lib/diagnostico/rate-limit";
import { reservarPedidoImplantacao } from "./freio";
import { origemImplantacao } from "./origem";

export type EstadoPedido = { status: "inicial" | "enviado" | "erro"; mensagem?: string };

function lerTexto(dados: FormData, campo: string): string {
  const valor = dados.get(campo);
  return typeof valor === "string" ? valor.trim() : "";
}

export async function pedirContato(
  canal: string | undefined,
  _estado: EstadoPedido,
  formulario: FormData,
): Promise<EstadoPedido> {
  if (process.env.PILOTO_CTA_PROCESSOS !== "1") {
    return { status: "erro", mensagem: "A página de solicitação está indisponível." };
  }

  const nome = lerTexto(formulario, "nome");
  const email = lerTexto(formulario, "email");
  const resumo = lerTexto(formulario, "resumo");

  if (nome.length < 2 || nome.length > 100) {
    return { status: "erro", mensagem: "Informe um nome entre 2 e 100 caracteres." };
  }
  if (!pareceEmail(email)) {
    return { status: "erro", mensagem: "Informe um e-mail válido para o retorno." };
  }
  if (resumo.length > 1500) {
    return { status: "erro", mensagem: "O resumo deve ter até 1.500 caracteres." };
  }
  if (formulario.get("consentimento") !== "sim") {
    return { status: "erro", mensagem: "Confirme que a Infuser pode entrar em contato sobre este pedido." };
  }

  const origem = origemImplantacao(canal);
  let lead: { id: string; porte: string | null; tipo: "empresa" | "pessoal" };

  try {
    // A última origem encaminhada vem do Caddy, a única entrada do serviço.
    const encaminhado = (await headers()).get("x-forwarded-for");
    const ip = encaminhado?.split(",").at(-1)?.trim() || "sem-origem";
    const etiqueta = etiquetar(await segredoDoFreio(), "origem", `implantacao:${ip}`);
    if (!(await reservarPedidoImplantacao(etiqueta))) {
      return { status: "erro", mensagem: "Muitos pedidos desta origem. Tente novamente mais tarde." };
    }

    // A submissão curta preserva os dados de qualificação preenchidos em outro formulário.
    const { rows } = await sql<typeof lead>`
      WITH lead AS (
        INSERT INTO leads (nome, email, email_norm, origem, tipo, consentimento_em)
        VALUES (${nome}, ${email}, ${normalizarEmail(email)}, ${origem}, 'empresa', now())
        ON CONFLICT (email_norm, COALESCE(whatsapp_norm, '')) DO UPDATE
          SET nome = EXCLUDED.nome, origem = EXCLUDED.origem, atualizado_em = now()
        RETURNING id, porte, tipo
      ), resumo_opcional AS (
        INSERT INTO respostas (lead_id, pergunta_id, valor, versao_perguntas)
        SELECT id, ${P.PROCESSO}, ${JSON.stringify(resumo)}::jsonb, 'implantacao-v1'
        FROM lead WHERE ${resumo} <> ''
      ), avaliacao AS (
        INSERT INTO avaliacoes (lead_id, score, faixa, pontos_por_criterio, versao_score)
        SELECT id, 0, 'revisao', '[]'::jsonb, 'implantacao-revisao-manual-v1' FROM lead
      )
      SELECT id, porte, tipo FROM lead
    `;
    const salvo = rows[0];
    if (!salvo) throw new Error("pedido sem registro");
    lead = salvo;
  } catch {
    console.error("[implantacao] falha ao gravar pedido");
    return { status: "erro", mensagem: "Não foi possível registrar o pedido. Tente novamente em instantes." };
  }

  after(() => publicarLeadRegistrado({
    leadId: lead.id, origem, faixa: "revisao", score: 0, porte: lead.porte, tipo: lead.tipo,
  }));

  return { status: "enviado" };
}
