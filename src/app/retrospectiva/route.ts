import { readFileSync } from "fs";
import { join } from "path";

// Alias curto /retrospectiva do guia do Claude Wrapped (palavra-chave RETROSPECTIVA do Reels).
// force-static: o HTML é lido no build e servido como resposta estática.
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(
    join(process.cwd(), "public", "guia-claude-wrapped.html"),
    "utf-8"
  );
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
