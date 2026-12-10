import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import type { DrapedGarment } from "@/types/drape";
import type { FabricDye } from "@/types/fabric";

/**
 * The draped garment as a binary glTF file (.glb) for other 3D programs: every piece a mesh named after it, in metres with y up as
 * it hangs on the mannequin, in its fabric colour, with its pattern coordinates (uv, metres of fabric) for laying a print or weave on.
 */
export async function garmentGlb({ parts }: DrapedGarment, dye: FabricDye, name: string): Promise<ArrayBuffer> {
  const garment = new Group();
  garment.name = name;
  const fabric = new MeshStandardMaterial({ name: "fabric", color: dye.hex, roughness: 0.9, side: DoubleSide });
  for (const part of parts) {
    const geometry = new BufferGeometry();
    geometry.name = part.key;
    geometry.setAttribute("position", new Float32BufferAttribute(part.position, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(part.uv, 2));
    geometry.setIndex(part.index);
    geometry.computeVertexNormals();
    const piece = new Mesh(geometry, fabric);
    piece.name = part.key;
    garment.add(piece);
  }
  const file = await new GLTFExporter().parseAsync(garment, { binary: true });
  for (const piece of garment.children) if (piece instanceof Mesh) piece.geometry.dispose();
  fabric.dispose();
  if (!(file instanceof ArrayBuffer)) throw new Error("The exporter did not make a binary file.");
  return file;
}
