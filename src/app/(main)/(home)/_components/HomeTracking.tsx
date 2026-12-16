"use client";

import { useHomeTracking } from "../_features/useHomeTracking";

/** Turns on the home page's measurements (see `useHomeTracking`); draws nothing. */
export default function HomeTracking() {
  useHomeTracking();
  return null;
}
