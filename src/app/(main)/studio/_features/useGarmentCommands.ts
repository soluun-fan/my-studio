"use client";

import type { CameraView } from "@/types/garment3d";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type GarmentWindow = {
  live: { isOn: boolean; isManual: boolean; start: () => void; stop: () => void; unpin: () => void };
  pins: { isPinning: boolean; setIsPinning: (isOn: boolean) => void };
  pose: { isOn: boolean; canPose: boolean; toggle: () => void };
  camera: { view: CameraView; showView: (view: CameraView) => void; isDetail: boolean; toggleDetail: () => void };
  explode: { isOn: boolean; toggle: () => void };
  /** Pictures and files of the finished garment, null while there is none (or the live cloth is on). */
  outputs: { picture: () => void; turntable: () => void; glb: () => void; obj: () => void; isFilming: boolean } | null;
};

const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The 3D window's commands for the menus and their keys (CLO's 3D Garment menu): simulate, tools, views and pictures. */
export function useGarmentCommands({ live, pins, pose, camera, explode, outputs }: GarmentWindow) {
  const view = (to: CameraView) => on(() => camera.showView(to), !explode.isOn, camera.view === to && !explode.isOn);
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    "sim.toggle": on(live.isOn ? live.stop : live.start, true, live.isOn),
    "tool.move": on(() => pins.setIsPinning(false), live.isManual, live.isManual && !pins.isPinning),
    "tool.pin": on(() => pins.setIsPinning(true), live.isManual, pins.isPinning),
    "pins.remove": on(live.unpin, live.isManual),
    "tool.pose": on(pose.toggle, pose.canPose, pose.isOn),
    "view.front": view("front"), "view.side": view("side"), "view.back": view("back"),
    "view.detail": on(camera.toggleDetail, true, camera.isDetail),
    "view.explode": on(explode.toggle, !live.isOn, explode.isOn),
    "render.picture": on(() => outputs?.picture(), Boolean(outputs) && !outputs?.isFilming),
    "render.turntable": on(() => outputs?.turntable(), Boolean(outputs) && !outputs?.isFilming),
    "export.glb": on(() => outputs?.glb(), Boolean(outputs)),
    "export.obj": on(() => outputs?.obj(), Boolean(outputs)),
  };
  useRegisterCommands(commands);
}
