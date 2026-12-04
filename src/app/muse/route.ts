import { readFileSync } from "fs";
import { join } from "path";

// Alias curto /muse do guia "O Muse faz o caminho por você"
// (palavra-chave MUSE dos carrosséis do Muse da Meta).
// force-static: o HTML é lido no build e servido como resposta estática.
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(
    join(process.cwd(), "public", "guia-muse.html"),
    "utf-8"
  );
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
