import { readFileSync } from "fs";
import { join } from "path";

// Serve o guia em /acesso (palavra ACESSO).
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(join(process.cwd(), "public", "guia-revisao-de-acessos.html"), "utf-8");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
