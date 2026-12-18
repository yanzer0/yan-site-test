import type { CSSProperties } from "react";

/**
 * Movement 5 integrations card, from the Trami template (Profitize, section 04): the Painel OS in the middle and the
 * systems the company already uses around it, tied by curved wires. Markup and design positions are the template's;
 * the wires and the running light come from motion/integracoes.ts. Icons are the template's own sprite.
 * The names are generic categories, never a client or a brand. `sit` lists the example situations (conteudo.ts) that
 * use each system: the steps over the card (motion/integracoes.ts) light only those.
 */

const APPS = [
  { nome: "E-mail", sit: "1 3 4", icone: "envelope", x: 246, y: 81, xm: 104, ym: 96 },
  { nome: "Planilhas", sit: "2 4", icone: "planilha", x: 469, y: 69, xm: 300, ym: 70 },
  { nome: "Chat", sit: "1 3 4", icone: "chat", x: 721, y: 80, xm: 496, ym: 100 },
  { nome: "Agenda", sit: "4", icone: "agenda", x: 929, y: 102, xm: 528, ym: 222 },
  { nome: "Pagamentos", sit: "2", icone: "cartao", x: 186, y: 192, xm: 72, ym: 226 },
  { nome: "Notas fiscais", sit: "1 2", icone: "nota", x: 1002, y: 206, xm: 500, ym: 356 },
  { nome: "Arquivos", sit: "4", icone: "nuvem", x: 154, y: 311, xm: 100, ym: 362 },
  { nome: "Banco de dados", sit: "1 2 3 4", icone: "tabelas", x: 352, y: 350, xm: 186, ym: 478 },
  { nome: "Avisos", sit: "1 3", icone: "sino", x: 517, y: 390, xm: 300, ym: 562 },
  { nome: "CRM", sit: "3", icone: "pessoa", x: 692, y: 373, xm: 474, ym: 568 },
  { nome: "Loja virtual", sit: "1", icone: "carrinho", x: 859, y: 297, xm: 414, ym: 474 },
  { nome: "Relatórios", sit: "2", icone: "barras", x: 1045, y: 354, xm: 126, ym: 568 },
] as const;

const ICONES: Record<string, string> = {
  envelope:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="3.2" y="5" width="13.6" height="10" rx="1.8"/><path d="m3.8 6 6.2 4.7L16.2 6"/></g>',
  planilha:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3.4" y="4.2" width="13.2" height="11.6" rx="1.6"/><path d="M3.4 8.3h13.2M3.4 12h13.2M8 8.3v7.5"/></g>',
  chat: '<path d="M10 3.8c3.8 0 6.6 2.4 6.6 5.6S13.8 15 10 15c-.9 0-1.7-.1-2.5-.4L4.2 16l.9-2.8C4 12.2 3.4 10.9 3.4 9.4 3.4 6.2 6.2 3.8 10 3.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><g fill="currentColor"><circle cx="7.2" cy="9.4" r=".95"/><circle cx="10" cy="9.4" r=".95"/><circle cx="12.8" cy="9.4" r=".95"/></g>',
  agenda:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="3.6" y="5" width="12.8" height="11.2" rx="1.8"/><path d="M3.6 8.8h12.8M7.2 3.6v2.8M12.8 3.6v2.8"/></g>',
  cartao:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="2.8" y="5.2" width="14.4" height="9.6" rx="1.8"/><path d="M2.8 8.6h14.4M5.6 12h3"/></g>',
  nota: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M5.4 3.2h6.3l3 3V16.8H5.4z"/><path d="M11.4 3.4v3.2h3.2M7.8 10.4h4.4M7.8 13.2h4.4"/></g>',
  nuvem:
    '<path d="M6.3 15.2a3.3 3.3 0 0 1-.4-6.6 4.3 4.3 0 0 1 8.3 1.1 2.8 2.8 0 0 1-.3 5.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  tabelas:
    '<g fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="10" cy="5.2" rx="5.8" ry="2.2"/><path d="M4.2 5.2v9.6c0 1.2 2.6 2.2 5.8 2.2s5.8-1 5.8-2.2V5.2M4.2 10c0 1.2 2.6 2.2 5.8 2.2s5.8-1 5.8-2.2"/></g>',
  sino: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.4 13.6V9.2a4.6 4.6 0 0 1 9.2 0v4.4l1.4 1.4H4z"/><path d="M8.4 17.2h3.2"/></g>',
  pessoa:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="7.2" r="3"/><path d="M4.6 16.4a5.4 5.4 0 0 1 10.8 0"/></g>',
  carrinho:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M2.8 4h2.1l1.7 8.1h8l1.5-5.9H5.5"/><circle cx="8" cy="15.3" r="1"/><circle cx="14" cy="15.3" r="1"/></g>',
  barras:
    '<path d="M4.6 15.6v-3.4M8.2 15.6V9.4M11.8 15.6V6.8M15.4 15.6V4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  check:
    '<path d="m5.2 10.4 3.1 3.1 6.6-6.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
};

function Icone({ nome }: { nome: string }) {
  return <svg viewBox="0 0 20 20" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONES[nome] }} />;
}

export function Integracoes() {
  return (
    <div className="itg" data-integracoes="">
      <div className="itg__card">
        <div className="itg__palco" data-integra="">
          <svg className="itg__fios" viewBox="0 0 1200 480" aria-hidden="true" data-fios="" />
          <ul className="itg__apps" aria-label="Sistemas que a empresa já usa">
            {APPS.map((a) => (
              <li
                key={a.nome}
                className="itg__app"
                data-sit={a.sit}
                data-x={a.x}
                data-y={a.y}
                data-xm={a.xm}
                data-ym={a.ym}
                style={{ "--x": `${a.x}px`, "--y": `${a.y}px`, "--xm": `${a.xm}px`, "--ym": `${a.ym}px` } as CSSProperties}
              >
                <Icone nome={a.icone} />
                <span className="itg__nome">{a.nome}</span>
                <i className="itg__ok" aria-hidden="true">
                  <Icone nome="check" />
                </i>
              </li>
            ))}
          </ul>
          <span className="itg__hub" aria-hidden="true">
            <i />
          </span>
        </div>
        <img
          className="itg__copa"
          src="/institucional/amanhecer/hero-copa-1100.webp"
          srcSet="/institucional/amanhecer/hero-copa-1100.webp 1100w, /institucional/amanhecer/hero-copa.webp 1672w"
          sizes="1300px"
          alt=""
          width={1672}
          height={425}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
}
