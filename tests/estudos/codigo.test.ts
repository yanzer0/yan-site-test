import { describe, expect, it } from "vitest";

import {
  arquivoPermitido,
  gerarCodigo,
  hexConfere,
  hmacCodigo,
  limparCodigo,
  novoToken,
  sha256,
  tokenValido,
} from "@/lib/estudos/codigo";

describe("código de acesso", () => {
  it("tem sempre seis dígitos", () => {
    for (let i = 0; i < 200; i++) expect(gerarCodigo()).toMatch(/^\d{6}$/);
  });

  it("aceita só seis dígitos e tolera espaço colado", () => {
    expect(limparCodigo("123 456")).toBe("123456");
    expect(limparCodigo("12345")).toBeNull();
    expect(limparCodigo("1234567")).toBeNull();
    expect(limparCodigo("12a456")).toBeNull();
    expect(limparCodigo(undefined)).toBeNull();
  });

  it("o HMAC depende do segredo, do e-mail e do código", () => {
    const base = hmacCodigo("s1", "a@x.com", "123456");
    expect(base).toMatch(/^[0-9a-f]{64}$/);
    expect(hmacCodigo("s2", "a@x.com", "123456")).not.toBe(base);
    expect(hmacCodigo("s1", "b@x.com", "123456")).not.toBe(base);
    expect(hmacCodigo("s1", "a@x.com", "123457")).not.toBe(base);
    expect(hexConfere(base, hmacCodigo("s1", "a@x.com", "123456"))).toBe(true);
    expect(hexConfere(base, "")).toBe(false);
  });
});

describe("token de sessão", () => {
  it("é aleatório, tem formato fixo e só o sha256 vai ao banco", () => {
    const a = novoToken();
    const b = novoToken();
    expect(a).not.toBe(b);
    expect(tokenValido(a)).toBe(true);
    expect(sha256(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(sha256(a)).not.toContain(a);
  });

  it("recusa cookie fora do formato", () => {
    expect(tokenValido(undefined)).toBe(false);
    expect(tokenValido("curto")).toBe(false);
    expect(tokenValido("x".repeat(43) + "'")).toBe(false);
  });
});

describe("arquivos servidos pelo hub", () => {
  it("entrega só a lista fechada", () => {
    expect(arquivoPermitido(["app.js"])?.caminho).toBe("app.js");
    expect(arquivoPermitido(["logo.svg"])?.tipo).toBe("image/svg+xml");
    expect(arquivoPermitido(["data", "questoes.json"])?.caminho).toBe("data/questoes.json");
  });

  it("recusa tentativa de sair da pasta ou outro tipo de arquivo", () => {
    expect(arquivoPermitido(["..", "..", ".env"])).toBeNull();
    expect(arquivoPermitido(["data", "..", "app.js"])).toBeNull();
    expect(arquivoPermitido(["data", "Questoes.json"])).toBeNull();
    expect(arquivoPermitido(["data", "x.json.map"])).toBeNull();
    expect(arquivoPermitido(["index.html"])).toBeNull();
    expect(arquivoPermitido(["data", "sub", "a.json"])).toBeNull();
  });
});
