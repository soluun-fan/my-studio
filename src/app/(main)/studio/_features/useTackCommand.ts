"use client";

import { tackTool } from "./tackTool";
import { useRegisterCommands } from "./useRegisterCommands";
import { useTackTool } from "./useTackTool";

/** 3D Garment ▸ Tack (plan D8) turns the Tack tool on or off, ticked while on; available while the 3D window has a garment. */
export function useTackCommand(hasGarment: boolean) {
  const { isOn } = useTackTool();
  useRegisterCommands({ "tool.tack": { run: () => tackTool.setOn(!isOn), isEnabled: hasGarment, isChecked: isOn } });
  return isOn;
}
