"use client";

import { createContext } from "react";
import type { GraphicStudio } from "@/types/pieceGraphic";

/** The design's graphics and how the 2D sheet changes them (F4); null where none are kept. */
export const GraphicStudioContext = createContext<GraphicStudio | null>(null);
