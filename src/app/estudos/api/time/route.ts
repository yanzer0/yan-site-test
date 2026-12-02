import { normalizarEmail } from "@/lib/diagnostico/normalizar";
import { definirFormacao, progressoDoTime } from "@/lib/estudos/db";
import { CABECALHOS_PRIVADOS, chamadaDaPropriaPagina, naoAutorizado, pessoaLogada } from "@/lib/estudos/sessao";

export const dynamic = "force-dynamic";

const JSON_HEADERS = { ...CABECALHOS_PRIVADOS, "content-type": "application/json; charset=utf-8" };
const FORMACOES = new Set(["curso", "painel", "onboarding"]);

/** O progresso de todo mundo liberado. Só o papel admin vê. */
export async function GET(): Promise<Response> {
  const pessoa = await pessoaLogada();
  if (!pessoa || pessoa.papel !== "admin") return naoAutorizado();
  const linhas = await progressoDoTime();
  return new Response(
    JSON.stringify({ linhas: linhas.map((l) => ({ email: l.email, papel: l.papel, dados: l.dados })) }),
    { headers: JSON_HEADERS },
  );
}

/** O admin troca a trilha de formação de alguém: { email, formacao }. */
export async function PATCH(request: Request): Promise<Response> {
  const pessoa = await pessoaLogada();
  if (!pessoa || pessoa.papel !== "admin") return naoAutorizado();
  if (!chamadaDaPropriaPagina(request)) return new Response(null, { status: 403, headers: CABECALHOS_PRIVADOS });

  let corpo: { email?: unknown; formacao?: unknown };
  try {
    corpo = (await request.json()) as typeof corpo;
  } catch {
    return new Response(JSON.stringify({ erro: "json_invalido" }), { status: 400, headers: JSON_HEADERS });
  }
  const formacao = String(corpo.formacao ?? "");
  if (typeof corpo.email !== "string" || !FORMACOES.has(formacao)) {
    return new Response(JSON.stringify({ erro: "dados" }), { status: 400, headers: JSON_HEADERS });
  }
  const ok = await definirFormacao(normalizarEmail(corpo.email), formacao);
  return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 404, headers: JSON_HEADERS });
}
