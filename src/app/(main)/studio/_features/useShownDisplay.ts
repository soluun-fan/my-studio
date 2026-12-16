"use client";

import { useContext } from "react";
import { GarmentDisplayContext } from "./GarmentDisplayContext";

/** What the 3D window shows now; off (as it opens) outside the studio's 3D window. */
export function useShownDisplay() {
  return useContext(GarmentDisplayContext);
}
