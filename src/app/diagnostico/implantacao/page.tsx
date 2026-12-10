import type { Metadata } from "next";
import Image from "next/image";
import { Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { FormularioImplantacao } from "./formulario";
import "./implantacao.css";

export const metadata: Metadata = {
  title: "Avaliar a implantação do seu processo | Infuser",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ImplantacaoPage({
  searchParams,
}: {
  searchParams: Promise<{ origem?: string | string[] }>;
}) {
  if (process.env.PILOTO_CTA_PROCESSOS !== "1") notFound();
  const { origem } = await searchParams;

  return (
    <main className="implantacao">
      <div className="implantacao-pagina">
        <header className="implantacao-barra">
          <Image src="/estudio/lockup-horizontal-light.svg" alt="Infuser" width={132} height={28} unoptimized />
          <span>Diagnóstico de processos</span>
        </header>
        <div className="implantacao-layout">
          <section className="implantacao-intro" aria-labelledby="implantacao-titulo">
            <h1 id="implantacao-titulo">Implantação do seu processo</h1>
            <p>Traga o trecho que você quer mudar. A gente avalia o que integrar, como tratar as exceções e o que medir no primeiro piloto.</p>
          </section>
          <FormularioImplantacao canal={typeof origem === "string" ? origem : undefined} />
          <aside className="implantacao-proximo" aria-labelledby="implantacao-retorno">
            <span className="implantacao-etapa" aria-hidden="true"><Mail size={17} strokeWidth={1.7} /></span>
            <div>
              <h2 id="implantacao-retorno">Depois do envio</h2>
              <p>A equipe da Infuser lê seu pedido e responde pelo e-mail informado.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
