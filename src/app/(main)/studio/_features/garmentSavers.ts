import { downloadFile } from "@/lib/projects/downloadFile";
import type { DrapedGarment } from "@/types/drape";
import type { FabricDye } from "@/types/fabric";
import { garmentFileName } from "./garmentFileName";
import { garmentGlb } from "./garmentGlb";
import { garmentObjFiles, type GarmentColouring } from "./garmentObjFiles";

/** Downloads of the finished garment as 3D files: .glb, and .obj with its .mtl. `onFail` is told when a file cannot be made. */
export function garmentSavers(garment: DrapedGarment, dye: FabricDye, colouring: Omit<GarmentColouring, "hex">, name: string, onFail: () => void) {
  return {
    glb: () => void garmentGlb(garment, dye, name).then((glb) => downloadFile(glb, garmentFileName(name, "glb"), "model/gltf-binary"), onFail),
    obj: () => {
      try {
        for (const file of garmentObjFiles(garment, { ...colouring, hex: dye.hex }, name)) downloadFile(file.content, file.name, file.type);
      } catch {
        onFail();
      }
    },
  };
}
