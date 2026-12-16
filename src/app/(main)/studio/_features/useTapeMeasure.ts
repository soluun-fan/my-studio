"use client";

import { useEffect, useState } from "react";
import { bodyGirthAt } from "@/lib/measure/bodyGirthAt";
import { garmentGirthAt } from "@/lib/measure/garmentGirthAt";
import type { DrapedGarment } from "@/types/drape";
import type { MannequinMesh } from "@/types/mannequin";
import type { GirthTape, LengthTape, TapeHit, TapeMeasure } from "@/types/tape";
import { useRegisterCommands } from "./useRegisterCommands";

type Taken = { on: unknown; girths: GirthTape[]; lengths: LengthTape[]; lengthStart: LengthTape["from"] | null };

const NONE: Taken = { on: null, girths: [], lengths: [], lengthStart: null };

/**
 * The 3D window's tape measure (CLO's 3D measuring, D10): a click puts a girth tape round the garment and the body at that
 * height; Shift-clicks on the cloth take a straight length between two points. A view aid only: not undone, not saved.
 * Tapes belong to the garment they were taken on; Esc or turning the tool off takes them away.
 */
export function useTapeMeasure(garment: DrapedGarment | null, body: MannequinMesh | null, isAvailable: boolean): TapeMeasure {
  const [wantsOn, setWantsOn] = useState(false);
  const [taken, setTaken] = useState<Taken>(NONE);
  const isOn = wantsOn && isAvailable && garment !== null;
  const shown = isOn && taken.on === garment ? taken : NONE;
  const toggle = () => {
    setWantsOn(!isOn);
    setTaken(NONE);
  };
  useRegisterCommands({ "garment.measure": { run: toggle, isEnabled: isAvailable && garment !== null, isChecked: isOn } });

  useEffect(() => {
    if (!isOn) return;
    const clear = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTaken(NONE);
    };
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, [isOn]);

  const place = ({ point, isCloth, isShift }: TapeHit) => {
    if (!garment) return;
    if (isShift) {
      if (!isCloth) return;
      const lengthStart = shown.lengthStart;
      setTaken({ ...shown, on: garment, lengthStart: lengthStart ? null : point, lengths: lengthStart ? [...shown.lengths, { from: lengthStart, to: point }] : shown.lengths });
      return;
    }
    const y = point[1];
    const tape = { y, garment: garmentGirthAt(garment.parts, y), body: body ? bodyGirthAt(body, y) : null };
    if (!tape.garment && !tape.body) return;
    setTaken({ ...shown, on: garment, girths: [...shown.girths, tape] });
  };

  return { isOn, isAvailable: isAvailable && garment !== null, toggle, ...shown, place };
}
