import type { MetadataRoute } from "next";

// Pages that must stay out of search carry noindex themselves; blocking them here
// would stop Google from ever reading that tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://useinfuser.com/sitemap.xml",
  };
}
