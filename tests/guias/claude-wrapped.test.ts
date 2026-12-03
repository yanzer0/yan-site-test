import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { GET } from "@/app/guia-claude-wrapped/route";
import { GET as retrospectiva } from "@/app/retrospectiva/route";
import { GET as wrapped } from "@/app/wrapped/route";
import { guiaPorCaminho, destinoDoGuia, CATALOGO_CENTRAL } from "@/lib/guias/catalogo";

describe("guia RETROSPECTIVA do Claude Wrapped", () => {
  it("resolve o caminho canônico, os atalhos, o HTML e o sublink para o guia gratuito", () => {
    for (const path of ["/guia-claude-wrapped", "/retrospectiva", "/wrapped", "/guia-claude-wrapped.html", "/guias/claude-wrapped"]) {
      expect(guiaPorCaminho(path)?.slug).toBe("claude-wrapped");
    }
    expect(destinoDoGuia("claude-wrapped")).toBe("/guia-claude-wrapped");
    expect(CATALOGO_CENTRAL.find((item) => item.slug === "claude-wrapped")).toMatchObject({ estado: "Gratuito", tipo: "Guia", categoria: "Claude e agentes", caminho: "/guias/claude-wrapped" });
  });

  it("serve o mesmo HTML nas três rotas, com CTA do Segundo Cérebro, sem preço e com loader consentido", async () => {
    const [canonico, curto, outro] = await Promise.all([GET().text(), retrospectiva().text(), wrapped().text()]);
    expect(curto).toBe(canonico); expect(outro).toBe(canonico);
    expect(canonico).toContain('https://useinfuser.com/guia-claude-wrapped"');
    expect(canonico).toContain('href="https://useinfuser.com/kit-segundo-cerebro"');
    expect(canonico).toContain("https://github.com/feBittar/claude-wrapped");
    expect(canonico).not.toContain("pay.hotmart.com");
    expect(canonico).not.toMatch(/R\$\s?\d/);
    expect(canonico).not.toContain("\u2014");
    expect(canonico).toContain('id="chkcount"');
    expect(canonico).toContain('/guias/marketing.js?v=20261028-1');
  });

  it("as quatro imagens referenciadas existem em public", async () => {
    const html = await GET().text();
    for (const n of [1, 2, 3, 4]) {
      const src = `/guias/claude-wrapped/quadro-${n}.webp`;
      expect(html).toContain(`src="${src}"`);
      expect(existsSync(`public${src}`) && statSync(`public${src}`).size > 1000, src).toBe(true);
    }
  });
});
