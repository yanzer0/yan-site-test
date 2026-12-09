import { readFileSync } from "fs";
import { join } from "path";

// Alias curto /limite do guia "Seu limite do Claude não acaba porque você usa muito"
// (palavra-chave LIMITE do reel do limite do Claude).
// force-static: o HTML é lido no build e servido como resposta estática.
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(
    join(process.cwd(), "public", "guia-limite-do-claude.html"),
    "utf-8"
  );
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
