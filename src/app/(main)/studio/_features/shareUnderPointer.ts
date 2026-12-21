import type { RootState } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector2 } from "three";
import type { ShownPiece } from "@/types/shaping";
import { pieceBox } from "./pieceBox";

/** For a drag over one draped piece: where a place on the page (px) is on that piece, as shares of its width and height; null off it. */
export function shareUnderPointer(piece: ShownPiece, get: () => RootState): (x: number, y: number) => { x: number; y: number } | null {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(piece.position), 3));
  geometry.setAttribute("uv", new BufferAttribute(Float32Array.from(piece.uv), 2));
  geometry.setIndex(piece.index);
  // Never drawn, so nothing of it reaches the graphics card.
  const cloth = new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide })), box = pieceBox(piece), ray = new Raycaster();
  return (x, y) => {
    const { camera, gl } = get(), stage = gl.domElement.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((x - stage.left) / stage.width) * 2 - 1, 1 - ((y - stage.top) / stage.height) * 2), camera);
    const uv = ray.intersectObject(cloth)[0]?.uv;
    return uv ? box.shareAt(uv.x, uv.y) : null;
  };
}
