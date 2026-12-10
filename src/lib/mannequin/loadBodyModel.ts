import { readFileSync } from "node:fs";
import path from "node:path";
import type { BodyTape } from "@/lib/body/measureBody";
import { parseBodyFile } from "@/lib/body/parseBodyFile";
import { regionTriangles } from "@/lib/body/regionTriangles";
import type { BodyModel } from "@/types/body";
import type { MannequinGender } from "@/types/garment3d";

const loaded = new Map<MannequinGender, { model: BodyModel; tape: BodyTape }>();

/** The human body model of one gender with its tape-measure regions, read from disk once. Server only. */
export function loadBodyModel(gender: MannequinGender): { model: BodyModel; tape: BodyTape } {
  const known = loaded.get(gender);
  if (known) return known;
  const file = readFileSync(path.join(process.cwd(), "public", "body", `${gender}.bin`));
  const model = parseBodyFile(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
  const body = { model, tape: { torso: regionTriangles(model, ["torso"]), seat: regionTriangles(model, ["torso", "legLeft", "legRight"]), arm: regionTriangles(model, ["armLeft"]) } };
  loaded.set(gender, body);
  return body;
}
