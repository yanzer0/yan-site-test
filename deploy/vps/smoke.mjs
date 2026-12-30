#!/usr/bin/env node

import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const baseUrl = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const expectedRelease = process.argv[3] ?? process.env.APP_RELEASE;

const publicPaths = [
  "/",
  "/agente-que-aprende",
  "/comunidade",
  "/diagnostico",
  "/diagnostico/obrigado",
  "/demodome",
  "/previa-don",
  "/99comandos",
  "/guia-99-comandos",
  "/guia-clickup",
  "/guiamotion",
  "/guia-editar-videos",
  "/guia-edicao-com-ia", "/edicao",
  "/guia-foto-anuncio", "/prompt", "/guia-conteudo-com-claude", "/conteudo",
  "/guia-fable-52", "/fable", "/guia-chatgpt-critico", "/critico", "/guia-tres-processos-claude", "/claude", "/guia-reforma-com-ia", "/reforma", "/guia-claude-na-reuniao", "/reuniao", "/guia-planilhas-com-claude", "/planilha", "/guia-scanner-de-skills", "/scanner", "/guia-revisao-de-acessos", "/acesso", "/guia-cerebro-no-claude", "/brain", "/guia-vazamento", "/vazamento", "/guia-modelo-por-agente", "/modelo", "/guia-motion-numeros", "/gta", "/guia-motion-libertadores", "/final", "/guia-claude-wrapped", "/retrospectiva", "/wrapped", "/front", "/paleta",
  "/editar",
  "/guia-muse", "/muse",
  "/guia-limite-do-claude", "/limite",
  "/guia-estudos",
  "/guia-fotos",
  "/guia-videos-gemini",
  "/guia-clonar-sites", "/guia-instaclaude", "/guia-efeitos-ia",
  "/guia-skill-creator",
  "/guia-humanizer",
  "/guia-taste-skill",
  "/guia-i-have-adhd",
  "/guia-ponytail",
  "/guia-caveman",
  "/guia-planning-with-files",
  "/guia-frontend-design",
  "/guia-ui-ux-pro-max",
  "/guia-impeccable",
  "/guia-huashu-design",
  "/guia-archify",
  "/guia-excalidraw-diagram",
  "/guia-remotion-skills",
  "/guia-n8n-skills",
  "/guia-playwright-skill",
  "/guia-mcp-builder",
  "/guia-document-skills",
  "/guia-obsidian-skills",
  "/guia-last30days",
  "/guia-superpowers",
  "/guia-marketingskills",
  "/guia-claude-seo",
  "/guia-claude-ads",
  "/guia-grill-me",
  "/guia-agent-skills",
  "/guia-vercel-agent-skills",
  "/guia-brand-guidelines",
  "/guia-reel-dinamico",
  "/guia-stack-skills-claude",
  "/guiacarrossel",
  "/promptsmotion",
  "/guia-agentes",
  "/guia-comandos-gpt",
  "/guia-gpt6-astra",
  "/guia-ia-sem-bajulacao",
  "/guia-mapeamento-processos",
  "/reforma-tributaria",
  "/guia-img",
  "/guia-skill",
  "/guia-kit-segundo-cerebro",
  "/guia-kit-segundo-cerebro.html",
  "/estudio",
  "/kit-jarvis",
  "/kit-segundo-cerebro",
  "/cerebro-genial",
  "/predio",
  "/kit-skills",
  "/kit-vscode",
  "/legiao",
  "/opus5",
  "/pos/obrigado",
  "/privacidade",
  "/protocolo-de-autoria",
  "/termos",
  "/time",
  "/tutorial-maestri",
];

const skillTreeAssets = [
  "/skilltree.css",
  "/skilltree.js",
  "/skilltree-auth.js",
  "/skilltree-model.js",
  "/skilltree-route.js",
  "/skilltree-standalone.css",
  "/skilltree-standalone.js",
  "/skilltree-assets/infuser-v2-icon-lime.svg",
];

const instalarAssets = [
  "/instalar/guide.css?v=20260911-1",
  "/instalar/assets/brands/claude-icon.svg",
  "/instalar/assets/brands/codex-icon.png",
  "/instalar/assets/brands/infuser-v2-lockup.svg",
  "/instalar/assets/brands/segundo-cerebro-autonomo-premium.webp",
];

const checks = [];
const protectedGuides = new Set([
  "/guia-img",
  "/reforma-tributaria",
  "/agente-que-aprende", "/99comandos", "/guia-99-comandos", "/guia-clickup",
  "/guiamotion", "/guiacarrossel", "/promptsmotion", "/guia-agentes",
  "/guia-comandos-gpt", "/guia-gpt6-astra", "/guia-ia-sem-bajulacao",
  "/guia-mapeamento-processos", "/guia-skill", "/opus5", "/opus55", "/guia-fable-52", "/fable", "/guia-chatgpt-critico", "/critico", "/guia-tres-processos-claude", "/claude", "/guia-reforma-com-ia", "/reforma", "/guia-claude-na-reuniao", "/reuniao", "/guia-planilhas-com-claude", "/planilha", "/guia-scanner-de-skills", "/scanner", "/guia-revisao-de-acessos", "/acesso", "/guia-cerebro-no-claude", "/brain", "/guia-vazamento", "/vazamento", "/guia-modelo-por-agente", "/modelo", "/guia-motion-numeros", "/gta", "/guia-motion-libertadores", "/final", "/guia-claude-wrapped", "/retrospectiva", "/wrapped", "/front", "/paleta",
  "/protocolo-de-autoria", "/tutorial-maestri", "/guia-videos-motion", "/guia-editar-videos", "/editar", "/guia-muse", "/muse", "/guia-limite-do-claude", "/limite", "/guia-edicao-com-ia", "/edicao", "/guia-foto-anuncio", "/prompt", "/guia-conteudo-com-claude", "/conteudo", "/guia-estudos", "/guia-fotos", "/guia-videos-gemini", "/guia-clonar-sites", "/guia-instaclaude", "/guia-efeitos-ia", "/guia-skill-creator", "/guia-humanizer", "/guia-taste-skill", "/guia-i-have-adhd", "/guia-ponytail", "/guia-caveman", "/guia-planning-with-files", "/guia-frontend-design", "/guia-ui-ux-pro-max", "/guia-impeccable", "/guia-huashu-design", "/guia-archify", "/guia-excalidraw-diagram", "/guia-remotion-skills", "/guia-n8n-skills", "/guia-playwright-skill", "/guia-mcp-builder", "/guia-document-skills", "/guia-obsidian-skills", "/guia-last30days", "/guia-superpowers", "/guia-marketingskills", "/guia-claude-seo", "/guia-claude-ads", "/guia-grill-me", "/guia-agent-skills", "/guia-vercel-agent-skills", "/guia-brand-guidelines", "/guia-reel-dinamico", "/guia-stack-skills-claude", "/guias", "/central", "/kit-vscode",
  ...["pacote-agente-que-aprende", "orquestra-claude-codex", "video-transcricao-gpu", "reel-dinamico", "auditar-skill"].flatMap((slug) => [`/central/recursos/${slug}`, `/central/baixar/${slug}`]),
]);
// Business guides open to search engines (decision 2026-12-18): readable without sign-up and
// without noindex. Mirrors GUIAS_ABERTOS in src/lib/guias/catalogo.ts.
const openGuides = new Set(["/guia-mapeamento-processos", "/reforma-tributaria", "/guia-planilhas-com-claude", "/planilha", "/guia-claude-na-reuniao", "/reuniao", "/guia-clickup"]);
for (const path of openGuides) protectedGuides.delete(path);

async function check(path, expectedStatuses, options = {}) {
  const url = new URL(path, baseUrl);
  const startedAt = performance.now();
  const response = await fetch(url, { redirect: "manual", ...options });
  const durationMs = Math.round(performance.now() - startedAt);
  const body = await response.text();

  if (!expectedStatuses.includes(response.status)) {
    throw new Error(`${path}: expected ${expectedStatuses.join("/")}, got ${response.status}`);
  }
  if (/deployment is temporarily paused/i.test(body)) {
    throw new Error(`${path}: Vercel pause page reached instead of the VPS release`);
  }

  checks.push({ path, status: response.status, durationMs });
  return { response, body };
}

const health = await check("/api/health", [200]);
const healthBody = JSON.parse(health.body);
if (!healthBody.ok || healthBody.service !== "useinfuser-site") {
  throw new Error("/api/health: invalid service payload");
}
if (expectedRelease && healthBody.release !== expectedRelease) {
  throw new Error(`/api/health: expected release ${expectedRelease}, got ${healthBody.release}`);
}

for (const path of publicPaths) {
  if (protectedGuides.has(path)) continue;
  const result = await check(path, [200]);
  if (result.body.length < 100) throw new Error(`${path}: response body is unexpectedly small`);
  if (openGuides.has(path) && result.response.headers.get("x-robots-tag")) throw new Error(`${path}: open guide must not carry noindex`);
}

// Guias de entrega de produto nao passam pelo portao de captura: quem chega neles ja comprou e
// recebe o link pela central de acessos. Eles ficam fora da varredura que exige 307 em todo
// public/guia-*.html, e entram em publicPaths esperando 200.
const openGuideFiles = new Set(["guia-kit-segundo-cerebro.html", "guia-mapeamento-processos.html", "guia-reforma-tributaria.html", "guia-planilhas-com-claude.html", "guia-claude-na-reuniao.html", "guia-clickup.html"]);
const guideFiles = readdirSync(resolve("public")).filter((name) => /^(?:guia-|opus|agente-que-aprende|protocolo-de-autoria|tutorial-maestri).*\.html$/.test(name) && !openGuideFiles.has(name));
for (const path of [...protectedGuides, ...guideFiles.map((name) => `/${name}`)]) {
  const { response } = await check(path, [307]);
  const location = new URL(response.headers.get("location") ?? "", baseUrl);
  if (location.pathname !== "/guias/acesso") throw new Error(`${path}: guide capture gate is missing`);
  if (!response.headers.get("cache-control")?.includes("no-store")) throw new Error(`${path}: protected guide must not be cached`);
}
const guideGate = await check("/guias/acesso", [200]);
for (const name of ["nome", "email", "whatsapp", "nicho", "interesse", "impedimento"]) {
  if (!guideGate.body.includes(`name="${name}"`)) throw new Error(`/guias/acesso: missing field ${name}`);
}
await check("/leads/guias", [302, 303, 307, 308]);
await check("/leads/guias/export", [404]);
await check("/private/central/agente-que-aprende.zip", [404]);
await check("/central/baixar/desconhecido", [404]);

for (const path of skillTreeAssets) {
  const result = await check(path, [200]);
  if (result.body.length < 100) throw new Error(`${path}: response body is unexpectedly small`);
}

for (const path of instalarAssets) {
  const result = await check(path, [200]);
  if (result.body.length < 100) throw new Error(`${path}: response body is unexpectedly small`);
}

const instalar = await check("/instalar", [200]);
if (!instalar.body.includes("Acesse seu Segundo Cérebro")) {
  throw new Error("/instalar: access gate is missing");
}
if (instalar.body.includes("Qual é o seu sistema?")) {
  throw new Error("/instalar: private guide leaked without a session");
}
await check("/instalar/guide.js", [401]);
await check("/instalar/download", [401]);
await check("/instalar/index.html", [404]);
await check("/instalar/assets/downloads/segundo-cerebro-autonomo.zip", [404]);

const protectedDemo = await check("/demomarja", [401]);
if (!protectedDemo.response.headers.get("www-authenticate")?.startsWith("Basic")) {
  throw new Error("/demomarja: Basic authentication challenge is missing");
}
// Vendas do Infuser Club suspensas em 19/10/2026: a pagina e o upsell pos-compra
// redirecionam, e o redirect nao pode herdar o cache immutable dos assets.
for (const [path, destination] of [
  ["/club", "/"],
  ["/pos", "/pos/obrigado"],
  ["/pos/oferta-final", "/pos/obrigado"],
]) {
  const { response } = await check(path, [307]);
  if (new URL(response.headers.get("location") ?? "", baseUrl).pathname !== destination) {
    throw new Error(`${path}: expected redirect to ${destination}`);
  }
  if (response.headers.get("cache-control")?.includes("immutable")) {
    throw new Error(`${path}: redirect must not be cached as immutable`);
  }
}
await check("/leads", [302, 303, 307, 308]);
const leadsLogin = await check("/leads/entrar", [200]);
if (!leadsLogin.response.headers.get("content-security-policy")?.includes("frame-ancestors 'none'")) {
  throw new Error("/leads/entrar: protected CSP is missing");
}
await check("/leads/equipe", [302, 303, 307, 308]);
// The export deliberately hides its existence from unauthenticated callers.
await check("/leads/export", [404]);
// Authentication runs before the dynamic id validator, so an anonymous caller
// must be redirected without learning whether the id exists.
await check("/leads/not-a-uuid", [302, 303, 307, 308]);
await check("/api/diagnostico/roteiro/fila", [401]);
await check("/api/diagnostico/mapa/respostas", [401]);
await check("/api/diagnostico/cal-webhook", [404, 405]);
await check("/api/diagnostico/mapa-pago/webhook", [404, 405]);
await check("/api/diagnostico/mapa/publicar", [405]);
await check("/api/diagnostico/parcial", [405]);
await check("/api/diagnostico/submit", [405]);
await check("/api/diagnostico/roteiro/concluir", [405]);
await check("/api/agentes", [401]);
await check("/api/organization", [401]);
await check("/mapa/not-a-token", [404]);
await check("/roteiro/not-a-token", [404]);
await check("/roteiro/entrar", [200]);
await check("/diagnostico/pago", [200]);
await check("/icon.svg", [200]);
await check("/segundo-cerebro", [307]);
await check("/legiaodeagentes", [307]);
const qualificado = await check("/diagnostico/qualificado?sck=smoke", [307]);
if (!qualificado.response.headers.get("location")?.endsWith("/diagnostico?sck=smoke")) {
  throw new Error("/diagnostico/qualificado: redirect lost the destination or the query");
}
await check("/__smoke_missing__", [404]);

console.log(JSON.stringify({ ok: true, baseUrl: baseUrl.origin, checks }, null, 2));
