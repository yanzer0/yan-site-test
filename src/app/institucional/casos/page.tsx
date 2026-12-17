import type { Metadata } from "next";
import Image from "next/image";
import { SemOrfas } from "@/components/institucional/SemOrfas";

import { Botao } from "@/components/institucional/Botao";
import { CasosFiltro } from "@/components/institucional/CasosFiltro";
import { EsteiraCasos } from "@/components/institucional/EsteiraCasos";
import { Fecho } from "@/components/institucional/Fecho";
import { MarcaHtml } from "@/components/institucional/MarcaHtml";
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
      <MarcaHtml />
      <SemOrfas />
      <Topo cta={<Botao />} base="/institucional" />
      <main>
        <section id="topo" className="ins-sec casos-cab" data-tema="noite">
          {/* the landscape of the movement 4 dawn in two layers: sky and mountains behind the conveyor, the canopy in front */}
          <div className="cab__camada cab__fundo" aria-hidden="true">
            <div className="cab__palco">
              <Image
                className="cab__paisagem"
                src="/institucional/amanhecer/hero-fundo.webp"
                alt=""
                width={1672}
                height={941}
                sizes="(max-width: 760px) 1100px, 100vw"
                priority
              />
            </div>
          </div>
          <div className="indice__miolo">
            <h1>Processos que já rodam com IA, em empresas reais.</h1>
            <p>Cada linha é um cliente da Infuser. O nome fica de fora porque a operação é deles.</p>
          </div>
          <EsteiraCasos />
          <div className="cab__camada cab__copa" aria-hidden="true">
            <div className="cab__palco">
              <Image
                className="cab__copa-img"
                src="/institucional/amanhecer/hero-copa.webp"
                alt=""
                width={1672}
                height={425}
                sizes="(max-width: 760px) 1100px, 100vw"
              />
            </div>
          </div>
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
