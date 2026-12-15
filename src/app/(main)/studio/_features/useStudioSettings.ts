"use client";

import { useContext } from "react";
import { StudioSettingsContext } from "./StudioSettingsContext";

/** The studio's settings (units, grid, snapping), as the Settings menu set them. */
export function useStudioSettings() {
  return useContext(StudioSettingsContext);
}
