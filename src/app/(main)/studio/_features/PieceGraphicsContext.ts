"use client";

import { createContext } from "react";
import type { PieceGraphic } from "@/types/pieceGraphic";

/** The design's graphics as the 3D window draws them over the cloth (F4); none outside the studio's garment. */
export const PieceGraphicsContext = createContext<PieceGraphic[]>([]);
