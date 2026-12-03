import { readFileSync } from "fs";
import { join } from "path";

// Serve o guia "A sua retrospectiva do ano com o Claude" em /guia-claude-wrapped.
// Isca do Reels do Claude Wrapped (comenta RETROSPECTIVA); o CTA aponta pro Segundo Cérebro.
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
