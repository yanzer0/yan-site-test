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

  it("points the menu back to the sections of the home", () => {
    for (const id of ["protocolo", "casos", "duvidas"]) expect(casos).toContain(`href="/institucional#${id}"`);
  });

  it("has no em dash or en dash anywhere", () => {
    expect(casos).not.toMatch(/[–—]/);
  });
});
