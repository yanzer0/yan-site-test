import { PROGRESSO_MAX_BYTES } from "@/lib/estudos/codigo";
import { gravarProgresso, lerProgresso } from "@/lib/estudos/db";
import { CABECALHOS_PRIVADOS, chamadaDaPropriaPagina, naoAutorizado, pessoaLogada } from "@/lib/estudos/sessao";

export const dynamic = "force-dynamic";

const JSON_HEADERS = { ...CABECALHOS_PRIVADOS, "content-type": "application/json; charset=utf-8" };

/** O progresso de quem está logado, mais o papel (a página decide se mostra a aba Time). */
export async function GET(): Promise<Response> {
  const pessoa = await pessoaLogada();
  if (!pessoa) return naoAutorizado();
  const dados = await lerProgresso(pessoa.emailNorm);
  return new Response(JSON.stringify({ dados, papel: pessoa.papel, email: pessoa.email }), { headers: JSON_HEADERS });
}

/** Grava o progresso inteiro (objeto JSON, até 200 KB). Cada um só escreve o próprio. */
export async function PUT(request: Request): Promise<Response> {
  const pessoa = await pessoaLogada();
  if (!pessoa) return naoAutorizado();
  if (!chamadaDaPropriaPagina(request)) return new Response(null, { status: 403, headers: CABECALHOS_PRIVADOS });

  if (Number(request.headers.get("content-length") ?? 0) > PROGRESSO_MAX_BYTES) {
    return new Response(JSON.stringify({ erro: "grande_demais" }), { status: 413, headers: JSON_HEADERS });
  }
  const texto = await request.text();
  if (texto.length > PROGRESSO_MAX_BYTES) {
    return new Response(JSON.stringify({ erro: "grande_demais" }), { status: 413, headers: JSON_HEADERS });
  }
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    return new Response(JSON.stringify({ erro: "json_invalido" }), { status: 400, headers: JSON_HEADERS });
  }
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return new Response(JSON.stringify({ erro: "formato" }), { status: 400, headers: JSON_HEADERS });
  }
  await gravarProgresso(pessoa.emailNorm, JSON.stringify(dados));
  return new Response(JSON.stringify({ ok: true }), { headers: JSON_HEADERS });
}
