import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOGO_INFUSER_V2 } from "../logo-infuser";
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
        {/* O lockup oficial já é uma URI embutida. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="implantacao-logo" src={LOGO_INFUSER_V2} alt="Infuser" width={132} height={30} />
        <div className="implantacao-layout">
          <header className="implantacao-intro">
            <h1>Vamos avaliar como implantar seu processo.</h1>
            <p>Traga o ponto que você quer mudar. A Infuser vai conversar com você sobre o que integrar, como tratar as exceções e o que medir num primeiro piloto.</p>
          </header>
          <FormularioImplantacao canal={typeof origem === "string" ? origem : undefined} />
        </div>
      </div>
    </main>
  );
}
