/**
 * Fluxo de entrada no hub de estudos: pedir código e confirmar código.
 *
 * 🔴 Regras de segurança, todas obrigatórias:
 *   - E-mail fora da lista recebe a MESMA resposta e no MESMO tempo que um
 *     liberado. Ninguém descobre pela tela quem tem acesso.
 *   - Freio por conta (e-mail) e por origem (IP), com etiqueta HMAC; nunca
 *     e-mail ou IP em claro na tabela de tentativas.
 *   - Código só existe como HMAC no banco, vale 10 minutos, uma vez, e morre
 *     na quinta tentativa errada.
 *   - Sem chave de e-mail configurada, falha fechada: não cria código.
 */

import { normalizarEmail, pareceEmail } from "@/lib/diagnostico/normalizar";
import { etiquetar, ipDaRequisicao, segredoDoFreio } from "@/lib/diagnostico/rate-limit";

import { gerarCodigo, hmacCodigo, limparCodigo, novoToken, sha256, CODIGO_VALIDADE_MIN } from "./codigo";
import {
  contarTentativas,
  criarSessao,
  estaLiberado,
  gastarCodigo,
  gravarCodigo,
  limparTentativasAntigas,
  registrarTentativa,
} from "./db";

const LIMITES = {
  pedirConta: { n: 5, janelaMin: 60 },
  pedirOrigem: { n: 20, janelaMin: 60 },
  entrarConta: { n: 8, janelaMin: 15 },
  entrarOrigem: { n: 30, janelaMin: 15 },
} as const;

/** Tempo mínimo da resposta ao pedir código, igual para quem está e quem não está na lista. */
const TEMPO_MINIMO_MS = 1200;

export class ErroEnvioEmail extends Error {
  constructor(readonly status: number | null) {
    super("falha ao enviar o código por e-mail");
    this.name = "ErroEnvioEmail";
  }
}

export type ResultadoPedido = "enviado" | "email_invalido" | "muitas_tentativas" | "indisponivel";
export type ResultadoEntrada =
  | { ok: true; token: string }
  | { ok: false; motivo: "dados" | "codigo" | "muitas_tentativas" };

async function etiquetas(email: string, cabecalhos: Headers) {
  const segredo = await segredoDoFreio();
  return { segredo, conta: etiquetar(segredo, "conta", email), origem: etiquetar(segredo, "origem", ipDaRequisicao(cabecalhos)) };
}

async function esperarAte(inicio: number): Promise<void> {
  const falta = TEMPO_MINIMO_MS - (Date.now() - inicio);
  if (falta > 0) await new Promise((r) => setTimeout(r, falta));
}

/**
 * Pede um código. "enviado" é a resposta para qualquer e-mail válido, liberado
 * ou não: o e-mail só sai de fato para quem está na lista.
 */
export async function pedirCodigo(emailBruto: string, cabecalhos: Headers): Promise<ResultadoPedido> {
  const inicio = Date.now();
  const email = String(emailBruto ?? "").trim().slice(0, 254);
  if (!pareceEmail(email)) return "email_invalido";
  const emailNorm = normalizarEmail(email);

  try {
    const et = await etiquetas(emailNorm, cabecalhos);
    const [nConta, nOrigem] = await Promise.all([
      contarTentativas(et.conta, "pedir_codigo", LIMITES.pedirConta.janelaMin, false),
      contarTentativas(et.origem, "pedir_codigo", LIMITES.pedirOrigem.janelaMin, false),
    ]);
    if (nConta >= LIMITES.pedirConta.n || nOrigem >= LIMITES.pedirOrigem.n) {
      await esperarAte(inicio);
      return "muitas_tentativas";
    }
    await registrarTentativa([et.conta, et.origem], "pedir_codigo", true);

    if (await estaLiberado(emailNorm)) {
      const codigo = gerarCodigo();
      const gravou = await gravarCodigo(emailNorm, hmacCodigo(et.segredo, emailNorm, codigo));
      if (gravou) await enviarCodigo(email, codigo);
    }
    await esperarAte(inicio);
    return "enviado";
  } catch (erro) {
    // Sem dado pessoal no log: só o tipo do erro.
    console.error("estudos: pedir código falhou", erro instanceof Error ? erro.name : "desconhecido");
    await esperarAte(inicio);
    return "indisponivel";
  }
}

/** Confere o código e, no acerto, devolve o token da sessão nova (só ele vai para o cookie). */
export async function confirmarCodigo(emailBruto: string, codigoBruto: string, cabecalhos: Headers): Promise<ResultadoEntrada> {
  const email = String(emailBruto ?? "").trim().slice(0, 254);
  const codigo = limparCodigo(codigoBruto);
  if (!pareceEmail(email) || !codigo) return { ok: false, motivo: "dados" };
  const emailNorm = normalizarEmail(email);

  const et = await etiquetas(emailNorm, cabecalhos);
  const [nConta, nOrigem] = await Promise.all([
    contarTentativas(et.conta, "entrar", LIMITES.entrarConta.janelaMin, true),
    contarTentativas(et.origem, "entrar", LIMITES.entrarOrigem.janelaMin, true),
  ]);
  if (nConta >= LIMITES.entrarConta.n || nOrigem >= LIMITES.entrarOrigem.n) {
    return { ok: false, motivo: "muitas_tentativas" };
  }

  const acertou = await gastarCodigo(emailNorm, hmacCodigo(et.segredo, emailNorm, codigo));
  await registrarTentativa([et.conta, et.origem], "entrar", acertou);
  await limparTentativasAntigas();
  if (!acertou) return { ok: false, motivo: "codigo" };

  const token = novoToken();
  await criarSessao(emailNorm, sha256(token));
  return { ok: true, token };
}

/** Envio pelo Resend. Sem chave ou remetente configurados, recusa em vez de fingir que enviou. */
async function enviarCodigo(email: string, codigo: string): Promise<void> {
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.ESTUDOS_EMAIL_FROM;
  if (!chave || !remetente) throw new ErroEnvioEmail(null);

  const texto = [
    `Seu código de acesso aos Estudos da Infuser: ${codigo}`,
    "",
    `Ele vale por ${CODIGO_VALIDADE_MIN} minutos e só pode ser usado uma vez.`,
    "Se você não pediu este código, ignore este e-mail.",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0C0C0A;font-size:15px;line-height:1.5">
<p>Seu código de acesso aos Estudos da Infuser:</p>
<p style="font-size:30px;font-weight:700;letter-spacing:6px;margin:12px 0">${codigo}</p>
<p>Ele vale por ${CODIGO_VALIDADE_MIN} minutos e só pode ser usado uma vez.</p>
<p style="color:#5F625B">Se você não pediu este código, ignore este e-mail.</p></div>`;

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${chave}`, "content-type": "application/json" },
    body: JSON.stringify({ from: remetente, to: [email], subject: `Seu código de acesso: ${codigo}`, text: texto, html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resp.ok) throw new ErroEnvioEmail(resp.status);
}
