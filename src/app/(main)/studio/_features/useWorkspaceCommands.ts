"use client";

import type { MannequinSettings } from "@/types/garment3d";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type Workspace = {
  avatar: { mannequin: MannequinSettings; change: (change: Partial<MannequinSettings>) => void; reset: () => void };
  fabric: { isTuned: boolean; resetPhysics: () => void };
};

const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The studio-wide commands (Avatar and Materials menus): body or dress form, the avatar's size, the fabric's physics. */
export function useWorkspaceCommands({ avatar, fabric }: Workspace) {
  const { mannequin } = avatar;
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    "avatar.body": on(() => avatar.change({ kind: "body" }), true, mannequin.kind === "body"),
    "avatar.form": on(() => avatar.change({ kind: "form" }), true, mannequin.kind === "form"),
    "avatar.reset": on(avatar.reset),
    "fabric.resetPhysics": on(fabric.resetPhysics, fabric.isTuned),
  };
  useRegisterCommands(commands);
}
