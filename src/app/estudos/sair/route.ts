import { cookies } from "next/headers";

import { sha256, tokenValido } from "@/lib/estudos/codigo";
import { encerrarSessao } from "@/lib/estudos/db";
import { CABECALHOS_PRIVADOS, chamadaDaPropriaPagina, COOKIE_ESTUDOS } from "@/lib/estudos/sessao";

export const dynamic = "force-dynamic";

/** Encerra a sessão no banco e apaga o cookie. Só aceita chamada da própria página. */
export async function POST(request: Request): Promise<Response> {
  if (!chamadaDaPropriaPagina(request)) return new Response(null, { status: 403, headers: CABECALHOS_PRIVADOS });
  const jar = await cookies();
  const token = jar.get(COOKIE_ESTUDOS)?.value;
  if (tokenValido(token)) await encerrarSessao(sha256(token));
  jar.delete({ name: COOKIE_ESTUDOS, path: "/estudos" });
  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...CABECALHOS_PRIVADOS, "content-type": "application/json; charset=utf-8" },
  });
}
