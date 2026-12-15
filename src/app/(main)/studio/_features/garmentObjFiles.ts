import { garmentMtl } from "@/lib/export/garmentMtl";
import { garmentObj } from "@/lib/export/garmentObj";
import type { DrapedGarment, PieceFabrics } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import { garmentFileName } from "./garmentFileName";

/** How the garment is coloured: its fabric's colour, and the pieces cut from another fabric in that fabric's colour. */
export type GarmentColouring = { hex: string; pieceFabrics?: PieceFabrics; pieceColours?: Partial<Record<FabricId, string>> };

type DownloadedFile = { name: string; content: string; type: string };

/**
 * The draped garment as an OBJ file and the material library it names (plan I3): one material per pattern piece, in the
 * colour the 3D view gives that piece (a piece of another fabric in that fabric's colour, else the garment's).
 */
export function garmentObjFiles(garment: DrapedGarment, { hex, pieceFabrics, pieceColours }: GarmentColouring, name: string): DownloadedFile[] {
  const mtlName = garmentFileName(name, "mtl");
  // Drawn free pieces have ids of their own, never cut from another fabric.
  const fabrics: Partial<Record<string, FabricId>> = pieceFabrics ?? {};
  const colours: Record<string, string> = {};
  for (const part of [...garment.parts, ...(garment.under ?? [])]) {
    const fabric = fabrics[part.pieceId];
    colours[part.pieceId] = (fabric && pieceColours?.[fabric]) || hex;
  }
  return [
    { name: garmentFileName(name, "obj"), content: garmentObj(garment, mtlName), type: "model/obj" },
    { name: mtlName, content: garmentMtl(colours), type: "model/mtl" },
  ];
}
