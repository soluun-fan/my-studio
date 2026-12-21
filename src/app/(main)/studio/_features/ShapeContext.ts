"use client";

import { createContext } from "react";
import type { ShapeStudio } from "./useShapeStudio";

/** Shaping by hand, shared by the Parts tray and the 3D window; null where the garment cannot be shaped (the construction study). */
export const ShapeContext = createContext<ShapeStudio | null>(null);
