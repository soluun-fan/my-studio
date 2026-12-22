"use client";

import { createContext } from "react";
import type { ClothLook } from "@/types/prints";

/** The design, its pattern and colours, for the print drawn on the 2D sheet and the 3D cloth (D-72); null outside the studio. */
export const ClothLookContext = createContext<ClothLook | null>(null);
