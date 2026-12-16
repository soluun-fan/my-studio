import type { GarmentDisplay } from "@/types/garment3d";

/** The 3D window as it opens the first time: the garment and the avatar, nothing drawn over the cloth. */
export const DEFAULT_GARMENT_DISPLAY: GarmentDisplay = { outlines: false, seams: false, mesh: false, avatar: true, xray: false };
