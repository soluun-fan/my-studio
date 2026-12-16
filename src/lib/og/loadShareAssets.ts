import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { HERO_IMAGE } from "@/config/heroImage";

/**
 * What the share picture needs from disk: Inter (with Mongolian Cyrillic: Ө, Ү; next/og's own font is Latin only) and the
 * hero render as a data URL.
 */
export async function loadShareAssets() {
  const [semiBold, regular, picture] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Inter-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Inter-Regular.ttf")),
    readFile(join(process.cwd(), "public", HERO_IMAGE)),
  ]);
  return {
    image: `data:image/jpeg;base64,${picture.toString("base64")}`,
    fonts: [
      { name: "Inter", data: semiBold, weight: 600 as const, style: "normal" as const },
      { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    ],
  };
}
