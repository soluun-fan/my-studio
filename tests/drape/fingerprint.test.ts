import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import type { FabricId } from "@/types/fabric";
import type { DrapeRequest } from "@/types/drape";

/**
 * Owner rule (2026-12-16): an engine change that leaves every existing drape bit-identical needs no `npm run shots`.
 * This proves it. Opt-in, since it drapes the screenshots' whole matrix (several minutes):
 *   DRAPE_FINGERPRINT=before.txt scripts/heavy.sh npx vitest run tests/drape/fingerprint.test.ts   (on the old code)
 *   DRAPE_FINGERPRINT=after.txt  scripts/heavy.sh npx vitest run tests/drape/fingerprint.test.ts   (on the new code)
 *   diff before.txt after.txt   → no output: every drape is identical, the suite is enough. Any line differs: take shots.
 */
const OUT = process.env.DRAPE_FINGERPRINT;
// The same fabrics and mannequins as scripts/shots/studioShots.mjs.
const FABRICS: FabricId[] = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"];
const MANNEQUINS: [string, DrapeRequest["mannequin"]][] = [
  ["form", { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }],
  ["torso", { kind: "form", gender: "male", display: "torso", pose: "relaxed" }],
  ["body", { kind: "body", gender: "female", display: "full", pose: "relaxed" }],
];

describe.skipIf(!OUT)("drape fingerprint (opt-in: DRAPE_FINGERPRINT=<file>)", () => {
  it("hashes every finished drape of the screenshot matrix", () => {
    const lines = MANNEQUINS.flatMap(([name, mannequin]) =>
      FABRICS.map((fabric) => {
        const garment = drapeGarment({ spec: DEFAULT_SPEC, fabric, mannequin });
        return `${name} ${fabric} ${createHash("sha256").update(JSON.stringify(garment)).digest("hex")}`;
      }),
    );
    writeFileSync(OUT as string, `${lines.join("\n")}\n`);
    expect(lines).toHaveLength(FABRICS.length * MANNEQUINS.length);
  }, 3_600_000);
});
