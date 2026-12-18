import { describe, expect, it } from "vitest";
import sitemap from "../../src/app/sitemap";
import robots from "../../src/app/robots";

describe("sitemap e robots", () => {
  it("lista só o endereço oficial, sem www", () => {
    const urls = sitemap().map((entrada) => entrada.url);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url).toMatch(/^https:\/\/useinfuser\.com(\/|$)/);
    expect(urls).toContain("https://useinfuser.com");
    expect(urls).toContain("https://useinfuser.com/institucional");
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("deixa de fora as áreas fechadas e os guias que pedem cadastro", () => {
    const urls = sitemap().map((entrada) => entrada.url);
    for (const fechado of ["/leads", "/mapa", "/roteiro", "/estudos", "/guias", "/central", "/diagnostico/obrigado", "/guia-skill"]) {
      expect(urls.some((url) => url.includes(fechado))).toBe(false);
    }
  });

  it("inclui os cinco guias abertos pelo caminho oficial", () => {
    const urls = sitemap().map((entrada) => entrada.url);
    for (const caminho of ["/guia-mapeamento-processos", "/reforma-tributaria", "/guia-planilhas-com-claude", "/guia-claude-na-reuniao", "/guia-clickup"]) {
      expect(urls).toContain(`https://useinfuser.com${caminho}`);
    }
  });

  it("robots libera o rastreamento e aponta para o sitemap oficial", () => {
    const regras = robots();
    expect(regras.sitemap).toBe("https://useinfuser.com/sitemap.xml");
    expect(regras.rules).toEqual({ userAgent: "*", allow: "/" });
  });
});
