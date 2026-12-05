"use client";

import { useState } from "react";
import { FABRIC_COLORS } from "@/lib/constants";

export function useFabricColor() {
  const [fabricHex, setFabricHex] = useState<string>(FABRIC_COLORS[0].hex);
  return { fabricHex, setFabricHex };
}
