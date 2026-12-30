import { readFileSync } from "fs";
import { join } from "path";

// Serve o guia em /guia-cerebro-no-claude (palavra BRAIN).
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(join(process.cwd(), "public", "guia-cerebro-no-claude.html"), "utf-8");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
