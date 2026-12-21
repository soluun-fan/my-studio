import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

/** robots.txt: every page may be read; the server's own routes are not pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/studio/drape", "/studio/mannequin"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
