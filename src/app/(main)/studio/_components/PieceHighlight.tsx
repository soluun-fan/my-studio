import { DoubleSide, type BufferGeometry } from "three";

/** How strongly the overlay shows: enough to see at a glance which piece is picked, light enough that its fabric colour still reads. */
const SELECTED = { color: "#dc7584", opacity: 0.14 }, HOVERED = { color: "#ffffff", opacity: 0.1 };

/**
 * A light wash laid over a 3D piece (UI only, never in the drape): logo pink when it is selected, a faint light while the pointer
 * is on it. It takes no clicks and sits just in front of the cloth, so the piece under it still picks and drags as before.
 */
export default function PieceHighlight({ geometry, isSelected }: { geometry: BufferGeometry; isSelected: boolean }) {
  const look = isSelected ? SELECTED : HOVERED;
  return (
    <mesh geometry={geometry} raycast={() => undefined} renderOrder={2} onUpdate={(mesh) => mesh.updateMorphTargets()}>
      <meshBasicMaterial color={look.color} transparent opacity={look.opacity} depthWrite={false} side={DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-8} toneMapped={false} />
    </mesh>
  );
}
