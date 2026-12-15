"use client";

import { useMemo, useState } from "react";
import { mirrorSurfacePoint } from "@/lib/flatten/mirrorSurfacePoint";
import type { SurfacePoint } from "@/types/flatten";
import type { MannequinMesh } from "@/types/mannequin";
import type { FreePieceId } from "@/types/freePiece";
import type { OutlineSegment, Point } from "@/types/pattern";
import { layFlattenedPieces } from "./layFlattenedPieces";
import { flattenPenLoop } from "./flattenPenLoop";
import type { FlattenedLoop } from "./flattenPenLoop";
import { surfaceOfMannequin } from "./surfaceOfMannequin";
import { useRegisterCommands } from "./useRegisterCommands";

/** Where flattened pieces go: added as free pieces right of the sheet's pieces. */
export type PenTarget = { addAll: (shapes: { start: Point; outline: OutlineSegment[] }[], nameOf: (n: number) => string) => FreePieceId[]; sheetRight: number };

/** A pen point further than this (m) from where its mirror image should be is reported: the body is not symmetric there. */
const MIRROR_GAP_M = 0.01;

/**
 * CLO's 3D Pen and Flatten on the avatar (plan B14): points clicked on the body make a line; closing it (three points or more)
 * makes a loop, with its mirror image too when mirroring is on; Flatten cuts each loop's region from the body and unrolls it
 * with the ease (%) asked for, ready to look at (distortion) and add to the pattern as free pieces. Session state: the pieces
 * added are what is kept and undone.
 */
export function usePen3D(body: MannequinMesh | null, target: PenTarget | undefined, nameOf: (n: number) => string) {
  const surface = useMemo(() => (body ? surfaceOfMannequin(body) : null), [body]);
  const [isOn, setIsOn] = useState(false);
  const [current, setCurrent] = useState<SurfacePoint[]>([]);
  const [loops, setLoops] = useState<SurfacePoint[][]>([]);
  const [isMirrored, setIsMirrored] = useState(true);
  const [easePercent, setEasePercent] = useState(0);
  const [flattened, setFlattened] = useState<(FlattenedLoop | null)[] | null>(null);
  const [isAsymmetric, setIsAsymmetric] = useState(false);
  const clear = () => { setCurrent([]); setLoops([]); setFlattened(null); setIsAsymmetric(false); };

  const closeLoop = () => {
    if (!surface || current.length < 3) return;
    const mirrors = isMirrored ? current.map((point) => mirrorSurfacePoint(surface, point)) : [];
    setIsAsymmetric(mirrors.some(({ gap }) => gap > MIRROR_GAP_M));
    // The mirror image runs the other way round; reversed, both loops turn the same way seen from outside.
    setLoops([...loops, current, ...(isMirrored ? [mirrors.map(({ point }) => point).reverse()] : [])]);
    setCurrent([]);
    setFlattened(null);
  };

  const toggle = () => setIsOn(!isOn);
  const flatten = () => surface && setFlattened(loops.map((loop) => flattenPenLoop(surface, loop, easePercent / 100)));
  const made = flattened?.filter((loop) => loop !== null) ?? [];
  const addToPattern = () => {
    if (!target || made.length === 0) return;
    target.addAll(layFlattenedPieces(made, target.sheetRight), nameOf);
    clear();
  };
  useRegisterCommands({
    "tool.pen3d": { run: toggle, isEnabled: Boolean(surface), isChecked: isOn && Boolean(surface) },
    "pen.flatten": { run: flatten, isEnabled: isOn && loops.length > 0 },
  });
  return {
    isOn: isOn && Boolean(surface), toggle, flatten, addToPattern, canAdd: Boolean(target) && made.length > 0, surface, current, loops, isMirrored, easePercent, flattened, isAsymmetric,
    setIsMirrored, setEasePercent: (percent: number) => { setEasePercent(percent); setFlattened(null); },
    addPoint: (point: SurfacePoint) => { setCurrent([...current, point]); setFlattened(null); },
    undoPoint: () => setCurrent(current.slice(0, -1)),
    closeLoop, clear,
    removeLoop: (index: number) => { setLoops(loops.filter((_, k) => k !== index)); setFlattened(null); },
  };
}

export type Pen3D = ReturnType<typeof usePen3D>;
