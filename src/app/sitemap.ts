import type { MetadataRoute } from "next";
import { GUIAS_ABERTOS, guiaPorSlug } from "@/lib/guias/catalogo";

const ORIGEM = "https://useinfuser.com";

// Public pages that answer 200 without noindex (checked in production on 2026-12-18).
// Only the guides open to Google enter; the central and gated guides stay out.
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
  const guias = GUIAS_ABERTOS.map((slug) => {
    const guia = guiaPorSlug(slug);
    if (!guia) throw new Error(`Open guide missing from catalog: ${slug}`);
    return guia.caminho;
  });
  return [...PAGINAS_PUBLICAS, ...guias].map((caminho) => ({ url: `${ORIGEM}${caminho === "/" ? "" : caminho}` }));
}
