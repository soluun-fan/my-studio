import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

/** sitemap.xml: the three pages a visitor starts from. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/studio`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/dress`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
