import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import TransformField from "./TransformField";

type ShapeSizePanelProps = { shape: "rectangle" | "ellipse"; onPlace: (width: number, height: number) => void; onCancel: () => void };

const button = "rounded-md border border-line px-2.5 py-1 text-[12px] font-medium";

/** CLO's exact size for a rectangle or ellipse: after a plain click with the tool, its width and height typed in cm. */
export default function ShapeSizePanel({ shape, onPlace, onCancel }: ShapeSizePanelProps) {
  const text = useDictionary().drawing;
  const [size, setSize] = useState({ width: 30, height: 20 });
  return (
    <section aria-label={text.sizeTitle[shape]} className="absolute top-3 left-3 z-10 w-56 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <h3 className="mb-2 font-semibold">{text.sizeTitle[shape]}</h3>
      <div className="grid grid-cols-2 gap-2">
        <TransformField label={text.width} value={size.width} step={1} min={1} max={300} onChange={(width) => setSize({ ...size, width })} />
        <TransformField label={text.height} value={size.height} step={1} min={1} max={300} onChange={(height) => setSize({ ...size, height })} />
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className={`${button} hover:bg-surface-2`} onClick={onCancel}>{text.cancel}</button>
        <button type="button" className={`${button} bg-accent text-accent-ink`} onClick={() => onPlace(size.width, size.height)}>{text.place}</button>
      </div>
    </section>
  );
}
