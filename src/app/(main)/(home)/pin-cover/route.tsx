import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { loadShareAssets } from "@/lib/og/loadShareAssets";
import ShareCard from "@/lib/og/ShareCard";

const SIZE = { width: 1000, height: 1500 };

/** The Pinterest cover (2:3), same design as the og:image; `scripts/pinCover.mjs` saves it as public/pin-cover.png. */
export async function GET() {
  const text = getDictionary("mn").home.meta.image;
  const { image, fonts } = await loadShareAssets();
  return new ImageResponse(<ShareCard {...SIZE} title={text.title} sub={text.sub} image={image} />, { ...SIZE, fonts });
}
