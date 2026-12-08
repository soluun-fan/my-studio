"use client";

import { CircleDot, Grid3x3, MoveVertical, Palette, Scissors, SplitSquareVertical, Type } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import type { LayerId } from "@/types/dressWorkspace";

const ICONS: Record<LayerId, typeof Palette> = {
  colour: Palette,
  cut: Scissors,
  seam: SplitSquareVertical,
  grain: MoveVertical,
  labels: Type,
  guides: Grid3x3,
  points: CircleDot,
};

type LayerToggleBarProps = {
  layers: LayerId[];
  names: Record<LayerId, string>;
  isShown: (layer: LayerId) => boolean;
  onToggle: (layer: LayerId) => void;
};

/** Vertical icon bar on the window edge: one display layer per button, keys 1–7 in order. */
export default function LayerToggleBar({ layers, names, isShown, onToggle }: LayerToggleBarProps) {
  return (
    <div role="toolbar" aria-orientation="vertical" className="absolute top-2 left-2 z-10 flex flex-col gap-0.5 rounded-md border border-line bg-surface/95 p-1 shadow-lg backdrop-blur">
      {layers.map((layer, index) => {
        const Icon = ICONS[layer];
        return (
          <ToolButton key={layer} label={names[layer]} shortcut={String(index + 1)} isActive={isShown(layer)} variant="toggle" tooltipSide="right" onClick={() => onToggle(layer)}>
            <Icon className="size-4" aria-hidden />
          </ToolButton>
        );
      })}
    </div>
  );
}
