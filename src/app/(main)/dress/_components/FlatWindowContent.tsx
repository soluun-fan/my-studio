import type { DressDesign } from "@/types/dressPattern";
import DressFlatSketch from "@/components/garment/GarmentFlat";

type FlatWindowContentProps = { design: DressDesign; label: string; note: string };

/** Body of the flat window: the sketch on a soft stage, with a note that it is an illustration. */
export default function FlatWindowContent({ design, label, note }: FlatWindowContentProps) {
  return (
    <div className="stage absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
      <div className="min-h-0 w-full flex-1">
        <DressFlatSketch design={design} label={label} />
      </div>
      <p className="max-w-64 text-center text-[11px] leading-snug text-ink-3">{note}</p>
    </div>
  );
}
