import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import InstitucionalPage, { metadata } from "@/app/institucional/page";

/**
 * What the server sends for /institucional (slice 1 of the new site).
 *
 * Expected strings are copied from the approved copy
 * (_projetos/site-infuser/copy-do-site.md in the brain), not from the
 * component, so a silent edit of the text fails here.
 */

const markup = renderToStaticMarkup(<InstitucionalPage />);

function textoDe(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const texto = textoDe(markup);

describe("/institucional", () => {
  it("is open to search since it went live", () => {
    expect(metadata.robots).toBeUndefined();
  });

  it("gives the link preview (WhatsApp, LinkedIn) an absolute 1200x630 image of the opening", () => {
    expect(String(metadata.metadataBase)).toBe("https://useinfuser.com/");
    const og = metadata.openGraph as { url?: string; images?: { url: string; width: number; height: number }[] };
    expect(og.url).toBe("/institucional");
    expect(og.images).toEqual([expect.objectContaining({ url: "/institucional/og.jpg", width: 1200, height: 630 })]);
  });

  it("starts the sky opening only after the Infuser layer, with a longer copy failsafe while that layer plays", () => {
    expect(markup).toContain('dataset.entrada==="aberta"?12:3');
  });

  it("has exactly one main heading", () => {
    expect(markup.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it("ships the approved copy in the server HTML", () => {
    const trechos = [
      "IA trabalhando nos processos da sua empresa. Na ordem certa.",
      "Esse caminho tem nome: Protocolo Catalisador.",
      "22h07 de uma terça-feira.",
      "Os dois saíram da memória de alguém.",
      "A sua empresa só sabe o que você lembra.",
      "Quantas ferramentas de IA a sua empresa já assinou que hoje ninguém abre?",
      "Nos dois casos a culpa caiu na sua equipe, ou na IA. O problema estava na ordem.",
      "A IA não é o primeiro passo.",
      "A gente assiste o seu processo acontecer.",
      "A gente corta o que não precisava existir.",
      "Só agora a IA entra. De três jeitos.",
      "O trabalho passa a acontecer numa tela só.",
      "Tudo conectado ao que a empresa já usa.",
      "A rotina antiga só sai quando a nova provar que funciona.",
      "E o resto da empresa?",
      "Qual processo da sua empresa a gente olha primeiro?",
    ];
    for (const trecho of trechos) expect(texto).toContain(trecho);
  });

  it("ships every O que você recebe as a tilting pass, with the approved label in the server HTML", () => {
    expect(markup.match(/class="hc recebe recebe--(escuro|claro)"/g)?.length).toBe(6);
    expect(markup.match(/<strong>O que você recebe:<\/strong>/g)?.length).toBe(6);
  });

  it("shows the three ways the AI enters a process in movement 3", () => {
    for (const nome of ["Automação", "Agente", "Assistente"]) expect(texto).toContain(nome);
    expect(texto).toContain("Assume a etapa inteira.");
    expect(texto).toContain("Junta a informação, confere e sugere.");
    expect(texto).toContain("Vira o chat que tira a dúvida do time");
  });

  it("renders all four example situations, with the first one chosen", () => {
    expect(texto).toContain("O pedido chega por todo lado e alguma coisa sempre passa.");
    expect(texto).toContain("Cada um guarda a informação num lugar.");
    expect(texto).toContain("Os três canais viram uma entrada só.");
    expect(texto).toContain("Os lançamentos vêm direto do sistema onde nascem.");
    expect(markup).toMatch(/id="sit-1"[^>]*checked|checked[^>]*id="sit-1"/);
  });

  it("shows the real Painel OS capture in movement 4 instead of the placeholder", () => {
    expect(markup).toContain("painel-os-inicio.webp");
    expect(markup).toContain('alt="Página inicial do Painel OS de uma empresa fictícia');
    expect(markup).not.toContain("am__marcador");
    expect(markup).not.toContain("am__janela");
    expect(texto).not.toContain("Todos os pedidos numa fila");
  });

  it("opens the Painel OS capture full screen from a labelled button", () => {
    expect(markup).toMatch(/<button[^>]*class="am__abrir"[^>]*aria-label="Ampliar a tela do Painel OS"/);
    expect(markup).toMatch(/<dialog[^>]*class="tela-cheia"/);
    expect(markup).toMatch(/<button[^>]*class="tela-cheia__fechar"[^>]*aria-label="Fechar"/);
  });

  it("keeps the first two movements on their own list style, apart from the movement 5 steps", () => {
    expect(markup).toContain('<ol class="passos">');
    expect(markup).toContain('<div class="giro">');
  });

  it("ships every movement 5 step line, with only the first one shown", () => {
    for (const rotulo of ["Pedidos", "Conferência", "Aprovação", "Informação"]) {
      expect(markup).toMatch(new RegExp(`class="giro__botao"[^>]*>${rotulo}</button>`));
    }
    expect(texto).toContain("Pedido aprovado entra no sistema de gestão sem ninguém digitar de novo");
    expect(texto).toContain("A tela lê o e-mail, a planilha e o sistema que a empresa autorizar. As fontes continuam onde estão");
    expect(markup.match(/class="giro__frase"[^>]*aria-hidden="false"/g)).toHaveLength(1);
  });

  it("compares the old routine with the new one through a keyboard-reachable slider", () => {
    expect(markup).toMatch(/role="slider"[^>]*tabindex="0"|tabindex="0"[^>]*role="slider"/);
    expect(markup).toContain('aria-label="Comparar a rotina antiga com a nova"');
    expect(texto).toContain("Rotina antiga");
    expect(texto).toContain("Rotina nova");
  });

  it("uses the same CTA label everywhere and points it at the diagnosis", () => {
    const ctas = markup.match(/<a class="ins-btn" href="\/diagnostico">Quero o mapa da minha operação<span class="ins-btn__seta"/g);
    expect(ctas?.length).toBeGreaterThanOrEqual(3);
    expect(markup).not.toMatch(/class="ins-btn" href="(?!\/diagnostico)/);
  });

  it("covers the page with the client area opening from the first paint, and never strands it without JS", () => {
    expect(markup).toMatch(/<div id="entrada" class="introScreen4 sem-js" role="img" aria-label="Abertura da Infuser">/);
    expect(markup).toContain('src="/institucional/abertura/brand.svg"');
    expect(markup).toContain('sessionStorage.getItem("infuser-entrada")');
  });

  it("picks the situation through an attribute, with a :has() fallback only when scripts are off", () => {
    expect(markup).toMatch(/<div class="ins"[^>]*data-situacao="1"/);
    expect(markup).toContain('<input type="radio" id="sit-2" name="situacao" value="2"/>');
    expect(markup).toContain('<noscript><style>.ins:has(#sit-2:checked) .ins-tela [data-sit="1"]');
    expect(markup).toContain('document.documentElement.setAttribute("data-ins","")');
  });

  it("puts the Central Infuser in the header, on the computer and in the phone panel", () => {
    const central = markup.match(/<a class="topo__central" href="https:\/\/useinfuser\.com\/central">Central Infuser<\/a>/g);
    expect(central).toHaveLength(2);
  });

  it("has no em dash or en dash in the visible text", () => {
    expect(texto).not.toMatch(/[–—]/);
  });
});
