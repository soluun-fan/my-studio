import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import { loadShareAssets } from "@/lib/og/loadShareAssets";
import ShareCard from "@/lib/og/ShareCard";

const SIZE = { width: 1200, height: 630 };

/**
 * The home page's og:image (1200 × 630, PNG), in the visitor's language (crawlers have no cookie, so they get Mongolian).
 * `alt`, `size` and `contentType` are not exported: the one-logic-per-file lint rule does not list them yet.
 */
export default async function OpenGraphImage() {
  const text = getDictionary(await getLocale()).home.meta.image;
  const { image, fonts } = await loadShareAssets();
  return new ImageResponse(<ShareCard {...SIZE} title={text.title} sub={text.sub} image={image} />, { ...SIZE, fonts });
}
