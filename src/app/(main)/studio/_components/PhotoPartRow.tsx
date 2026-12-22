import { Check, Shuffle, X } from "lucide-react";
import { useState } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { partLookOf } from "@/lib/parts/partLookOf";
import { shapeName } from "../_features/shapeName";
import { useCommandStore } from "../_features/useCommandStore";
import type { PhotoPartRow as Row } from "../_features/usePhotoParts";
import type { ShapeStudio } from "../_features/useShapeStudio";
import PartPicture from "./PartPicture";
import ShapeChoices from "./ShapeChoices";

type PhotoPartRowProps = { row: Row; shape: ShapeStudio; /** Taken hold of from its name: the 3D garment is where it goes on. */ onPick: () => void; onConfirm: () => void };

const ICON = "flex size-7 shrink-0 items-center justify-center rounded-md text-ink-2 hover:bg-surface-3 hover:text-ink";

/** One part found in the photo: its picture, name and place (a tap takes hold of it on the 3D garment), and change, remove or "looks right". */
export default function PhotoPartRow({ row: { part, confidence, isToCheck }, shape, onPick, onConfirm }: PhotoPartRowProps) {
  const { shaping: t, photo } = useDictionary(), store = useCommandStore();
  const [isOpen, setIsOpen] = useState(false);
  const { id } = part, { name, place } = shapeName(shape.spec, { kind: "part", id }, t), isPicked = shape.target?.kind === "part" && shape.target.id === id;
  const pick = () => { shape.select({ kind: "part", id }); if (part.kind === "patch") store.run(part.on === "back" ? "view.back" : "view.front"); };
  return (
    <li className={`rounded-md border ${isPicked ? "border-accent bg-accent-soft" : isToCheck ? "border-line bg-[var(--warn)]/10" : "border-line"}`}>
      <div className="flex items-center gap-0.5 pr-0.5">
        <button type="button" aria-pressed={isPicked} title={photo.review.confidence[confidence]} onClick={() => { pick(); onPick(); }} className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md py-0.5 pl-1 text-left">
          <PartPicture id={partLookOf(part)} className="size-8 shrink-0" />
          <span className="min-w-0 leading-tight"><span className="block text-[12px] font-medium text-ink">{name}</span><span className="block text-[11px] text-ink-2">{place}{isToCheck && ` · ${photo.review.confidence.low}`}</span></span>
        </button>
        {isToCheck && <button type="button" onClick={onConfirm} aria-label={`${photo.review.confirm}: ${name}`} title={photo.review.confirm} className={ICON}><Check className="size-3.5" aria-hidden /></button>}
        <button type="button" aria-expanded={isOpen} aria-label={`${t.change}: ${name}`} title={t.change} onClick={() => { pick(); setIsOpen(!isOpen); }} className={ICON}><Shuffle className="size-3.5" aria-hidden /></button>
        <button type="button" aria-label={fillTemplate(t.removeNamed, { name })} title={shape.spec.addedParts?.some(({ on }) => on === id) ? t.removeChain : t.remove} onClick={() => shape.remove(id)} className={ICON}><X className="size-3.5" aria-hidden /></button>
      </div>
      {isOpen && <div className="px-1.5 pb-1.5"><ShapeChoices id={id} shape={shape} onDone={() => setIsOpen(false)} /></div>}
    </li>
  );
}
