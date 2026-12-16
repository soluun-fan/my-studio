import { Line } from "@react-three/drei";
import { useMemo } from "react";
import type { BufferGeometry } from "three";
import { drapedTopstitch, type ClothSurface } from "@/lib/trims/drapedTopstitch";
import { topstitchRows } from "@/lib/trims/topstitchRows";
import type { GarmentPart } from "@/types/garment3d";
import { useTopstitch } from "../_features/useTopstitch";

type TopstitchThreadsProps = { part: GarmentPart };

/** Threads are drawn as if this many depth steps (about 2 mm) nearer, as the hem stitches are, so they do not sink into the cloth. */
const THREAD_OFFSET = -30;
/** Screen pixels of line per mm of thread, and the least drawn: a real 0.5 mm thread would be under a pixel. */
const PX_PER_MM = 3, LEAST_PX = 1;

/** The cloth's own points, their texture place and where they are now, from the part's mesh. */
function surfaceOf(geometry: BufferGeometry): ClothSurface | null {
  const uv = geometry.getAttribute("uv"), position = geometry.getAttribute("position"), index = geometry.index;
  if (!uv || !position || !index) return null;
  const count = (geometry.userData as { count?: number }).count ?? position.count;
  return { uv: uv.array, position: position.array, normal: geometry.getAttribute("normal")?.array, index: index.array, count };
}

/**
 * The garment's topstitches on one draped piece (G3, render only, shown while sewn): each row found on the cloth through the
 * piece's flat shape and drawn dashed at its stitch length, in its thread colour.
 */
export default function TopstitchThreads({ part }: TopstitchThreadsProps) {
  const topstitch = useTopstitch();
  const stitches = topstitch?.stitches, pattern = topstitch?.pattern, freePieces = topstitch?.freePieces;
  const threads = useMemo(() => {
    const piece = pattern?.pieces.find(({ id }) => id === part.pieceId);
    const mine = stitches?.filter((stitch) => stitch.piece === part.pieceId) ?? [];
    const surface = piece && mine.length ? surfaceOf(part.geometry) : null;
    if (!piece || !surface) return [];
    const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
    const cut = { cut: piece.cut, start: piece.start, xRange: [Math.min(...xs), Math.max(...xs)] as [number, number], grainAngle: freePieces?.find(({ id }) => id === piece.id)?.grainAngle };
    return mine.flatMap((stitch) => drapedTopstitch(surface, topstitchRows(piece.start, piece.outline, stitch), cut).map((points, k) => ({ key: `${stitch.id}-${k}`, points, stitch })));
  }, [part.geometry, part.pieceId, stitches, pattern, freePieces]);
  if (!threads.length) return null;
  return (
    <group userData={{ showWhen: "sewn" }}>
      {threads.map(({ key, points, stitch }) => (
        <Line key={key} points={points} color={stitch.colour} lineWidth={Math.max(LEAST_PX, stitch.thickness * PX_PER_MM)} dashed
          dashSize={(stitch.stitchLength / 1000) * 0.75} gapSize={(stitch.stitchLength / 1000) * 0.25} polygonOffset polygonOffsetUnits={THREAD_OFFSET} raycast={() => null} />
      ))}
    </group>
  );
}
