import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import InstitucionalPage from "@/app/institucional/page";
import CasosPage, { metadata } from "@/app/institucional/casos/page";
import { CASOS, DUVIDAS } from "@/app/institucional/casos";

/** Round 22: the menu sections (Casos, Dúvidas) and the page with every case, as the server sends them. */

const home = renderToStaticMarkup(<InstitucionalPage />);
const casos = renderToStaticMarkup(<CasosPage />);

describe("menu of /institucional", () => {
  it("has a section for every anchor of the top bar and the footer", () => {
    const alvos = [...home.matchAll(/href="#([a-z-]+)"/g)].map((m) => m[1]).filter((id) => id !== "topo");
    expect(new Set(alvos)).toEqual(new Set(["protocolo", "casos", "duvidas"]));
    for (const id of alvos) expect(home).toContain(`id="${id}"`);
  });

  it("shows the highlighted cases on the home and links to the page with all of them", () => {
    const destaques = CASOS.filter((c) => c.destaque);
    for (const c of destaques) expect(home).toContain(`href="/institucional/casos#${c.id}"`);
    expect(home).toContain(`${destaques.length} de ${CASOS.length} casos`);
    expect(home).toContain('href="/institucional/casos"');
  });

  it("answers every question in a one-at-a-time accordion, the first one open", () => {
    const itens = home.match(/<details class="duvida"[^>]*>/g) ?? [];
    expect(itens).toHaveLength(DUVIDAS.length);
    expect(itens[0]).toContain("open");
    expect(itens.slice(1).some((i) => i.includes("open"))).toBe(false);
    for (const i of itens) expect(i).toContain('name="duvidas"');
  });
});

describe("/institucional/casos", () => {
  it("stays out of search and has one main heading", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(casos.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it("lists every case with what was delivered, in the server HTML", () => {
    for (const c of CASOS) {
      expect(casos).toContain(`id="${c.id}"`);
      for (const e of c.entregas) expect(casos).toContain(e.replace(/&/g, "&amp;"));
    }
    expect(casos).toContain(`${CASOS.length} de ${CASOS.length} casos`);
  });

  it("draws every case as a flow with at least one AI step, every card in the server HTML", () => {
    for (const c of CASOS) {
      expect(c.fluxo.some((p) => p.tipo === "ia")).toBe(true);
      expect(c.fluxo.length).toBeGreaterThanOrEqual(3);
      expect(c.fluxo.length).toBeLessThanOrEqual(5);
      expect(casos).toContain(`aria-label="Fluxo: ${c.segmento}"`);
      for (const p of c.fluxo) expect(casos).toContain(`<span class="fluxo__titulo">${p.titulo}</span>`);
    }
  });

  it("puts the detail of each step on its back, with the flip hint on both faces, in the server HTML", () => {
    for (const c of CASOS) {
      c.fluxo.forEach((p) => {
        expect(p.detalhe.length).toBeGreaterThan(0);
        expect(casos).toContain(`<span class="fluxo__detalhe">${p.detalhe}</span>`);
      });
      expect(casos).not.toContain('class="fluxo__num"');
    }
    expect(casos).toContain('aria-pressed="false"');
    expect(casos.match(/Ver detalhe/g)?.length).toBe(CASOS.reduce((n, c) => n + c.fluxo.length, 0));
  });

  it("numbers the deliveries of every case in an ordered list", () => {
    expect(casos.match(/<ol class="caso__entregas">/g)?.length).toBe(CASOS.length);
  });

  it("puts every case on the header conveyor as a link, read once by screen readers", () => {
    for (const c of CASOS) {
      expect(casos).toContain(`<a class="esteira-card" href="#${c.id}">`);
      expect(casos.match(new RegExp(`href="#${c.id}" aria-hidden="true" tabindex="-1"`, "g"))?.length).toBe(2);
    }
  });

  it("ships the phone menu closed, as a labelled button that controls the panel with the three anchors", () => {
    expect(casos).toMatch(/<button[^>]*class="topo__menu"[^>]*aria-expanded="false"[^>]*aria-controls="topo-painel"/);
    const painel = casos.slice(casos.indexOf('id="topo-painel"'));
    for (const ancora of ["#protocolo", "#casos", "#duvidas"]) expect(painel).toContain(ancora);
  });

  it("draws each conveyor card's flow in miniature, one icon chip per step, AI steps marked", () => {
    const etapas = CASOS.reduce((n, c) => n + c.fluxo.length, 0);
    const ia = CASOS.reduce((n, c) => n + c.fluxo.filter((p) => p.tipo === "ia").length, 0);
    // the conveyor repeats the set three times for the seamless wrap
    expect(casos.match(/class="esteira-etapa esteira-etapa--/g)?.length).toBe(etapas * 3);
    expect(casos.match(/class="esteira-etapa esteira-etapa--ia"/g)?.length).toBe(ia * 3);
  });

  it("layers the header landscape around the conveyor: mountains behind, canopy in front", () => {
    const fundo = casos.indexOf("cab__fundo");
    const esteira = casos.indexOf('class="esteira"');
    const copa = casos.indexOf("cab__copa");
    expect(fundo).toBeGreaterThan(-1);
    expect(fundo).toBeLessThan(esteira);
    expect(copa).toBeGreaterThan(esteira);
  });

  it("keeps one case open at a time", () => {
    expect(casos.match(/<details class="caso" name="casos">/g)?.length).toBe(CASOS.length);
  });

  it("points the menu back to the sections of the home", () => {
    for (const id of ["protocolo", "casos", "duvidas"]) expect(casos).toContain(`href="/institucional#${id}"`);
  });

  it("has no em dash or en dash anywhere", () => {
    expect(casos).not.toMatch(/[–—]/);
  });
});
