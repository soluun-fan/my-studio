import { z } from "zod";

/** The 3D window's display toggles as kept in browser storage. */
export const garmentDisplaySchema = z.object({ outlines: z.boolean(), seams: z.boolean(), mesh: z.boolean(), avatar: z.boolean(), xray: z.boolean() });
