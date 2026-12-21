import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { SLEEVE_STYLES } from "@/lib/pattern/sleeveStyles";
import type { StyleOptions } from "@/types/pattern";
import { garmentCrossings } from "../garment/garmentCrossings";
import { pairwiseCases } from "./pairwiseCases";

/**
 * Tee style options draped together, not only one at a time (Manager, 2026-12-20): every value of each option meets every value
 * of every other at least once (pairwise). Each case is the coarse drape every style test checks (`settleGarment`), in jersey on
 * the female form with arms, and must come out finite with no cloth through cloth, unless it is listed in `KNOWN` below.
 * The studio cannot make: cuffs on a bell (it hangs open), a bishop without its cuff, a raglan with a collar (drafted set in).
 */
const FACTORS = {
  sleeveStyle: SLEEVE_STYLES,
  collar: ["none", "polo", "mandarin", "shirt", "henley"],
  hem: ["straight", "shirttail", "highLow"],
  hasPocket: [false, true],
  hasCuffs: [false, true],
} as const;
type Combination = { [K in keyof typeof FACTORS]?: (typeof FACTORS)[K][number] };

const isMade = ({ sleeveStyle, collar, hasCuffs }: Combination) =>
  !(sleeveStyle === "bell" && hasCuffs === true) && !(sleeveStyle === "bishop" && hasCuffs === false) && !(sleeveStyle === "raglan" && collar !== undefined && collar !== "none");

/** Combinations known to cross, each with what is known; a listed one must still cross, so a fix takes it off the list. */
const KNOWN: Record<string, string> = {
  // Found by this test (2026-12-21); each option alone drapes clean, so it is the pair. Always the shirt collar or the right side.
  "setIn · shirt · straight · pocket": "the shirt collar's fall folds through its stand (25); also shirt + shirttail alone (46)",
  "puff · shirt · shirttail": "the right sleeve through the back at the underarm (3)",
  "puff · mandarin · shirttail": "the right sleeve through the back at the underarm (3); puff + mandarin alone too (6)",
  "bell · mandarin · shirttail": "the right sleeve through the back at the underarm (5); bell + mandarin alone too",
  "raglan · no collar · shirttail · pocket · cuffs": "a short (22 cm) cuffed raglan: the right sleeve folds into its cuff (37); raglan + cuffs alone 45",
};

const CASES = pairwiseCases(FACTORS, isMade);
const nameOf = ({ sleeveStyle, collar, hem, hasPocket, hasCuffs }: Combination) =>
  [sleeveStyle, collar === "none" ? "no collar" : collar, hem, hasPocket ? "pocket" : "", hasCuffs ? "cuffs" : ""].filter(Boolean).join(" · ");
const styleOf = ({ collar, ...rest }: Combination): StyleOptions => ({ ...DEFAULT_SPEC.style, ...rest, ...(collar === "none" ? {} : { collar }) });

describe("tee style options in pairs (coarse drape, jersey, female form)", () => {
  it("cover every pair the studio can make", () => {
    const pairs = new Set(CASES.flatMap((c) => Object.entries(c).flatMap(([a, x], i, all) => all.slice(i + 1).map(([b, y]) => `${a}=${x}|${b}=${y}`))));
    for (const [a, xs] of Object.entries(FACTORS)) for (const [b, ys] of Object.entries(FACTORS)) {
      if (a >= b) continue;
      for (const x of xs) for (const y of ys) if (isMade({ [a]: x, [b]: y })) expect(pairs.has(`${a}=${x}|${b}=${y}`) || pairs.has(`${b}=${y}|${a}=${x}`), `${a}=${x} ${b}=${y}`).toBe(true);
    }
    expect(CASES.every(isMade)).toBe(true);
  });

  it.each(CASES.map((combination) => ({ combination, name: nameOf(combination) })))("$name", ({ combination, name }) => {
    const spec = { ...DEFAULT_SPEC, style: styleOf(combination) };
    const { positions, mesh } = settleGarment({ spec, fabric: "jersey", mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } });
    expect(positions.every(Number.isFinite)).toBe(true);
    const crossings = garmentCrossings(positions, mesh.triangles);
    if (KNOWN[name]) expect(crossings, `${name} no longer crosses: take it off KNOWN`).toBeGreaterThan(0);
    else expect(crossings, name).toBe(0);
  }, 600_000);
});
