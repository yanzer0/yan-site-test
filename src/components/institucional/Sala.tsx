import type { ReactNode } from "react";

/**
 * The opening room, ported from the Hook template (sections/sala.html). A box in perspective: ceiling, floor and side
 * walls carry the noise of an operation run from memory (fictional, decorative, aria-hidden); the back wall is the
 * screen, and it holds the real opening copy passed as `children`. Motion lives in motion/sala.ts; without it the
 * room is still drawn and the back wall reads as a normal section.
 */

function Aj({ t, enche, className = "" }: { t: string; enche?: number; className?: string }) {
  return (
    <div className={`aj ${className}`} data-ajuste="" data-enche={enche}>
      <span className="aj__t">{t}</span>
    </div>
  );
}

function Rotulos({ itens }: { itens: string[] }) {
  return (
    <p className="rotulos">
      {itens.map((i) => (
        <span key={i}>{i}</span>
      ))}
    </p>
  );
}

export function Sala({ children }: { children: ReactNode }) {
  return (
    <section id="topo" className="sala" data-sala="" data-marco="abertura" data-tema="noite">
      <div className="sala__palco" data-palco="">
        <div className="sala__camera" data-camera="">
          <div className="parede parede--teto" aria-hidden="true">
            <div className="bloco bloco--tinta teto__nome">
              <Rotulos itens={["Grupo da empresa", "22h07"]} />
              <Aj t="Quanto fechamos hoje?" enche={0.86} />
            </div>
            <div className="bloco bloco--destaque teto__faixa">
              <Rotulos itens={["Dois números", "Nenhum conferido"]} />
              <div className="teto__linhas">
                <Aj t="R$ 48.210?" />
                <Aj t="R$ 51.930?" />
              </div>
            </div>
          </div>

          <div className="parede parede--chao" aria-hidden="true">
            <Aj className="faixa faixa--destaque" t="Chegou pelo WhatsApp" enche={0.74} />
            <Aj className="faixa faixa--cinza" t="Chegou por e-mail" enche={0.74} />
            <Aj className="faixa faixa--papel" t="Anota no caderno" enche={0.74} />
            <Aj className="faixa faixa--cinza-destaque" t="Digita de novo" enche={0.74} />
          </div>

          <div className="parede parede--esq" aria-hidden="true">
            <div className="bloco bloco--tinta esq__bloco">
              <Rotulos itens={["planilha_final_v3.xlsx", "Só uma pessoa abre"]} />
              <div className="esq__linhas">
                <Aj t="Tá com" />
                <Aj t="a Bia" />
              </div>
            </div>
          </div>

          <div className="parede parede--dir" aria-hidden="true">
            <div className="dir__selos">
              <div className="bloco bloco--tinta selo">
                <Rotulos itens={["Áudio"]} />
                <div className="selo__linhas">
                  <Aj t="2:14" />
                  <Aj t="sem ouvir" />
                </div>
              </div>
              <div className="bloco bloco--destaque selo">
                <Rotulos itens={["Pedido"]} />
                <div className="selo__linhas">
                  <Aj t="3 canais" />
                  <Aj t="1 pedido" />
                </div>
              </div>
            </div>
            <div className="bloco bloco--papel dir__frase-bloco">
              <Rotulos itens={["Vou ver e te falo", "Ninguém volta"]} />
              <div className="dir__frase">
                <Aj t="Alguém" />
                <Aj className="aj--destaque" t="confere" />
                <Aj t="isso?" />
              </div>
            </div>
          </div>

          <div className="parede parede--fundo">
            <div className="fundo__arte" data-arte="">
              <canvas className="campo" aria-hidden="true" data-campo="" />
            </div>
            <div className="fundo__conteudo">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
