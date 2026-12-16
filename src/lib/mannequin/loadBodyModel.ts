import type { BodyTape } from "@/lib/body/measureBody";
import type { BodyModel } from "@/types/body";
import type { MannequinGender } from "@/types/garment3d";
import { bodyModelStore } from "./bodyModelStore";
import { keepBodyModel } from "./keepBodyModel";

/**
 * The human body model of one gender with its tape-measure regions: as kept already (a browser worker keeps the file it
 * fetched), else read from disk once (server, Node 22.3 or later).
 */
export function loadBodyModel(gender: MannequinGender): { model: BodyModel; tape: BodyTape } {
  const known = bodyModelStore.get(gender);
  if (known) return known;
  // Read through the runtime, not imported: a browser worker bundles this file too, and never gets here (the store is filled).
  const fs = process.getBuiltinModule("node:fs"), path = process.getBuiltinModule("node:path");
  const file = fs.readFileSync(path.join(process.cwd(), "public", "body", `${gender}.bin`));
  keepBodyModel(gender, file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
  return bodyModelStore.get(gender)!;
}
