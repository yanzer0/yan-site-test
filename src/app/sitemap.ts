import type { MetadataRoute } from "next";

const ORIGEM = "https://useinfuser.com";

// Public pages that answer 200 without noindex (checked in production on 2026-12-18).
// Guides and the central stay out until it is decided which guides open to Google.
const PAGINAS_PUBLICAS = [
  "/",
  "/institucional",
  "/institucional/casos",
  "/diagnostico",
  "/kit-segundo-cerebro",
  "/kit-jarvis",
  "/kit-skills",
  "/en/second-brain-kit",
  "/es/kit-segundo-cerebro",
  "/comunidade",
  "/privacidade",
  "/termos",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS_PUBLICAS.map((caminho) => ({ url: `${ORIGEM}${caminho === "/" ? "" : caminho}` }));
}
