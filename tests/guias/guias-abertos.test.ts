import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { protegerGuia } from "@/middleware";
import { GUIAS_ABERTOS, guiaPorSlug } from "@/lib/guias/catalogo";

const SEGREDO_ANTERIOR = process.env.GUIAS_ACCESS_SECRET;

describe("guias abertos para o Google", () => {
  beforeEach(() => { process.env.GUIAS_ACCESS_SECRET = "x".repeat(40); });
  afterEach(() => { process.env.GUIAS_ACCESS_SECRET = SEGREDO_ANTERIOR; });

  it("abre sem cadastro e sem noindex nos caminhos oficiais", async () => {
    for (const slug of GUIAS_ABERTOS) {
      const guia = guiaPorSlug(slug);
      expect(guia, slug).toBeDefined();
      const resposta = await protegerGuia(new NextRequest(`https://useinfuser.com${guia?.caminho}`));
      expect(resposta.headers.get("location"), slug).toBeNull();
      expect(resposta.headers.get("x-robots-tag"), slug).toBeNull();
    }
  });

  it("guia fechado continua mandando para o cadastro, com noindex", async () => {
    const resposta = await protegerGuia(new NextRequest("https://useinfuser.com/guia-skill"));
    expect(resposta.status).toBe(307);
    expect(resposta.headers.get("location")).toContain("/guias/acesso?guia=skills");
    expect(resposta.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("a central continua fechada", async () => {
    const resposta = await protegerGuia(new NextRequest("https://useinfuser.com/central"));
    expect(resposta.status).toBe(307);
    expect(resposta.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("cada guia aberto declara o canônico e o og:url no endereço oficial", () => {
    for (const slug of GUIAS_ABERTOS) {
      const guia = guiaPorSlug(slug);
      const html = readFileSync(resolve("public", guia?.arquivo ?? ""), "utf8");
      const oficial = `https://useinfuser.com${guia?.caminho}`;
      expect(html, slug).toContain(`<link rel="canonical" href="${oficial}">`);
      expect(html, slug).toContain(`<meta property="og:url" content="${oficial}">`);
    }
  });
});
