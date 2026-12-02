import { paginaDoHub } from "@/lib/estudos/arquivos";
import { CABECALHOS_PRIVADOS, pessoaLogada } from "@/lib/estudos/sessao";

/** O hub só existe para quem tem sessão; o resto vai para o login. */
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const pessoa = await pessoaLogada();
  if (!pessoa) {
    return new Response(null, { status: 303, headers: { ...CABECALHOS_PRIVADOS, location: "/estudos/entrar" } });
  }
  return new Response(await paginaDoHub(pessoa), {
    headers: { ...CABECALHOS_PRIVADOS, "content-type": "text/html; charset=utf-8" },
  });
}
