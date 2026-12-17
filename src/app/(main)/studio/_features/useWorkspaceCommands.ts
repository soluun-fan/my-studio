"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocale } from "@/lib/i18n/setLocale";
import type { MannequinPose, MannequinSettings } from "@/types/garment3d";
import type { Locale } from "@/types/i18n";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { STANDING_LEGS } from "./standingLegs";
import { useRegisterCommands } from "./useRegisterCommands";

type Workspace = {
  theme: { isDark: boolean; toggleTheme: () => void }; locale: Locale;
  avatar: { mannequin: MannequinSettings; change: (change: Partial<MannequinSettings>) => void; reset: () => void };
  fabric: { isTuned: boolean; resetPhysics: () => void; hasLook: boolean; resetLook: () => void; canAddColourway: boolean; addColourway: () => void };
};

const POSES: MannequinPose[] = ["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"];
const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The studio-wide commands (Avatar, Materials, Settings and Help menus): poses, the avatar, fabric resets, theme, language. */
export function useWorkspaceCommands({ theme, locale, avatar, fabric }: Workspace) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const chooseLocale = (next: Locale) => startTransition(async () => {
    const result = await setLocale(next);
    if (!result.error) router.refresh();
  });
  const { mannequin } = avatar;
  // As in the Avatar tab: arms posed by hand stay so, and the pose sets the rest of the body.
  const poses = Object.fromEntries(POSES.map((pose) => [`pose.${pose}`, on(() => avatar.change({ pose }), true, mannequin.pose === pose)]));
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    ...poses,
    "avatar.body": on(() => avatar.change({ kind: "body" }), true, mannequin.kind === "body"),
    "avatar.form": on(() => avatar.change({ kind: "form" }), true, mannequin.kind === "form"),
    "avatar.reset": on(avatar.reset),
    // E1: legs posed by hand from standing, or back to the pose's own legs; a whole body only.
    "avatar.legPose": on(() => avatar.change({ legPose: mannequin.legPose ? undefined : STANDING_LEGS }), mannequin.kind === "body", Boolean(mannequin.legPose)),
    "fabric.resetPhysics": on(fabric.resetPhysics, fabric.isTuned),
    "fabric.resetLook": on(fabric.resetLook, fabric.hasLook),
    "colourway.add": on(fabric.addColourway, fabric.canAddColourway),
    "settings.dark": on(theme.toggleTheme, true, theme.isDark),
    "settings.lang.mn": on(() => chooseLocale("mn"), true, locale === "mn"),
    "settings.lang.en": on(() => chooseLocale("en"), true, locale === "en"),
    "help.construction": on(() => router.push("/studio?construction=ruffle")),
  };
  useRegisterCommands(commands);
}
