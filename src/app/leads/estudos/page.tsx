import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { dataBR } from "@/lib/diagnostico/leads-apresentacao";
import { adminLogado } from "@/lib/diagnostico/sessao";
import { listarLiberados } from "@/lib/estudos/db";
import { ativoAcao, liberarAcao, removerAcao } from "./acoes";
import "../leads.css";

export const metadata: Metadata = {
  title: "Acesso aos Estudos | Infuser",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ERROS: Record<string, string> = {
  email: "Esse e-mail não parece válido.",
  alvo: "E-mail inválido.",
};
const AVISOS: Record<string, string> = {
  liberado: "E-mail liberado. A pessoa já pode pedir o código em useinfuser.com/estudos.",
  desativado: "Acesso desativado. As sessões abertas caíram na hora.",
  reativado: "Acesso reativado.",
  removido: "E-mail removido, com o progresso dele.",
};

export default async function EstudosAcessoPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; aviso?: string }>;
}) {
  const admin = await adminLogado();
  if (!admin) redirect("/leads");

  const params = await searchParams;
  const erro = params.erro ? ERROS[params.erro] : undefined;
  const aviso = params.aviso ? AVISOS[params.aviso] : undefined;
  const pessoas = await listarLiberados();
  const ativos = pessoas.filter((p) => p.ativo).length;

  return (
    <main className="lp">
      <div className="lp-wrap" style={{ maxWidth: 760 }}>
        <Link className="lp-voltar" href="/leads/equipe">
          voltar para a equipe
        </Link>

        <h1 className="lp-titulo" style={{ marginTop: 10 }}>
          Acesso aos Estudos
        </h1>
        <p className="lp-sub">
          Só quem está nesta lista recebe o código de acesso em useinfuser.com/estudos. {ativos}{" "}
          {ativos === 1 ? "e-mail liberado." : "e-mails liberados."}
        </p>

        {erro && (
          <p className="lp-recado" data-tom="erro">
            {erro}
          </p>
        )}
        {aviso && !erro && (
          <p className="lp-recado" data-tom="aviso">
            {aviso}
          </p>
        )}

        <form action={liberarAcao} className="lp-bloco" style={{ display: "grid", gap: 12 }}>
          <div className="lp-campo" style={{ marginBottom: 0 }}>
            <label htmlFor="email">E-mail para liberar</label>
            <input id="email" name="email" type="email" required autoComplete="off" />
          </div>
          <div className="lp-campo" style={{ marginBottom: 0 }}>
            <label htmlFor="papel">Papel</label>
            <select id="papel" name="papel" defaultValue="aluno">
              <option value="aluno">Aluno: estuda e vê o próprio progresso</option>
              <option value="admin">Admin: também vê o progresso do time</option>
            </select>
          </div>
          <div>
            <button className="lp-botao" data-tom="bom" type="submit">
              Liberar acesso
            </button>
          </div>
        </form>

        {pessoas.map((p) => (
          <div key={p.emailNorm} className="lp-bloco">
            <div className="lp-pessoa">
              <div className="lp-pessoa-info">
                <div className="lp-pessoa-email">{p.email}</div>
                <div className="lp-selos" style={{ marginTop: 8 }}>
                  <span className="lp-selo" data-tom={p.ativo ? "bom" : "frio"}>
                    {p.ativo ? "Liberado" : "Desativado"}
                  </span>
                  {p.papel === "admin" && (
                    <span className="lp-selo" data-tom="frio">
                      admin
                    </span>
                  )}
                  <span className="lp-selo" data-tom="frio">
                    {p.ultimoAcessoEm ? `último acesso ${dataBR(p.ultimoAcessoEm)}` : "nunca entrou"}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <form action={ativoAcao}>
                  <input type="hidden" name="emailNorm" value={p.emailNorm} />
                  <input type="hidden" name="ativo" value={p.ativo ? "0" : "1"} />
                  <button className="lp-botao" data-tom={p.ativo ? "ruim" : "bom"} type="submit">
                    {p.ativo ? "Desativar" : "Reativar"}
                  </button>
                </form>
                {!p.ativo && (
                  <form action={removerAcao}>
                    <input type="hidden" name="emailNorm" value={p.emailNorm} />
                    <button className="lp-botao" data-tom="ruim" type="submit">
                      Remover
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
