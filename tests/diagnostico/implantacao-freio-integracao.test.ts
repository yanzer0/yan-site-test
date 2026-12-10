import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";

const url = process.env.CTA_PG_TEST_URL;
const local = url ? new URL(url) : null;
if (local && (local.hostname !== "127.0.0.1" || local.pathname !== "/infuser_cta_piloto")) {
  throw new Error("CTA_PG_TEST_URL precisa apontar para o banco isolado infuser_cta_piloto em 127.0.0.1");
}
if (url) process.env.POSTGRES_URL = url;

afterAll(async () => {
  if (url) await (await import("@/lib/diagnostico/banco")).encerrarPool();
});

it.skipIf(!url)("reserva só dez vagas concorrentes por origem e isola origens", async () => {
  const { reservarPedidoImplantacao } = await import("@/app/diagnostico/implantacao/freio");
  const origem = `piloto:implantacao:${randomUUID()}`;
  const resultados = await Promise.all(Array.from({ length: 24 }, () => reservarPedidoImplantacao(origem)));
  expect(resultados.filter(Boolean)).toHaveLength(10);
  await expect(reservarPedidoImplantacao(origem + ":independente")).resolves.toBe(true);
});
