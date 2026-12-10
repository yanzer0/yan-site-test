import { emTransacao } from "@/lib/diagnostico/banco";
import { LIMITE_CADASTRO_ORIGEM } from "@/lib/diagnostico/rate-limit";

export function reservarPedidoImplantacao(etiqueta: string): Promise<boolean> {
  return emTransacao(async (cliente) => {
    // Leia a janela só depois de adquirir o lock. Outra instância pode ter reservado uma vaga.
    await cliente.query("SELECT pg_advisory_xact_lock(hashtextextended($1::text, 0))", [etiqueta]);
    const { rows } = await cliente.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM tentativas_acesso
       WHERE chave = $1 AND acao = 'cadastro'
       AND ocorreu_em > clock_timestamp() - make_interval(mins => $2::int)`,
      [etiqueta, LIMITE_CADASTRO_ORIGEM.janelaMinutos],
    );
    if (rows[0].n >= LIMITE_CADASTRO_ORIGEM.tentativas) return false;
    await cliente.query(
      "INSERT INTO tentativas_acesso (chave, acao, sucesso) VALUES ($1, 'cadastro', true)",
      [etiqueta],
    );
    return true;
  });
}
