import { RotateCcw } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CameraView } from "@/types/garment3d";

type ViewerControlsProps = { active: CameraView; onSelect: (view: CameraView) => void };

const VIEWS: CameraView[] = ["front", "side", "back"];

export default function ViewerControls({ active, onSelect }: ViewerControlsProps) {
  const t = useDictionary().studio.viewer;

  return (
    <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-md border border-line bg-surface/90 p-1 backdrop-blur">
      {VIEWS.map((view) => (
        <button
          key={view}
          type="button"
          onClick={() => onSelect(view)}
          aria-pressed={view === active}
          className={`h-9 rounded-lg px-3.5 text-[12.5px] font-semibold transition ${
            view === active ? "bg-surface-2 text-ink" : "text-ink-2 hover:text-ink"
          }`}
        >
          {t[view]}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onSelect("front")}
        aria-label={t.reset}
        title={t.reset}
        className="flex size-9 items-center justify-center rounded-lg text-ink-2 hover:text-ink"
      >
        <RotateCcw className="size-4" />
      </button>
    </div>
  );
}
