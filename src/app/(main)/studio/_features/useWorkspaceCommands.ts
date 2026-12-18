"use client";

import type { MannequinSettings } from "@/types/garment3d";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type Workspace = {
  avatar: { mannequin: MannequinSettings; change: (change: Partial<MannequinSettings>) => void; reset: () => void };
};

const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The studio-wide commands (Avatar menu): body or dress form, and the avatar back to its size. */
export function useWorkspaceCommands({ avatar }: Workspace) {
  const { mannequin } = avatar;
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    "avatar.body": on(() => avatar.change({ kind: "body" }), true, mannequin.kind === "body"),
    "avatar.form": on(() => avatar.change({ kind: "form" }), true, mannequin.kind === "form"),
    "avatar.reset": on(avatar.reset),
  };
  useRegisterCommands(commands);
}
