import { ImagePlus, PenLine } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import type { PhotoTab } from "../_features/usePhotoToPattern";

type PhotoTabsProps = { tab: PhotoTab; onChange: (tab: PhotoTab) => void; text: Dictionary["photo"]["tabs"] };

const TABS = [
  { id: "photo", Icon: ImagePlus },
  { id: "describe", Icon: PenLine },
] as const;

/** Segmented switch between an uploaded photo and a written tee description. */
export default function PhotoTabs({ tab, onChange, text }: PhotoTabsProps) {
  return (
    <div role="tablist" className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-1">
      {TABS.map(({ id, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className="flex h-10 items-center max-md:h-11 justify-center gap-2 rounded-md text-[13.5px] font-medium text-ink-2 transition hover:text-ink aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-ink aria-selected:shadow-sm"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{text[id]}</span>
        </button>
      ))}
    </div>
  );
}
