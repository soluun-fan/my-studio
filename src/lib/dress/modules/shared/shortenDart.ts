import type { Dart } from "@/types/dress";

/**
 * ALD p.32 trueing rule 5: move the dart point `by` mm away from the bust point, along the dart's centre line
 * (towards the middle of the dart mouth). Legs stay equal because the new apex is on the centre line.
 */
export function shortenDart(dart: Dart, by: number): Dart {
  const mouth = { x: (dart.legA.x + dart.legB.x) / 2, y: (dart.legA.y + dart.legB.y) / 2 };
  const length = Math.hypot(mouth.x - dart.apex.x, mouth.y - dart.apex.y);
  const apex = {
    x: dart.apex.x + ((mouth.x - dart.apex.x) * by) / length,
    y: dart.apex.y + ((mouth.y - dart.apex.y) * by) / length,
  };
  return { ...dart, apex };
}
