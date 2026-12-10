import type { DisplayedDeel, DisplayFraming } from "@/types/clothStory";

export const HERO_DISPLAY: { deels: DisplayedDeel[]; framing: DisplayFraming } = {
  deels: [
    { colourway: "royal", position: [-0.92, 0.14, -1.15], yaw: 0.78, phase: 1.9 },
    { colourway: "ivory", position: [0.92, 0.14, -1.15], yaw: -0.78, phase: 4.1 },
    { colourway: "red", position: [0, 0, 0], yaw: 0, phase: 0 },
  ],
  framing: { position: [0, -0.28, 4.9], target: [0, -0.6, -0.45], shift: 0.15, lift: 0.27, fitAspect: 1.1 },
};
