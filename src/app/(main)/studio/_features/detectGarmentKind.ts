import type { GarmentKind } from "@/types/pattern";

/** The garment a lower-cased description names, in English or Mongolian; undefined when it names none. */
export function detectGarmentKind(text: string): GarmentKind | undefined {
  if (/jacket|bomber|windbreaker|хүрэм|куртка/.test(text)) return "jacket";
  if (/skirt|юбка|банзал/.test(text)) return "skirt";
  if (/pants|trousers|shorts|jeans|өмд/.test(text)) return "pants";
  if (/dress|даашинз/.test(text)) return "dress";
  if (/tee|t-shirt|shirt|подволк|цамц/.test(text)) return "tee";
  return undefined;
}
