"use client";

import { useState } from "react";
import type { LayerId } from "@/types/dressWorkspace";

/** Which display layers are hidden in the 2D window (hiding is done in CSS via data-hidden). */
export function useLayerVisibility() {
  const [hiddenLayers, setHiddenLayers] = useState<LayerId[]>([]);
  const toggleLayer = (layer: LayerId) =>
    setHiddenLayers((current) => (current.includes(layer) ? current.filter((id) => id !== layer) : [...current, layer]));
  return { hiddenLayers, toggleLayer, isShown: (layer: LayerId) => !hiddenLayers.includes(layer) };
}
