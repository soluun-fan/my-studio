import { parseBodyFile } from "@/lib/body/parseBodyFile";
import { regionTriangles } from "@/lib/body/regionTriangles";
import type { BodyModel } from "@/types/body";
import type { MannequinGender } from "@/types/garment3d";
import { bodyModelStore } from "./bodyModelStore";

/** Reads a body model file (`public/body/<gender>.bin`) and keeps it with its tape-measure regions for `loadBodyModel`. */
export function keepBodyModel(gender: MannequinGender, file: ArrayBuffer): BodyModel {
  const model = parseBodyFile(file);
  const tape = { torso: regionTriangles(model, ["torso"]), seat: regionTriangles(model, ["torso", "legLeft", "legRight"]), arm: regionTriangles(model, ["armLeft"]) };
  bodyModelStore.set(gender, { model, tape });
  return model;
}
