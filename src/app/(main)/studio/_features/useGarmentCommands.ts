"use client";

import type { CameraView } from "@/types/garment3d";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type GarmentWindow = {
  live: { isOn: boolean; start: () => void; stop: () => void };
  camera: { view: CameraView; showView: (view: CameraView) => void };
};

const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The 3D window's commands for the menus and their keys (CLO's 3D Garment menu): simulate and the camera views. */
export function useGarmentCommands({ live, camera }: GarmentWindow) {
  const view = (to: CameraView) => on(() => camera.showView(to), true, camera.view === to);
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    "sim.toggle": on(live.isOn ? live.stop : live.start, true, live.isOn),
    "view.front": view("front"), "view.side": view("side"), "view.back": view("back"),
  };
  useRegisterCommands(commands);
}
