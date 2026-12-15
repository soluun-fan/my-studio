/** One row of the ease table (plan H3): where it is taped, round the body and round the garment, and the ease between (cm). */
export type EaseRow = { level: "bust" | "waist" | "hip"; y: number; bodyCm: number; garmentCm: number; easeCm: number };
