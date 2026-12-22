"use client";

import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";
import { type ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/types/i18n";
import type { MannequinMesh } from "@/types/mannequin";
import type { ClayGrip, ClayLimit, ClayWay, Vec3 } from "@/types/shaping";
import { axisOnScreen } from "./axisOnScreen";
import { clayAlong } from "./clayAlong";
import { clayControlAt } from "./clayControlAt";
import { clayLabel } from "./clayLabel";
import { clayMeshes, type ClayMeshes } from "./clayMeshes";
import { clayPreview } from "./clayPreview";
import { clayRange } from "./clayRange";
import { claySeamsHold } from "./claySeamsHold";
import { clayStep } from "./clayStep";
import { gripTravel } from "./gripTravel";
import type { ShapeStudio } from "./useShapeStudio";
import { withClay } from "./withClay";

/** A press becomes a drag, its way (down or out) decided, after the pointer has moved this far (px); less is a tap, which picks. */
const DECIDE_PX = 6;

/** What the label beside the finger says: the change, and why it stopped if it did. */
export type ClayReadout = { text: string; limit: string | null; at: Vec3 };
type Controls = { enabled: boolean } | null;

/**
 * Pressing and dragging the 3D garment like clay (D-69). A press on the cloth where a drag shapes something keeps the camera still;
 * the first 6 px pick the way (down: longer; out: wider) and so the control (`clayControlAt`). While dragging, the cloth itself
 * moves as the pattern would make it (`clayPreview`) and the label reads the change; the control stops at its limits (`clayRange`,
 * `claySeamsHold`). Letting go sets the pattern once (one undo step, one drape); Escape or a lost pointer springs it back.
 */
export function useClayDrag(shape: ShapeStudio | null, body: MannequinMesh | null, t: Dictionary["shaping"]["clay"], isOn: boolean) {
  const get = useThree((state) => state.get);
  const [readout, setReadout] = useState<ClayReadout | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    const pieceId = event.object.userData?.pieceId;
    if (!isOn || !shape || !body || !isEditingPress(event.nativeEvent) || stop.current || typeof pieceId !== "string") return;
    const spec = shape.spec, grab: Vec3 = [event.point.x, event.point.y, event.point.z];
    const cloth = clayMeshes(event.eventObject);
    if (!cloth) return;
    const frame = { top: cloth.top, bottom: cloth.bottom, landmarks: body.landmarks };
    const gripOf = (way: ClayWay) => clayControlAt(spec, { piece: pieceId, y: grab[1], way }, frame);
    // Where no drag shapes anything (a generated part, the neckline, a drawn piece), the press turns the camera as before.
    if (!gripOf("down") && !gripOf("out")) return;
    event.stopPropagation();
    const controls = get().controls as Controls;
    if (controls) controls.enabled = false;
    const startX = event.nativeEvent.clientX, startY = event.nativeEvent.clientY;
    let held: { grip: ClayGrip; range: NonNullable<ReturnType<typeof clayRange>>; along: Vec3 } | null = null;
    let value = 0, isKept = false;

    const show = (meshes: ClayMeshes, grip: ClayGrip, change: number, limit: ClayLimit | null, along: Vec3) => {
      meshes.show(clayPreview(meshes.cloth, { control: grip.control, grab, top: meshes.top, bottom: meshes.bottom, middle: meshes.middle }, change));
      const reach = change / grip.perCm / 100;
      setReadout({ text: clayLabel(grip.control, change, t), limit: limit && t.limits[limit], at: [grab[0] + along[0] * reach, grab[1] + along[1] * reach, grab[2] + along[2] * reach] });
    };
    const move = (pointer: PointerEvent) => {
      // The let-go was lost (a context menu, a click elsewhere, a view switched): spring back, never shape a hovering pointer.
      if (isButtonLetGo(pointer)) return finish(false);
      const dx = pointer.clientX - startX, dy = pointer.clientY - startY;
      if (!held) {
        if (Math.hypot(dx, dy) < DECIDE_PX) return;
        const way: ClayWay = Math.abs(dy) >= Math.abs(dx) ? "down" : "out", grip = gripOf(way);
        const range = grip && clayRange(spec, grip.control, body.measures);
        if (!grip || !range) return finish(false);
        held = { grip, range, along: clayAlong(way, get().camera, grab, cloth.middle, dx) };
        value = range.value;
      }
      const { camera, size } = get(), { axis, scale } = axisOnScreen(camera, size, grab, held.along);
      const step = clayStep(held.range, gripTravel({ x: dx, y: dy }, axis, scale), held.grip.perCm);
      const isWidth = held.grip.control.kind === "hemWidth" || held.grip.control.kind === "sleeveWidth";
      const fits = step.value === value || !isWidth || claySeamsHold(spec, withClay(spec, held.grip.control, step.value));
      if (fits) value = step.value;
      show(cloth, held.grip, value - held.range.value, fits ? step.limit : "seams", held.along);
    };
    const finish = (keep: boolean) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key, true);
      if (controls) controls.enabled = true;
      stop.current = null;
      setReadout(null);
      const next = held && keep && value !== held.range.value ? withClay(spec, held.grip.control, value) : null;
      isKept = next !== null;
      // A kept drag leaves the cloth where it was pulled until the new drape replaces it; anything else springs back now.
      if (next) shape.keep(next);
      else cloth.restore();
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const key = (pressed: KeyboardEvent) => { if (pressed.key !== "Escape") return; pressed.stopPropagation(); finish(false); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key, true);
    stop.current = () => { if (!isKept) finish(false); };
  };

  return { onPointerDown, readout };
}
