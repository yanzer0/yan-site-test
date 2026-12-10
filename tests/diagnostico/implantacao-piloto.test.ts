import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fakes = vi.hoisted(() => ({ sql: vi.fn(), evento: vi.fn(), after: vi.fn(), freio: vi.fn() }));
vi.mock("@/lib/diagnostico/banco", () => ({ sql: fakes.sql }));
vi.mock("@/lib/diagnostico/eventos", () => ({ publicarLeadRegistrado: fakes.evento }));
vi.mock("next/server", () => ({ after: fakes.after }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "192.0.2.2, 192.0.2.3" }) }));
vi.mock("@/lib/diagnostico/rate-limit", () => ({
  segredoDoFreio: async () => "segredo-de-teste",
  etiquetar: (_segredo: string, tipo: string, valor: string) => `${tipo}:${valor}`,


}));

vi.mock("@/app/diagnostico/implantacao/freio", () => ({ reservarPedidoImplantacao: fakes.freio }));

import { pedirContato } from "@/app/diagnostico/implantacao/acoes";

function formulario(consentiu = true) {
  const data = new FormData();
  data.set("nome", "Piloto");
  data.set("email", "PILOTO@example.org");
  data.set("resumo", "Resumo fictício");
  if (consentiu) data.set("consentimento", "sim");
  return data;
}

describe("pedido de implantação", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("PILOTO_CTA_PROCESSOS", "1");
    fakes.freio.mockResolvedValue(true);
    fakes.sql.mockResolvedValue({ rows: [{ id: "lead-piloto", tipo: "empresa", porte: null }] });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("rejeita contato sem consentimento antes da escrita", async () => {
    expect((await pedirContato("chatgpt", { status: "inicial" }, formulario(false))).status).toBe("erro");
    expect(fakes.sql).not.toHaveBeenCalled();
    expect(fakes.after).not.toHaveBeenCalled();
  });

  it.each([["chatgpt", "plugin_chatgpt"], ["claude", "plugin_claude"], ["instagram", "instagram"], ["outro", "inbound"]])(
    "persiste %s e emite %s sem contato ou resumo",
    async (canal, origem) => {
      expect(await pedirContato(canal, { status: "inicial" }, formulario())).toEqual({ status: "enviado" });
      expect(fakes.sql.mock.calls[0]).toContain(origem);
      expect(fakes.sql.mock.calls[0]).toContain("piloto@example.org");
      await fakes.after.mock.calls[0][0]();
      expect(fakes.evento).toHaveBeenCalledWith({
        leadId: "lead-piloto", origem, faixa: "revisao", score: 0, porte: null, tipo: "empresa",
      });
    },
  );

  it("a origem limitada não é registrada como lead e não avisa o time", async () => {
    fakes.freio.mockResolvedValue(false);
    expect((await pedirContato("chatgpt", { status: "inicial" }, formulario())).status).toBe("erro");
    expect(fakes.freio).toHaveBeenCalledWith("origem:implantacao:192.0.2.3");
    expect(fakes.sql).not.toHaveBeenCalled();
    expect(fakes.after).not.toHaveBeenCalled();
  });

  it("mantém o piloto fechado quando a flag está ausente", async () => {
    vi.stubEnv("PILOTO_CTA_PROCESSOS", undefined);
    expect((await pedirContato("claude", { status: "inicial" }, formulario())).status).toBe("erro");
    expect(fakes.sql).not.toHaveBeenCalled();
  });
});
