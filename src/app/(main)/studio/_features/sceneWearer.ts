import { outfitWearer } from "@/lib/garment/outfitWearer";
import { wearerOf } from "@/lib/garment/wearerOf";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DrapeRequest } from "@/types/drape";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";

type Scene = { spec: GarmentSpec; mannequin: MannequinSettings; under?: DrapeRequest["under"]; outfit?: DrapeRequest["outfit"] };

/**
 * The mannequin a scene's garments are worn on (an outfit's one body, or the one the garment underneath needs: trousers need
 * legs), and the garment underneath that reaches lowest (trousers first), which the camera takes in too.
 */
export function sceneWearer(scene: Scene): { mannequin: MannequinSettings; below?: GarmentSpec } {
  const { outfit, under } = scene;
  if (outfit?.length) {
    const below = (outfit.find(({ spec }) => garmentKind(spec) === "pants") ?? outfit[0]).spec;
    return { mannequin: outfitWearer({ ...scene, fabric: "jersey" }).mannequin, below };
  }
  if (under) return { mannequin: wearerOf(under.spec, scene.mannequin).mannequin, below: under.spec };
  return { mannequin: scene.mannequin };
}
