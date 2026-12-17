import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

/** sitemap.xml: the landing page, the only page open without signing in (see `proxy.ts`). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
  ];
}
