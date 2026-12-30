import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { alvoPorCaminho, guiaAberto } from "./lib/guias/catalogo";
import { COOKIE_GUIAS, sessaoGuiasValida } from "./lib/guias/sessao";
import { origemPublicaGuias } from "./lib/guias/http";
import { campanhaPermitida } from "./lib/guias/atribuicao";

// Basic auth da demo do Marja App (/demomarja), entregue a um prospect por WhatsApp.
// O matcher tambem cobre o painel e os guias, roteados separadamente no fim.
// Proteger tambem o .html e obrigatorio: o rewrite de
// /demomarja aponta pra ele, entao sem isso bastaria pedir o arquivo direto pra pular
// a senha.
//
// Credencial vem do ambiente (DEMO_MARJA_USER / DEMO_MARJA_PASS). Sem as duas variaveis
// a rota responde 503 em vez de abrir: uma demo de cliente nunca deve cair pra publica
// por variavel faltando num deploy.

const REALM = "Demo Marja App - Infuser";

/** Compara dois textos sempre percorrendo o mesmo numero de bytes. */
function equals(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  const max = Math.max(x.length, y.length);
  for (let i = 0; i < max; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function challenge(): NextResponse {
  return new NextResponse("Acesso restrito.", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Cache-Control": "no-store",
    },
  });
}

function demoMarja(request: NextRequest): NextResponse {
  const user = process.env.DEMO_MARJA_USER;
  const pass = process.env.DEMO_MARJA_PASS;

  if (!user || !pass) {
    return new NextResponse("Demo indisponivel.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const header = request.headers.get("authorization");
  if (!header?.startsWith("Basic ")) return challenge();

  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return challenge();
  }

  const separator = decoded.indexOf(":");
  if (separator < 0) return challenge();

  const okUser = equals(decoded.slice(0, separator), user);
  const okPass = equals(decoded.slice(separator + 1), pass);
  if (!okUser || !okPass) return challenge();

  const response = NextResponse.next();
  // Demo de prospect nao entra em cache de CDN nem de browser compartilhado.
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

/**
 * A CSP do painel, com nonce por requisicao.
 *
 * 🔴 Nonce e nao `unsafe-inline`, e a diferenca aqui e a razao de este bloco
 * existir: o Next entrega o payload dos Server Components em scripts INLINE
 * (`self.__next_f.push`). Uma CSP com `script-src 'self'` bloqueia esses
 * scripts, o stream nunca completa, o React derruba a arvore inteira e a
 * pagina fica PRETA depois de aparecer por um segundo. Aconteceu em producao.
 *
 * `unsafe-inline` consertaria e destruiria a protecao junto. O nonce muda a
 * cada resposta, o Next carimba os scripts dele com esse nonce, e script
 * injetado por terceiro continua sem rodar.
 *
 * `strict-dynamic` e necessario porque o Next carrega os chunks a partir do
 * script que ja tem nonce; sem ele, cada chunk precisaria do seu.
 */
function painelComCsp(request: NextRequest): NextResponse {
  const nonce = crypto.randomUUID().replace(/-/g, "");

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    // 'unsafe-inline' em estilo continua: o Next injeta CSS inline no SSR e nao
    // ha nonce para folha de estilo no caminho dele. Estilo injetado faz muito
    // menos estrago que script injetado.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "object-src 'none'",
  ].join("; ");

  // O Next descobre o nonce lendo a CSP da REQUISICAO, e so entao carimba os
  // scripts que ele mesmo injeta. Sem repassar nos headers da request, o nonce
  // existiria so na resposta e nada seria carimbado.
  const cabecalhos = new Headers(request.headers);
  cabecalhos.set("x-nonce", nonce);
  cabecalhos.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: cabecalhos } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export async function protegerGuia(request: NextRequest): Promise<NextResponse> {
  const guia = alvoPorCaminho(request.nextUrl.pathname);
  const central = ["/guias", "/central"].includes(request.nextUrl.pathname.replace(/\/$/, ""));
  if (!guia && !central) return NextResponse.next();
  if (guia && guiaAberto(guia.slug)) return NextResponse.next();
  let resposta: NextResponse;
  try {
    if (await sessaoGuiasValida(request.cookies.get(COOKIE_GUIAS)?.value)) {
      resposta = NextResponse.next();
    } else {
      const destino = new URL("/guias/acesso", origemPublicaGuias(request));
      if (guia) destino.searchParams.set("guia", guia.slug);
      for (const [nome, valor] of Object.entries(campanhaPermitida(request.nextUrl.searchParams))) destino.searchParams.set(nome, valor);
      resposta = NextResponse.redirect(destino, 307);
    }
  } catch {
    resposta = new NextResponse("O acesso aos guias está temporariamente indisponível. Tente novamente em instantes.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  resposta.headers.set("Cache-Control", "no-store, max-age=0");
  resposta.headers.set("X-Robots-Tag", "noindex, nofollow");
  resposta.headers.append("Vary", "Cookie");
  return resposta;
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  // 🔴 A separacao e por caminho e vem PRIMEIRO. O handler da demo devolve 503
  // quando as credenciais dela faltam no ambiente, e sem esta linha o painel
  // herdaria esse 503 por uma variavel que nao tem nada a ver com ele.
  if (request.nextUrl.pathname.startsWith("/leads")) return painelComCsp(request);
  if (request.nextUrl.pathname === "/demomarja" || request.nextUrl.pathname === "/demomarja.html") return demoMarja(request);
  return protegerGuia(request);
}

export const config = {
  matcher: [
    "/demomarja", "/demomarja.html", "/leads/:path*", "/guias/:path*", "/central/:path*", "/kit-vscode",
    "/agente-que-aprende", "/agente-que-aprende.html",
    "/guia-99-comandos", "/guia-99-comandos.html", "/99comandos",
    "/guia-agentes", "/guia-agentes.html",
    "/guiacarrossel", "/guia-carrossel-animado.html",
    "/guia-clickup", "/guia-clickup.html",
    "/guia-comandos-gpt", "/guia-comandos-gpt.html",
    "/guia-gpt6-astra", "/guia-gpt6-astra.html",
    "/guia-ia-sem-bajulacao", "/guia-ia-sem-bajulacao.html",
    "/guia-mapeamento-processos", "/guia-mapeamento-processos.html",
    "/reforma-tributaria", "/guia-reforma-tributaria.html",
    "/guia-img", "/guia-img.html",
    "/promptsmotion", "/guia-prompts-motion.html",
    "/guia-skill", "/guia-skill.html",
    "/guia-videos-motion", "/guiamotion", "/guia-videos-motion.html",
    "/guia-editar-videos", "/editar", "/guia-editar-videos.html",
    "/guia-muse", "/muse", "/guia-muse.html",
    "/guia-limite-do-claude", "/limite", "/guia-limite-do-claude.html",
    "/guia-edicao-com-ia", "/edicao", "/guia-edicao-com-ia.html",
    "/guia-foto-anuncio", "/prompt", "/guia-foto-anuncio.html",
    "/guia-conteudo-com-claude", "/conteudo", "/guia-conteudo-com-claude.html",
    "/guia-estudos", "/guia-estudos.html",
    "/guia-fotos", "/guia-fotos.html",
    "/guia-videos-gemini", "/guia-videos-gemini.html",
    "/guia-clonar-sites", "/guia-clonar-sites.html",
    "/guia-instaclaude", "/guia-instaclaude.html",
    "/guia-efeitos-ia", "/guia-efeitos-ia.html",
    "/opus5", "/opus5.html", "/opus55", "/opus55.html",
    "/guia-fable-52", "/fable", "/guia-fable-52.html",
    "/guia-chatgpt-critico", "/critico", "/guia-chatgpt-critico.html",
    "/guia-tres-processos-claude", "/claude", "/guia-tres-processos-claude.html",
    "/guia-reforma-com-ia", "/reforma", "/guia-reforma-com-ia.html",
    "/guia-claude-na-reuniao", "/reuniao", "/guia-claude-na-reuniao.html",
    "/guia-planilhas-com-claude", "/planilha", "/guia-planilhas-com-claude.html",
    "/guia-scanner-de-skills", "/scanner", "/guia-scanner-de-skills.html",
    "/guia-revisao-de-acessos", "/acesso", "/guia-revisao-de-acessos.html",
    "/guia-cerebro-no-claude", "/brain", "/guia-cerebro-no-claude.html",
    "/guia-vazamento", "/vazamento", "/guia-vazamento.html",
    "/guia-modelo-por-agente", "/modelo", "/guia-modelo-por-agente.html",
    "/guia-motion-numeros", "/gta", "/guia-motion-numeros.html",
    "/guia-motion-libertadores", "/final", "/guia-motion-libertadores.html",
    "/guia-claude-wrapped", "/retrospectiva", "/wrapped", "/guia-claude-wrapped.html",
    "/protocolo-de-autoria", "/protocolo-de-autoria.html",
    "/tutorial-maestri", "/tutorial-maestri.html",
    "/guia-skill-creator", "/guia-skill-creator.html",
    "/guia-humanizer", "/guia-humanizer.html",
    "/guia-taste-skill", "/guia-taste-skill.html",
    "/guia-i-have-adhd", "/guia-i-have-adhd.html",
    "/guia-ponytail", "/guia-ponytail.html",
    "/guia-caveman", "/guia-caveman.html",
    "/guia-planning-with-files", "/guia-planning-with-files.html",
    "/guia-frontend-design", "/front", "/guia-frontend-design.html",
    "/guia-ui-ux-pro-max", "/paleta", "/guia-ui-ux-pro-max.html",
    "/guia-impeccable", "/guia-impeccable.html",
    "/guia-huashu-design", "/guia-huashu-design.html",
    "/guia-archify", "/guia-archify.html",
    "/guia-excalidraw-diagram", "/guia-excalidraw-diagram.html",
    "/guia-remotion-skills", "/guia-remotion-skills.html",
    "/guia-n8n-skills", "/guia-n8n-skills.html",
    "/guia-playwright-skill", "/guia-playwright-skill.html",
    "/guia-mcp-builder", "/guia-mcp-builder.html",
    "/guia-document-skills", "/guia-document-skills.html",
    "/guia-obsidian-skills", "/guia-obsidian-skills.html",
    "/guia-last30days", "/guia-last30days.html",
    "/guia-superpowers", "/guia-superpowers.html",
    "/guia-marketingskills", "/guia-marketingskills.html",
    "/guia-claude-seo", "/guia-claude-seo.html",
    "/guia-claude-ads", "/guia-claude-ads.html",
    "/guia-grill-me", "/guia-grill-me.html",
    "/guia-agent-skills", "/guia-agent-skills.html",
    "/guia-vercel-agent-skills", "/guia-vercel-agent-skills.html",
    "/guia-brand-guidelines", "/guia-brand-guidelines.html",
    "/guia-reel-dinamico", "/guia-reel-dinamico.html",
    "/guia-stack-skills-claude", "/guia-stack-skills-claude.html",
  ],
};
