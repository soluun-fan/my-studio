import { useEffect, useMemo } from "react";
import { BufferGeometry, Uint32BufferAttribute } from "three";
import { clothEdgePairs } from "../_features/clothEdgePairs";
import { contrastingHex } from "../_features/contrastingHex";
import { liftTowardCamera } from "../_features/liftTowardCamera";
import { useShownDisplay } from "../_features/useShownDisplay";

type ClothDisplayLinesProps = {
  /** The piece's cloth mesh (`clothGeometry`): its own points first, then copies for the lip along free edges. */
  geometry: BufferGeometry;
  /** The cloth's colour (#rrggbb), for a mesh that shows on it. */
  hex: string;
};

/** Outline and seam colours, apart from the logo pink of a selected piece. */
const OUTLINE = "#f5c542";
const SEAM = "#2fb8cc";
/** Lines lie this far (m) in front of the cloth so they never sink into it. */
const LIFT = 0.0015;

/** The piece's own triangles and its free edges, from a cloth mesh (the lip's triangles and copies left out). */
function pieceEdges(geometry: BufferGeometry) {
  const { count, copies } = geometry.userData as { count: number; copies: Uint32Array };
  const all = geometry.index?.array ?? [], index: number[] = [], free: number[] = [];
  for (let t = 0; t + 2 < all.length; t += 3) if (all[t] < count && all[t + 1] < count && all[t + 2] < count) index.push(all[t], all[t + 1], all[t + 2]);
  for (let k = 0; k + 1 < copies.length; k += 4) free.push(copies[k], copies[k + 1]);
  return clothEdgePairs(index, free);
}

/** Lines over the cloth's own points, moving with them (live cloth too). */
function useLines(geometry: BufferGeometry, pairs: number[]) {
  const lines = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", geometry.getAttribute("position"));
    built.setIndex(new Uint32BufferAttribute(pairs, 1));
    return built;
  }, [geometry, pairs]);
  // The points belong to the cloth: only the lines' own index is let go (and the points lent again if React mounts it twice).
  useEffect(() => {
    lines.setAttribute("position", geometry.getAttribute("position"));
    return () => { lines.deleteAttribute("position"); lines.dispose(); };
  }, [lines, geometry]);
  return lines;
}

/**
 * What 3D Garment › Display adds over a piece of cloth (render only): its outline, its seams and the mesh of its triangles. Outline
 * and seams show on the sewn garment (`showWhen: "sewn"`); the mesh follows the piece as it is laid flat too.
 */
export default function ClothDisplayLines({ geometry, hex }: ClothDisplayLinesProps) {
  const display = useShownDisplay();
  const edges = useMemo(() => pieceEdges(geometry), [geometry]);
  const outline = useLines(geometry, edges.outline);
  const seams = useLines(geometry, edges.seams);
  return (
    <>
      <group userData={{ showWhen: "sewn" }}>
        {display.outlines && (
          <lineSegments geometry={outline} frustumCulled={false} raycast={() => null} renderOrder={2}>
            <lineBasicMaterial color={OUTLINE} onBeforeCompile={(shader) => liftTowardCamera(shader, LIFT)} />
          </lineSegments>
        )}
        {display.seams && (
          <lineSegments geometry={seams} frustumCulled={false} raycast={() => null} renderOrder={3}>
            <lineBasicMaterial color={SEAM} onBeforeCompile={(shader) => liftTowardCamera(shader, LIFT * 1.5)} />
          </lineSegments>
        )}
      </group>
      {display.mesh && (
        <mesh geometry={geometry} onUpdate={(mesh) => mesh.updateMorphTargets()} frustumCulled={false} raycast={() => null} renderOrder={1}>
          <meshBasicMaterial color={contrastingHex(hex)} wireframe transparent opacity={0.3} depthWrite={false} onBeforeCompile={(shader) => liftTowardCamera(shader, LIFT)} />
        </mesh>
      )}
    </>
  );
}
