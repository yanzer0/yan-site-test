import type { Metadata } from "next";

import { Botao } from "@/components/institucional/Botao";
import { CasosFiltro } from "@/components/institucional/CasosFiltro";
import { EsteiraCasos } from "@/components/institucional/EsteiraCasos";
import { Fecho } from "@/components/institucional/Fecho";
import { Topo } from "@/components/institucional/Topo";

import "../institucional.css";
import "../pecas.css";

/**
 * Every delivered case on one page, same identity and noindex as the institutional preview it belongs to.
 * The header sits on the night colour, the list on the day colour, and the page ends at the footer.
 */
export const metadata: Metadata = {
  title: "Casos | Infuser",
  description: "Processos de clientes da Infuser que já rodam com IA, contados por segmento e pelo que foi entregue.",
  robots: { index: false, follow: false },
};

export default function CasosPage() {
  return (
    <div className="ins ins--casos" data-tema="dia">
      <Topo cta={<Botao />} base="/institucional" />
      <main>
        <section id="topo" className="ins-sec casos-cab" data-tema="noite">
          <div className="indice__miolo">
            <h1>Processos que já rodam com IA, em empresas reais.</h1>
            <p>Cada linha é um cliente da Infuser. O nome fica de fora porque a operação é deles.</p>
          </div>
          <EsteiraCasos />
        </section>

        <section className="ins-sec indice" data-tema="dia" aria-label="Casos">
          <div className="indice__miolo">
            <CasosFiltro />
          </div>
        </section>

        <Fecho cta={<Botao />} base="/institucional" />
      </main>
    </div>
  );
}
