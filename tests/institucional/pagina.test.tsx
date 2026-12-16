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
  it("stays out of search while it is a preview", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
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
      "Isso foi um exemplo. O próximo processo é o seu.",
      "Exemplo com empresa e dados fictícios.",
    ];
    for (const trecho of trechos) expect(texto).toContain(trecho);
  });

  it("renders all four example situations, with the first one chosen", () => {
    expect(texto).toContain("O pedido chega por todo lado e alguma coisa sempre passa.");
    expect(texto).toContain("Cada um guarda a informação num lugar.");
    expect(texto).toContain("Pedido aprovado entra no sistema de gestão sem ninguém digitar de novo");
    expect(texto).toContain("A planilha de conferência deixa de existir");
    expect(markup).toMatch(/id="sit-1"[^>]*checked|checked[^>]*id="sit-1"/);
  });

  it("uses the same CTA label everywhere and points it at the diagnosis", () => {
    const ctas = markup.match(/<a class="ins-btn" href="\/diagnostico">Quero o mapa da minha operação<\/a>/g);
    expect(ctas?.length).toBeGreaterThanOrEqual(3);
    expect(markup).not.toMatch(/class="ins-btn" href="(?!\/diagnostico)/);
  });

  it("has no em dash or en dash in the visible text", () => {
    expect(texto).not.toMatch(/[–—]/);
  });
});
