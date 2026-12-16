import { Line } from "@react-three/drei";
import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { drapedButtons } from "@/lib/trims/drapedButtons";
import type { PieceCut } from "@/lib/trims/drapedTopstitch";
import type { GarmentPart } from "@/types/garment3d";
import type { Point } from "@/types/pattern";
import { clothSurfaceOf } from "../_features/clothSurfaceOf";
import { useStudioButtons } from "../_features/useStudioButtons";

type ButtonsOnClothProps = { part: GarmentPart };

/** A button's thickness (m) and how far its thread holes sit from its middle, as a share of its width. */
const THICK_M = 0.0025, HOLE_AT = 0.18, HOLE_SHARE = 0.07;
/** Drawn as if nearer by this many depth steps, as topstitch threads are, so slits do not sink into the cloth. */
const SLIT_OFFSET = -30;
const UP = new Vector3(0, 1, 0);
const HOLE_PLACES = { 2: [[-1, 0], [1, 0]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] } as const;

/**
 * The garment's buttons and buttonholes on one draped piece (G1, render only, shown while sewn): each button a disc of its width
 * and colour lying on the cloth, with its thread holes; each buttonhole a dark slit. Found on the cloth through the piece's flat
 * shape, so the drape is untouched (buttoning, which holds cloth, is the drape's part: `trimTacks`).
 */
export default function ButtonsOnCloth({ part }: ButtonsOnClothProps) {
  const studio = useStudioButtons();
  const buttons = studio?.buttons, holes = studio?.holes, pattern = studio?.pattern, freePieces = studio?.freePieces;
  const shown = useMemo(() => {
    const piece = pattern?.pieces.find(({ id }) => id === part.pieceId);
    const myButtons = buttons?.filter((one) => one.piece === part.pieceId) ?? [], myHoles = holes?.filter((one) => one.piece === part.pieceId) ?? [];
    const surface = piece && (myButtons.length || myHoles.length) ? clothSurfaceOf(part.geometry) : null;
    if (!piece || !surface) return { discs: [], slits: [] };
    const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
    const cut: PieceCut = { cut: piece.cut, start: piece.start, xRange: [Math.min(...xs), Math.max(...xs)], grainAngle: freePieces?.find(({ id }) => id === piece.id)?.grainAngle };
    const discs = myButtons.flatMap((button) => drapedButtons(surface, button.at, cut).map((spot, k) => {
      const normal = new Vector3(...spot.normal);
      return { key: `${button.id}-${k}`, button, turn: new Quaternion().setFromUnitVectors(UP, normal), at: new Vector3(...spot.position).addScaledVector(normal, THICK_M / 2) };
    }));
    const slits = myHoles.flatMap((hole) => {
      const half = hole.lengthMm / 20, turn = (hole.angle * Math.PI) / 180;
      const end = (sign: number): Point => ({ x: hole.at.x + sign * Math.cos(turn) * half, y: hole.at.y + sign * Math.sin(turn) * half });
      const from = drapedButtons(surface, end(-1), cut), to = drapedButtons(surface, end(1), cut);
      return from.length === to.length ? from.map((spot, k) => ({ key: `${hole.id}-${k}`, points: [spot.position, to[k].position] })) : [];
    });
    return { discs, slits };
  }, [part.geometry, part.pieceId, buttons, holes, pattern, freePieces]);
  if (!shown.discs.length && !shown.slits.length) return null;
  return (
    <group userData={{ showWhen: "sewn" }}>
      {shown.discs.map(({ key, button, turn, at }) => {
        const radius = button.sizeMm / 2000;
        return (
          <group key={key} position={at} quaternion={turn}>
            <mesh castShadow raycast={() => null}>
              <cylinderGeometry args={[radius, radius * 0.94, THICK_M, 28]} />
              <meshStandardMaterial color={button.colour} roughness={0.35} />
            </mesh>
            {HOLE_PLACES[button.holes].map(([x, z], k) => (
              <mesh key={k} position={[x * radius * HOLE_AT * 2, THICK_M / 2 + 0.00005, z * radius * HOLE_AT * 2]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
                <circleGeometry args={[radius * HOLE_SHARE * 2, 10]} />
                <meshBasicMaterial color="#1c1a17" />
              </mesh>
            ))}
          </group>
        );
      })}
      {shown.slits.map(({ key, points }) => (
        <Line key={key} points={points} color="#1c1a17" lineWidth={2.5} polygonOffset polygonOffsetUnits={SLIT_OFFSET} raycast={() => null} />
      ))}
    </group>
  );
}
