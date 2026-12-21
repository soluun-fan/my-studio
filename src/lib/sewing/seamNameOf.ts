import type { SeamName, SeamPlace } from "@/types/seamList";

const BANDS = ["neckband", "armholeBand", "waistband", "cuff"] as const;
const bandOf = (key: string) => BANDS.find((band) => key.startsWith(band)) ?? null;

/**
 * What a drafted seam joins and where (C4/C5), read from its id (`draftSeamId`: `front.shoulderLeft~back.shoulderLeft`): the piece
 * keys and edge names the drafts use. A seam the drafts do not name this way is "other", shown by its pieces.
 */
export function seamNameOf(id: string): { name: SeamName; place: SeamPlace } {
  const [[keyA, edgeA = ""], [keyB, edgeB = ""]] = id.split("~").map((end) => end.split("."));
  const words = `${keyA} ${edgeA} ${keyB} ${edgeB}`;
  const side: SeamPlace["side"] = /Left\b|Left[A-Z ]|Left$/.test(words) ? "left" : /Right/.test(words) ? "right" : null;
  const bandA = bandOf(keyA), bandB = bandOf(keyB);
  const place = (name: SeamName, part: SeamPlace["part"] = null, band: SeamPlace["band"] = null) => ({ name, place: { side, part, band } });
  if (bandA && bandA === bandB) return place("bandJoin", null, bandA);
  if (bandA ?? bandB) return place((bandA ?? bandB)!);
  const edges = `${edgeA} ${edgeB}`;
  if (edges.includes("shoulder")) return place("shoulder");
  if (edges.includes("raglan")) return place("raglan");
  if (/\bcap|armhole/.test(edges)) return place("armhole");
  if (edges.includes("underarm")) return place("underarm");
  if (edges.includes("inseam")) return place("inseam");
  if (edges.includes("crotch")) return { name: "crotch", place: { side: null, part: /Front/.test(keyA) ? "front" : "back", band: null } };
  if (/\bside/.test(edges)) return place("side");
  return place("other");
}
