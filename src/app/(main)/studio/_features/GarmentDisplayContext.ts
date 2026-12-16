"use client";

import { createContext } from "react";
import type { GarmentDisplay } from "@/types/garment3d";
import { DEFAULT_GARMENT_DISPLAY } from "./defaultGarmentDisplay";

/** What the 3D window shows, for the cloth drawn inside its canvas (outlines, seams, mesh, X-ray). */
export const GarmentDisplayContext = createContext<GarmentDisplay>(DEFAULT_GARMENT_DISPLAY);
