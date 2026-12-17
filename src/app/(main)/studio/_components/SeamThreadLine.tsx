import { Line } from "@react-three/drei";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { LineSegments2 } from "three-stdlib";
import type { DrapedPart } from "@/types/drape";
import type { DrapedThread } from "@/types/drapedThread";
import { explodeStep } from "../_features/explodeStep";
import { seamThreadEnds } from "../_features/seamThreadEnds";

type SeamThreadLineProps = {
  parts: DrapedPart[];
  /** One seam's threads, all with the same `seam`. */
  threads: DrapedThread[];
  colour: string;
  isPicked: boolean;
  isExploded: boolean;
  onPick: (seam: string) => void;
};

/** Below this share of the way apart the threads are too short to see or click: the pieces are sewn. */
const SHOWN_FROM = 0.02;
const DRAG_TOLERANCE_PX = 5;

/**
 * One seam's sewing threads in 3D (C3): straight lines from each point to the point it is sewn to, following the pieces as they
 * are laid apart and sewn again. Clicking one picks the seam, as the 2D sewing tools do.
 */
export default function SeamThreadLine({ parts, threads, colour, isPicked, isExploded, onPick }: SeamThreadLineProps) {
  const line = useRef<LineSegments2>(null);
  const progress = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const ends = useMemo(() => new Float32Array(threads.length * 6), [threads]);
  const start = useMemo(() => Array.from(seamThreadEnds(parts, threads, 0, new Float32Array(threads.length * 6))), [parts, threads]);

  useFrame((_, delta) => {
    const node = line.current;
    if (!node) return;
    progress.current = explodeStep(progress.current, isExploded ? 1 : 0, delta);
    // Shown or hidden here only: drei's Line hands its props to the material too, so a `visible` prop would hide the material for good.
    node.visible = progress.current > SHOWN_FROM;
    if (node.visible) node.geometry.setPositions(seamThreadEnds(parts, threads, progress.current, ends));
  });

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > DRAG_TOLERANCE_PX) return;
    onPick(threads[0].seam);
  };
  const hover = (isOver: boolean) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setIsHovered(isOver);
    document.body.style.cursor = isOver ? "pointer" : "";
  };

  return (
    <Line ref={line} segments points={start} color={colour} lineWidth={isPicked ? 3.5 : isHovered ? 2.5 : 1.5}
      depthTest={!isPicked} renderOrder={isPicked ? 2 : 1} onClick={pick} onPointerOver={hover(true)} onPointerOut={hover(false)} />
  );
}
