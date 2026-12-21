import type { RootState } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector2 } from "three";
import type { Point } from "@/types/pattern";
import type { ShownPiece } from "@/types/shaping";
import { patchPanel } from "./patchPanel";

/** For dragging a patch: where a place on the page (px) is on the draped panels, as the shares a patch's place is kept in; null off them. */
export function shareUnderPointer(panels: ShownPiece[], get: () => RootState): (x: number, y: number) => Point | null {
  // Never drawn, so nothing of these reaches the graphics card.
  const cloths = panels.map((piece) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(Float32Array.from(piece.position), 3));
    geometry.setAttribute("uv", new BufferAttribute(Float32Array.from(piece.uv), 2));
    geometry.setIndex(piece.index);
    return { mesh: new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide })), panel: patchPanel(piece) };
  });
  const ray = new Raycaster();
  return (x, y) => {
    const { camera, gl } = get(), stage = gl.domElement.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((x - stage.left) / stage.width) * 2 - 1, 1 - ((y - stage.top) / stage.height) * 2), camera);
    const [hit] = ray.intersectObjects(cloths.map(({ mesh }) => mesh), false), found = cloths.find(({ mesh }) => mesh === hit?.object);
    return hit?.uv && found ? found.panel.shareAt(hit.uv.x, hit.uv.y) : null;
  };
}
