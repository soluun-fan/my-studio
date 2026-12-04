import { ScanSearch, ZoomOut } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type FabricDetailToggleProps = { active: boolean; onToggle: () => void };

export default function FabricDetailToggle({ active, onToggle }: FabricDetailToggleProps) {
  const t = useDictionary().studio.viewer;
  return (
    <button type="button" onClick={onToggle} aria-pressed={active}
      className={`absolute bottom-16 left-3 z-10 flex h-9 items-center gap-2 rounded-md border px-3 text-[12px] font-semibold backdrop-blur transition ${
        active ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface/90 text-ink hover:bg-surface-2"
      }`}>
      {active ? <ZoomOut className="size-4" /> : <ScanSearch className="size-4" />}
      {active ? t.fullGarment : t.detail}
    </button>
  );
}
