import { lerArquivo } from "@/lib/estudos/arquivos";
import { arquivoPermitido } from "@/lib/estudos/codigo";
import { CABECALHOS_PRIVADOS, naoAutorizado, pessoaLogada } from "@/lib/estudos/sessao";

/** Script, logo e dados do hub: lista fechada, e só com sessão válida. */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ arquivo: string[] }> },
): Promise<Response> {
  if (!(await pessoaLogada())) return naoAutorizado();

  const permitido = arquivoPermitido((await params).arquivo);
  if (!permitido) return new Response("not found", { status: 404, headers: CABECALHOS_PRIVADOS });

  let conteudo: Buffer;
  try {
    conteudo = await lerArquivo(permitido.caminho);
  } catch {
    return new Response("not found", { status: 404, headers: CABECALHOS_PRIVADOS });
  }
  return new Response(new Uint8Array(conteudo), {
    headers: { ...CABECALHOS_PRIVADOS, "content-type": permitido.tipo },
  });
}
