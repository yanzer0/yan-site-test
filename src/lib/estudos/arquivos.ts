/**
 * Leitura do hub em `private/estudos/` (fora de `public/`: nada daqui tem URL
 * estática). Só as rotas de /estudos, depois de conferir a sessão, entregam.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { PessoaDaSessao } from "./db";

const RAIZ = join(process.cwd(), "private", "estudos");
const cache = new Map<string, Buffer>();

/** Lê uma vez por processo; o conteúdo só muda num deploy novo. */
export async function lerArquivo(caminhoRelativo: string): Promise<Buffer> {
  const guardado = cache.get(caminhoRelativo);
  if (guardado) return guardado;
  const conteudo = await readFile(join(RAIZ, caminhoRelativo));
  cache.set(caminhoRelativo, conteudo);
  return conteudo;
}

/** JSON seguro para dentro de <script>: `<` vira escape e nada fecha a tag. */
function jsonNoScript(valor: unknown): string {
  return JSON.stringify(valor).replace(/</g, "\\u003c");
}

/**
 * A página do hub foi escrita para o artifact (sem doctype e com caminhos
 * relativos). Aqui ela ganha o documento completo, os caminhos absolutos de
 * /estudos e a configuração da pessoa logada.
 */
export async function paginaDoHub(pessoa: PessoaDaSessao): Promise<string> {
  const corpo = (await lerArquivo("index.html")).toString("utf8")
    .replace('src="app.js"', 'src="/estudos/app.js"')
    .replace(/src="logo\.svg"/g, 'src="/estudos/logo.svg"');
  const config = jsonNoScript({ base: "/estudos/", papel: pessoa.papel, email: pessoa.email });
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">`
    + `<meta name="robots" content="noindex,nofollow"><script>window.ESTUDOS=${config};</script>`
    + `</head><body>${corpo}</body></html>`;
}
