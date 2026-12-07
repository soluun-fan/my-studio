import { ImagePlus, Link2, PenLine } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import type { PhotoTab } from "../_features/usePhotoToPattern";

type PhotoTabsProps = { tab: PhotoTab; onChange: (tab: PhotoTab) => void; text: Dictionary["photo"]["tabs"] };

const TABS = [
  { id: "photo", Icon: ImagePlus },
  { id: "link", Icon: Link2 },
  { id: "describe", Icon: PenLine },
] as const;

/** Segmented switch between the three ways to start: photo, image link, description. */
export default function PhotoTabs({ tab, onChange, text }: PhotoTabsProps) {
  return (
    <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface-2 p-1">
      {TABS.map(({ id, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className="flex h-10 items-center justify-center gap-2 rounded-lg text-[13.5px] font-medium text-ink-2 transition hover:text-ink aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-ink aria-selected:shadow-sm"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{text[id]}</span>
        </button>
      ))}
    </div>
  );
}
