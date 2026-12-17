import type { StylePreset } from "@/types/pattern";

/** The cloth colour each ready-made design is shown in on the home page. Its link opens the studio in the same colour, and its picture (`public/models/cutout/`) is made from that link. */
export const modelColours: Record<StylePreset["slug"], string> = {
  "relaxed-crew-tee": "#7a2638",
  "slim-v-neck": "#2f5d45",
  "oversized-long-sleeve": "#2b50a0",
};
