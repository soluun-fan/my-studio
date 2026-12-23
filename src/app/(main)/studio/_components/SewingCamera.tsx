"use client";

import type { RefObject } from "react";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useSewingCamera } from "../_features/useSewingCamera";

/** The camera following «Амьдаар оёх» step by step and turning round the finished garment (`useSewingCamera`). Draws nothing. */
export default function SewingCamera({ link, controls, isStill }: { link: LiveClothLink; controls: RefObject<Parameters<typeof useSewingCamera>[1]["current"]>; isStill: boolean }) {
  useSewingCamera(link, controls, isStill);
  return null;
}
